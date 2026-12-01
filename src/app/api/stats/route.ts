import { NextRequest, NextResponse } from "next/server";
import {
  buildSignedShareUrl,
  signChallengePayload,
} from "@/lib/challengeCodec";
import {
  LedgerStorageError,
  readCommunityLedger,
  recordRunInLedger,
  sanitizeRunId,
} from "@/lib/communityLedger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const MAX_STATS_BODY_BYTES = 4096;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
let lastSweepAt = 0;

function sweepRateLimit(now: number) {
  if (now - lastSweepAt < 30_000 && rateLimitMap.size <= 1500) return;
  lastSweepAt = now;
  for (const [key, val] of rateLimitMap.entries()) {
    if (now > val.resetAt) {
      rateLimitMap.delete(key);
    }
  }
  while (rateLimitMap.size > 3000) {
    const oldest = rateLimitMap.keys().next().value;
    if (oldest === undefined) break;
    rateLimitMap.delete(oldest);
  }
}

function getTrustedClientIp(req: NextRequest): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);

  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1].slice(0, 64);
    }
  }
  return "local";
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  sweepRateLimit(now);

  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 20) {
    return false;
  }
  entry.count += 1;
  return true;
}

type StreamReadResult =
  | { status: "ok"; text: string }
  | { status: "too_large" }
  | { status: "bad_stream"; message: string };

/**
 * Strumieniowy czytnik ciała żądania z twardym limitem `<= 4096 B`.
 * Chroni pamięć RAM również przy `Transfer-Encoding: chunked` bez nagłówka `Content-Length`.
 */
export async function readBoundedRequestBody(
  req: NextRequest,
  maxBytes = MAX_STATS_BODY_BYTES
): Promise<StreamReadResult> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const declared = Number(contentLengthHeader);
    if (!Number.isFinite(declared) || declared < 0) {
      return { status: "bad_stream", message: "Nieprawidłowy nagłówek Content-Length." };
    }
    if (declared > maxBytes) {
      return { status: "too_large" };
    }
  }

  if (!req.body) {
    return { status: "bad_stream", message: "Puste ciało żądania JSON." };
  }

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          return { status: "too_large" };
        }
        chunks.push(value);
      }
    }
  } catch {
    return { status: "bad_stream", message: "Błąd odczytu strumienia żądania." };
  } finally {
    reader.releaseLock();
  }

  if (totalBytes === 0) {
    return { status: "bad_stream", message: "Puste ciało żądania JSON." };
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(merged);
    return { status: "ok", text };
  } catch {
    return { status: "bad_stream", message: "Nieprawidłowe kodowanie znaków UTF-8." };
  }
}

const ALLOWED_PERSONAS = new Set(["slusarz", "nauczycielka", "subiekt", "kolejarz"]);

export async function GET() {
  const state = await readCommunityLedger();
  const avgSavedPct =
    state.totalRuns > 0 ? Math.round(state.sumSavedPct / state.totalRuns) : null;
  const avgGuessedBreadMkp =
    state.totalRuns > 0
      ? Math.round(state.sumGuessedBreadMkp / state.totalRuns)
      : null;
  const pkoTrapRatePct =
    state.totalRuns > 0
      ? Math.round((state.pkoTrapCount / state.totalRuns) * 100)
      : null;

  return NextResponse.json(
    {
      totalRuns: state.totalRuns,
      totalBankPolskiShares: state.totalBankPolskiShares,
      avgSavedPct,
      avgGuessedBreadMkp,
      pkoTrapRatePct,
      personaCounts: state.personaCounts,
      savedBuckets: state.savedBuckets,
      updatedAt: state.updatedAt,
      ...(state.degraded ? { degraded: true } : {}),
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  const bodyResult = await readBoundedRequestBody(req, MAX_STATS_BODY_BYTES);
  if (bodyResult.status === "too_large") {
    return NextResponse.json(
      { error: "Przekroczono dopuszczalny rozmiar żądania." },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }
  if (bodyResult.status === "bad_stream") {
    return NextResponse.json(
      { error: bodyResult.message },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const ip = getTrustedClientIp(req);
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Zbyt wiele zapisów w krótkim czasie. Spróbuj za chwilę." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(bodyResult.text);
  } catch {
    return NextResponse.json(
      { error: "Nieprawidłowa składnia JSON." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Nieprawidłowe dane zgłoszenia." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const obj = body as Record<string, unknown>;
  const savedVal = obj.savedPurchasingPowerPct;
  const guessVal = obj.guessedJan1924BreadMkp ?? 60_000;
  const sharesVal = obj.subscribedShares ?? 1;
  const zlotyVal = typeof obj.zloty1924Equivalent === "number" ? obj.zloty1924Equivalent : 0;
  const personaId = String(obj.personaId || "");
  const runId = sanitizeRunId(obj.runId);
  const signerName = typeof obj.signerName === "string" ? obj.signerName : undefined;

  if (
    typeof savedVal !== "number" ||
    !Number.isFinite(savedVal) ||
    savedVal < 0 ||
    savedVal > 160 ||
    typeof guessVal !== "number" ||
    !Number.isFinite(guessVal) ||
    guessVal < 500 ||
    guessVal > 25_000_000 ||
    typeof sharesVal !== "number" ||
    !Number.isFinite(sharesVal) ||
    sharesVal < 0 ||
    sharesVal > 25 ||
    !ALLOWED_PERSONAS.has(personaId)
  ) {
    return NextResponse.json(
      { error: "Nieprawidłowe dane zgłoszenia." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const roundedSaved = Math.round(savedVal);
    const updated = await recordRunInLedger({
      runId,
      personaId,
      savedPurchasingPowerPct: roundedSaved,
      guessedJan1924BreadMkp: Math.round(guessVal),
      chosePkoTrap: Boolean(obj.chosePkoTrap),
      subscribedShares: Math.round(sharesVal),
      archetype: typeof obj.archetype === "string" ? obj.archetype.slice(0, 64) : "",
    });

    const challengeToken = signChallengePayload({
      p: personaId,
      s: roundedSaved,
      zl: Math.max(0, Math.min(50_000, Math.round(zlotyVal))),
      n: signerName,
    });
    const shareUrl = buildSignedShareUrl(challengeToken);

    return NextResponse.json(
      {
        ok: true,
        deduplicated: updated.deduplicated,
        totalRuns: updated.totalRuns,
        totalBankPolskiShares: updated.totalBankPolskiShares,
        avgSavedPct:
          updated.totalRuns > 0 ? Math.round(updated.sumSavedPct / updated.totalRuns) : roundedSaved,
        savedBuckets: updated.savedBuckets,
        challengeToken,
        shareUrl,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof LedgerStorageError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { error: "Wewnętrzny błąd zapisu księgi społeczności." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
