import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { NextRequest } from "next/server";
import { GET as getHealth } from "../src/app/api/health/route";
import { GET as getOgImage } from "../src/app/api/og/route";
import { GET as getStats, POST as postStats } from "../src/app/api/stats/route";
import { generateMetadata } from "../src/app/page";
import {
  CANONICAL_URL,
  parseAndVerifyChallenge,
  sanitizeSigner,
  signChallengePayload,
} from "../src/lib/challengeCodec";

let tempDir = "";

beforeEach(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "milionerzy-api-test-"));
  process.env.LEDGER_DATA_DIR = tempDir;
  process.env.CHALLENGE_HMAC_SECRET = "unit-test-hmac-secret-256-bit-key-1924";
});

afterEach(async () => {
  delete process.env.CHALLENGE_HMAC_SECRET;
  if (tempDir) {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
});

describe("POST /api/stats — streaming chunked limit & fail-closed HTTP responses", () => {
  it("aborts chunked stream exceeding 4096 B without Content-Length and returns 413", async () => {
    let chunksPulled = 0;
    const chunkPayload = new TextEncoder().encode("x".repeat(700));

    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        chunksPulled += 1;
        if (chunksPulled > 20) {
          controller.close();
          return;
        }
        controller.enqueue(chunkPayload);
      },
    });

    const req = new NextRequest("http://localhost:3006/milionerzy-1923/api/stats", {
      method: "POST",
      headers: {
        "x-real-ip": "198.51.100.11",
      },
      body: stream,
      duplex: "half",
    });

    const res = await postStats(req);
    assert.equal(res.status, 413);
    // Stream must be cancelled right after crossing 4096 bytes (7 * 700 = 4900), never pulling all 20 chunks
    assert.ok(chunksPulled <= 8, `Expected early stream abort, pulled ${chunksPulled} chunks`);
  });

  it("accepts valid chunked JSON, deduplicates runId, and returns HMAC-signed shareUrl", async () => {
    const jsonBytes = new TextEncoder().encode(
      JSON.stringify({
        runId: "run_api_chunked_1924",
        personaId: "nauczycielka",
        savedPurchasingPowerPct: 98,
        guessedJan1924BreadMkp: 680_000,
        chosePkoTrap: false,
        subscribedShares: 5,
        zloty1924Equivalent: 175,
        signerName: "Zofia ze Śródmieścia",
      })
    );

    const makeChunkedReq = () => {
      let idx = 0;
      const bodyStream = new ReadableStream<Uint8Array>({
        pull(controller) {
          if (idx >= jsonBytes.byteLength) {
            controller.close();
            return;
          }
          const slice = jsonBytes.subarray(idx, idx + 48);
          idx += 48;
          controller.enqueue(slice);
        },
      });
      return new NextRequest("http://localhost:3006/milionerzy-1923/api/stats", {
        method: "POST",
        headers: { "x-real-ip": "198.51.100.12" },
        body: bodyStream,
        duplex: "half",
      });
    };

    const firstRes = await postStats(makeChunkedReq());
    assert.equal(firstRes.status, 200);
    const firstJson = await firstRes.json();
    assert.equal(firstJson.ok, true);
    assert.equal(firstJson.deduplicated, false);
    assert.equal(firstJson.totalRuns, 1);
    assert.ok(typeof firstJson.challengeToken === "string" && firstJson.challengeToken.includes("."));
    assert.ok(String(firstJson.shareUrl).startsWith(`${CANONICAL_URL}?w=`));

    const verified = parseAndVerifyChallenge(firstJson.shareUrl);
    assert.ok(verified);
    assert.equal(verified.verified, true);
    assert.equal(verified.n, "Zofia ze Śródmieścia");
    assert.equal(verified.s, 98);
    assert.equal(verified.zl, 175);

    // Second POST with same runId (e.g. updating signerName) must NOT increment totalRuns
    const secondRes = await postStats(makeChunkedReq());
    assert.equal(secondRes.status, 200);
    const secondJson = await secondRes.json();
    assert.equal(secondJson.deduplicated, true);
    assert.equal(secondJson.totalRuns, 1);
  });

  it("returns 503 on POST and degraded 200 on GET/health when ledger JSON is corrupt", async () => {
    const ledgerFile = path.join(tempDir, "community-ledger.json");
    const brokenRaw = '{"totalRuns": 77, CORRUPT';
    await fs.writeFile(ledgerFile, brokenRaw, "utf-8");

    const postReq = new NextRequest("http://localhost:3006/milionerzy-1923/api/stats", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-real-ip": "198.51.100.13",
      },
      body: JSON.stringify({
        personaId: "slusarz",
        savedPurchasingPowerPct: 70,
        guessedJan1924BreadMkp: 400_000,
        chosePkoTrap: false,
        subscribedShares: 2,
      }),
    });

    const postRes = await postStats(postReq);
    assert.equal(postRes.status, 503);
    assert.equal(await fs.readFile(ledgerFile, "utf-8"), brokenRaw);

    const getRes = await getStats();
    assert.equal(getRes.status, 200);
    const getJson = await getRes.json();
    assert.equal(getJson.degraded, true);

    const healthRes = await getHealth();
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.ledgerStatus, "degraded");
    assert.equal(await fs.readFile(ledgerFile, "utf-8"), brokenRaw);
  });
});

describe("HMAC-SHA256 OpenGraph & Metadata spoofing protection", () => {
  it("blocks unsigned external query strings (?n=&a=&role=&s=...) from spoofing <title> or OG", async () => {
    const spoofedMeta = await generateMetadata({
      searchParams: Promise.resolve({
        n: "HACKER_SPAM",
        a: "KUP KRYPTO TERAZ",
        role: "FAŁSZYWY KOMUNIKAT",
        s: "160",
        zl: "9999",
      }),
    });

    assert.equal(spoofedMeta.title, undefined);
    assert.equal(spoofedMeta.openGraph, undefined);
    assert.equal(spoofedMeta.alternates?.canonical, CANONICAL_URL);
  });

  it("rejects tampered HMAC signatures and URL/profanity in signer nicknames", async () => {
    assert.equal(sanitizeSigner("Jan z Woli"), "Jan z Woli");
    assert.equal(sanitizeSigner("Żółć Łódź 1924"), "Żółć Łódź 1924");
    assert.equal(sanitizeSigner("spammer.pl"), undefined);
    assert.equal(sanitizeSigner("https://evil.org"), undefined);
    assert.equal(sanitizeSigner("kuuurwa123"), undefined);

    const validToken = signChallengePayload({
      p: "kolejarz",
      s: 91,
      zl: 140,
      n: "Stanisław z Pragi",
    });

    const [payloadPart, sigPart] = validToken.split(".");
    const flippedLastChar = sigPart!.endsWith("A") ? "B" : "A";
    const tamperedToken = `${payloadPart}.${sigPart!.slice(0, -1)}${flippedLastChar}`;

    assert.equal(parseAndVerifyChallenge({ w: tamperedToken }), null);
    assert.equal(parseAndVerifyChallenge({ w: payloadPart }), null);

    const tamperedMeta = await generateMetadata({
      searchParams: Promise.resolve({ w: tamperedToken }),
    });
    assert.equal(tamperedMeta.title, undefined);
    assert.equal(tamperedMeta.alternates?.canonical, CANONICAL_URL);
  });

  it("renders signed metadata and valid PNG cards with local Polish .ttf fonts in /api/og", async () => {
    const token = signChallengePayload({
      p: "nauczycielka",
      s: 104,
      zl: 162,
      n: "Łucja Świętochowska",
    });

    const meta = await generateMetadata({
      searchParams: Promise.resolve({ w: token }),
    });

    assert.ok(String(meta.title).includes("Łucja Świętochowska: 104%"));
    assert.equal(meta.alternates?.canonical, CANONICAL_URL);

    // 1. Default OG card (unsigned spoof attempt falls back to clean official card)
    const unsignedOgReq = new NextRequest(
      "http://localhost:3006/milionerzy-1923/api/og?n=FAKE_SPAM&a=HACK&s=160"
    );
    const unsignedOgRes = await getOgImage(unsignedOgReq);
    assert.equal(unsignedOgRes.status, 200);
    assert.equal(unsignedOgRes.headers.get("content-type"), "image/png");
    const unsignedPng = new Uint8Array(await unsignedOgRes.arrayBuffer());
    assert.deepEqual(Array.from(unsignedPng.slice(0, 4)), [0x89, 0x50, 0x4e, 0x47]);
    assert.ok(unsignedPng.byteLength > 10_000);

    // 2. Signed OG card
    const signedOgReq = new NextRequest(
      `http://localhost:3006/milionerzy-1923/api/og?w=${encodeURIComponent(token)}`
    );
    const signedOgRes = await getOgImage(signedOgReq);
    assert.equal(signedOgRes.status, 200);
    assert.equal(signedOgRes.headers.get("content-type"), "image/png");
    const signedPng = new Uint8Array(await signedOgRes.arrayBuffer());
    assert.deepEqual(Array.from(signedPng.slice(0, 4)), [0x89, 0x50, 4e1 < 0 ? 0 : 0x4e, 0x47]);
    assert.ok(signedPng.byteLength > 10_000);
    // Signed card has different visual content than default card
    assert.notDeepEqual(signedPng, unsignedPng);
  });
});
