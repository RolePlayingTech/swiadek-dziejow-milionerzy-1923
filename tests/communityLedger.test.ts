import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  LedgerStorageError,
  checkLedgerHealth,
  readCommunityLedger,
  recordRunInLedger,
} from "../src/lib/communityLedger";

let tempDir = "";

beforeEach(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "milionerzy-ledger-test-"));
  process.env.LEDGER_DATA_DIR = tempDir;
});

afterEach(async () => {
  if (tempDir) {
    // Restore permissions in case a test locked a file/directory
    await fs.chmod(tempDir, 0o700).catch(() => {});
    const entries = await fs.readdir(tempDir).catch(() => []);
    for (const entry of entries) {
      await fs.chmod(path.join(tempDir, entry), 0o600).catch(() => {});
    }
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
});

describe("communityLedger — fail-closed durability & concurrency", () => {
  it("initializes cleanly on ENOENT without leaving .tmp artifacts", async () => {
    const healthBefore = await checkLedgerHealth();
    assert.equal(healthBefore.status, "empty");

    const initialRead = await readCommunityLedger();
    assert.equal(initialRead.totalRuns, 0);
    assert.equal(initialRead.degraded, false);

    const recorded = await recordRunInLedger({
      runId: "run_first_valid_1923",
      personaId: "nauczycielka",
      savedPurchasingPowerPct: 84,
      guessedJan1924BreadMkp: 500_000,
      chosePkoTrap: false,
      subscribedShares: 4,
      archetype: "Przezorny Gospodarz z Woli i Śródmieścia",
    });

    assert.equal(recorded.deduplicated, false);
    assert.equal(recorded.totalRuns, 1);
    assert.equal(recorded.totalBankPolskiShares, 4);
    assert.equal(recorded.personaCounts.nauczycielka, 1);
    assert.equal(recorded.savedBuckets[8], 1);

    const files = await fs.readdir(tempDir);
    assert.deepEqual(files, ["community-ledger.json"]);

    const healthAfter = await checkLedgerHealth();
    assert.equal(healthAfter.status, "ok");
  });

  it("NEVER overwrites corrupt JSON on read or write (fail-closed)", async () => {
    const ledgerFile = path.join(tempDir, "community-ledger.json");
    const corruptContent = '{"totalRuns": 942, "savedBuckets": [TRUNCATED_DISASTER';
    await fs.writeFile(ledgerFile, corruptContent, "utf-8");

    const degradedRead = await readCommunityLedger();
    assert.equal(degradedRead.degraded, true);
    assert.equal(degradedRead.totalRuns, 0);

    // Original file on disk must remain 100% untouched after read
    assert.equal(await fs.readFile(ledgerFile, "utf-8"), corruptContent);

    await assert.rejects(
      async () => {
        await recordRunInLedger({
          personaId: "slusarz",
          savedPurchasingPowerPct: 60,
          guessedJan1924BreadMkp: 120_000,
          chosePkoTrap: true,
          subscribedShares: 1,
          archetype: "Rozbitek",
        });
      },
      (err: unknown) => {
        assert.ok(err instanceof LedgerStorageError);
        assert.equal(err.code, "CORRUPT_LEDGER");
        assert.equal(err.statusCode, 503);
        return true;
      }
    );

    // Original file on disk must STILL remain 100% byte-for-byte untouched after failed write!
    const afterFailedWrite = await fs.readFile(ledgerFile, "utf-8");
    assert.equal(afterFailedWrite, corruptContent);

    // Exactly one diagnostic backup copy should exist even after multiple attempts
    await assert.rejects(() =>
      recordRunInLedger({
        personaId: "slusarz",
        savedPurchasingPowerPct: 50,
        guessedJan1924BreadMkp: 100_000,
        chosePkoTrap: false,
        subscribedShares: 1,
        archetype: "Rozbitek",
      })
    );
    const entries = await fs.readdir(tempDir);
    const backups = entries.filter((f) => f.startsWith("community-ledger.json.corrupt."));
    assert.equal(backups.length, 1);
  });

  it("fails closed on EACCES permission error and EISDIR I/O error without wiping file", async () => {
    const ledgerFile = path.join(tempDir, "community-ledger.json");
    await recordRunInLedger({
      runId: "run_seed_before_lock",
      personaId: "kolejarz",
      savedPurchasingPowerPct: 92,
      guessedJan1924BreadMkp: 700_000,
      chosePkoTrap: false,
      subscribedShares: 5,
      archetype: "Przezorny",
    });
    const originalSnapshot = await fs.readFile(ledgerFile, "utf-8");

    if (typeof process.getuid === "function" && process.getuid() !== 0) {
      await fs.chmod(ledgerFile, 0o000);

      const degraded = await readCommunityLedger();
      assert.equal(degraded.degraded, true);

      await assert.rejects(
        () =>
          recordRunInLedger({
            personaId: "subiekt",
            savedPurchasingPowerPct: 40,
            guessedJan1924BreadMkp: 90_000,
            chosePkoTrap: true,
            subscribedShares: 0,
            archetype: "Ofiara",
          }),
        (err: unknown) => {
          assert.ok(err instanceof LedgerStorageError);
          assert.equal(err.code, "PERMISSION_ERROR");
          assert.equal(err.statusCode, 503);
          return true;
        }
      );

      await fs.chmod(ledgerFile, 0o600);
      assert.equal(await fs.readFile(ledgerFile, "utf-8"), originalSnapshot);
    }

    // Also test I/O error via EISDIR in a separate directory
    const ioDir = path.join(tempDir, "io-error-case");
    await fs.mkdir(path.join(ioDir, "community-ledger.json"), { recursive: true });
    process.env.LEDGER_DATA_DIR = ioDir;

    await assert.rejects(
      () =>
        recordRunInLedger({
          personaId: "slusarz",
          savedPurchasingPowerPct: 75,
          guessedJan1924BreadMkp: 250_000,
          chosePkoTrap: false,
          subscribedShares: 2,
          archetype: "Przezorny",
        }),
      (err: unknown) => {
        assert.ok(err instanceof LedgerStorageError);
        assert.equal(err.code, "IO_ERROR");
        return true;
      }
    );
  });

  it("serializes 30 concurrent writes without race conditions or .tmp collisions", async () => {
    const count = 30;
    const tasks = Array.from({ length: count }, (_, idx) =>
      recordRunInLedger({
        runId: `parallel_run_${idx}_${String(idx).padStart(4, "0")}`,
        personaId: ["slusarz", "nauczycielka", "subiekt", "kolejarz"][idx % 4]!,
        savedPurchasingPowerPct: 20 + idx * 2,
        guessedJan1924BreadMkp: 100_000 + idx * 10_000,
        chosePkoTrap: idx % 3 === 0,
        subscribedShares: (idx % 5) + 1,
        archetype: "Test równoległy",
      })
    );

    await Promise.all(tasks);

    const finalState = await readCommunityLedger();
    assert.equal(finalState.degraded, false);
    assert.equal(finalState.totalRuns, count);

    const bucketSum = finalState.savedBuckets.reduce((acc, v) => acc + v, 0);
    assert.equal(bucketSum, count);

    const expectedSavedSum = Array.from({ length: count }, (_, i) => 20 + i * 2).reduce(
      (a, b) => a + b,
      0
    );
    assert.equal(finalState.sumSavedPct, expectedSavedSum);

    const files = await fs.readdir(tempDir);
    assert.deepEqual(files, ["community-ledger.json"]);
  });

  it("deduplicates repeated runId submissions (e.g. certificate re-signing)", async () => {
    const duplicateRunId = "run_dedup_certificate_1924";

    const results = await Promise.all([
      recordRunInLedger({
        runId: duplicateRunId,
        personaId: "subiekt",
        savedPurchasingPowerPct: 105,
        guessedJan1924BreadMkp: 716_000,
        chosePkoTrap: false,
        subscribedShares: 3,
        archetype: "Żelazny Subskrybent Banku Polskiego",
      }),
      recordRunInLedger({
        runId: duplicateRunId,
        personaId: "subiekt",
        savedPurchasingPowerPct: 105,
        guessedJan1924BreadMkp: 716_000,
        chosePkoTrap: false,
        subscribedShares: 3,
        archetype: "Żelazny Subskrybent Banku Polskiego",
      }),
      recordRunInLedger({
        runId: duplicateRunId,
        personaId: "subiekt",
        savedPurchasingPowerPct: 105,
        guessedJan1924BreadMkp: 716_000,
        chosePkoTrap: false,
        subscribedShares: 3,
        archetype: "Żelazny Subskrybent Banku Polskiego",
      }),
    ]);

    assert.equal(results[0]?.deduplicated, false);
    assert.equal(results[1]?.deduplicated, true);
    assert.equal(results[2]?.deduplicated, true);

    const persisted = await readCommunityLedger();
    assert.equal(persisted.totalRuns, 1);
    assert.equal(persisted.totalBankPolskiShares, 3);
  });
});
