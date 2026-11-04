import { promises as fs } from "fs";
import path from "path";

export interface RunSubmission {
  personaId: string;
  savedPurchasingPowerPct: number;
  guessedJan1924BreadMkp: number;
  chosePkoTrap: boolean;
  subscribedShares: number;
  archetype: string;
}

export interface CommunityLedgerState {
  totalRuns: number;
  totalBankPolskiShares: number;
  sumSavedPct: number;
  sumGuessedBreadMkp: number;
  pkoTrapCount: number;
  personaCounts: Record<string, number>;
  savedBuckets: number[]; // 10 decile buckets [0-9, 10-19, ..., 90-100+]
  updatedAt: string;
}

const DATA_DIR = process.env.LEDGER_DATA_DIR || path.join(process.cwd(), "data");
const LEDGER_FILE = path.join(DATA_DIR, "community-ledger.json");

const INITIAL_STATE: CommunityLedgerState = {
  totalRuns: 0,
  totalBankPolskiShares: 0,
  sumSavedPct: 0,
  sumGuessedBreadMkp: 0,
  pkoTrapCount: 0,
  personaCounts: {
    slusarz: 0,
    nauczycielka: 0,
    subiekt: 0,
    kolejarz: 0,
  },
  savedBuckets: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  updatedAt: new Date().toISOString(),
};

let writeQueue: Promise<void> = Promise.resolve();

export async function readCommunityLedger(): Promise<CommunityLedgerState> {
  try {
    const raw = await fs.readFile(LEDGER_FILE, "utf-8");
    const parsed = JSON.parse(raw) as CommunityLedgerState;
    return {
      ...INITIAL_STATE,
      ...parsed,
      savedBuckets:
        Array.isArray(parsed.savedBuckets) && parsed.savedBuckets.length === 10
          ? parsed.savedBuckets
          : [...INITIAL_STATE.savedBuckets],
    };
  } catch {
    return { ...INITIAL_STATE, savedBuckets: [...INITIAL_STATE.savedBuckets] };
  }
}

export async function recordRunInLedger(
  submission: RunSubmission
): Promise<CommunityLedgerState> {
  let updatedState: CommunityLedgerState = INITIAL_STATE;

  const run = writeQueue
    .catch(() => {})
    .then(async () => {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const current = await readCommunityLedger();

      const clampedSaved = Math.max(0, Math.min(160, Math.round(submission.savedPurchasingPowerPct)));
      const clampedGuess = Math.max(500, Math.min(25_000_000, Math.round(submission.guessedJan1924BreadMkp)));
      const clampedShares = Math.max(0, Math.min(25, Math.round(submission.subscribedShares)));
      const bucketIdx = Math.min(9, Math.max(0, Math.floor(Math.min(99, clampedSaved) / 10)));

      const nextBuckets = [...current.savedBuckets];
      nextBuckets[bucketIdx] = (nextBuckets[bucketIdx] ?? 0) + 1;

      const personaKey = ["slusarz", "nauczycielka", "subiekt", "kolejarz"].includes(
        submission.personaId
      )
        ? submission.personaId
        : "slusarz";

      updatedState = {
        totalRuns: current.totalRuns + 1,
        totalBankPolskiShares: current.totalBankPolskiShares + clampedShares,
        sumSavedPct: current.sumSavedPct + clampedSaved,
        sumGuessedBreadMkp: current.sumGuessedBreadMkp + clampedGuess,
        pkoTrapCount: current.pkoTrapCount + (submission.chosePkoTrap ? 1 : 0),
        personaCounts: {
          ...current.personaCounts,
          [personaKey]: (current.personaCounts[personaKey] ?? 0) + 1,
        },
        savedBuckets: nextBuckets,
        updatedAt: new Date().toISOString(),
      };

      const tmpFile = `${LEDGER_FILE}.tmp`;
      await fs.writeFile(tmpFile, JSON.stringify(updatedState, null, 2), "utf-8");
      await fs.rename(tmpFile, LEDGER_FILE);
    });

  writeQueue = run;
  await run;
  return updatedState;
}
