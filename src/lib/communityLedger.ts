import crypto from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

export interface RunSubmission {
  runId?: string;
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
  recentRunIds?: string[];
  updatedAt: string;
}

export interface ReadLedgerResult extends CommunityLedgerState {
  degraded?: boolean;
}

export interface RecordRunResult extends CommunityLedgerState {
  deduplicated: boolean;
}

export type LedgerErrorCode = "CORRUPT_LEDGER" | "PERMISSION_ERROR" | "IO_ERROR";

export class LedgerStorageError extends Error {
  public readonly code: LedgerErrorCode;
  public readonly statusCode: number;

  constructor(message: string, code: LedgerErrorCode, statusCode = 503) {
    super(message);
    this.name = "LedgerStorageError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

const ALLOWED_PERSONAS = ["slusarz", "nauczycielka", "subiekt", "kolejarz"] as const;
const MAX_RECENT_RUN_IDS = 2000;
const RUN_ID_RE = /^[A-Za-z0-9_-]{8,80}$/;

export function getLedgerPaths(): { dataDir: string; ledgerFile: string } {
  const dataDir = process.env.LEDGER_DATA_DIR || path.join(process.cwd(), "data");
  return {
    dataDir,
    ledgerFile: path.join(dataDir, "community-ledger.json"),
  };
}

function createInitialState(): CommunityLedgerState {
  return {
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
    recentRunIds: [],
    updatedAt: new Date().toISOString(),
  };
}

export function sanitizeRunId(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!RUN_ID_RE.test(trimmed)) return undefined;
  return trimmed;
}

function isNonNegativeNumber(val: unknown): val is number {
  return typeof val === "number" && Number.isFinite(val) && val >= 0;
}

function validateAndNormalizeLedger(rawObj: unknown): CommunityLedgerState | null {
  if (!rawObj || typeof rawObj !== "object" || Array.isArray(rawObj)) {
    return null;
  }
  const obj = rawObj as Record<string, unknown>;

  if (
    !isNonNegativeNumber(obj.totalRuns) ||
    !isNonNegativeNumber(obj.totalBankPolskiShares) ||
    !isNonNegativeNumber(obj.sumSavedPct) ||
    !isNonNegativeNumber(obj.sumGuessedBreadMkp) ||
    !isNonNegativeNumber(obj.pkoTrapCount)
  ) {
    return null;
  }

  if (
    !Array.isArray(obj.savedBuckets) ||
    obj.savedBuckets.length !== 10 ||
    !obj.savedBuckets.every((b) => isNonNegativeNumber(b))
  ) {
    return null;
  }

  if (
    obj.personaCounts !== undefined &&
    (typeof obj.personaCounts !== "object" ||
      obj.personaCounts === null ||
      Array.isArray(obj.personaCounts))
  ) {
    return null;
  }

  const rawPersonas = (obj.personaCounts ?? {}) as Record<string, unknown>;
  const personaCounts: Record<string, number> = {
    slusarz: 0,
    nauczycielka: 0,
    subiekt: 0,
    kolejarz: 0,
  };
  for (const [k, v] of Object.entries(rawPersonas)) {
    if (!isNonNegativeNumber(v)) return null;
    personaCounts[k] = Math.round(v);
  }

  let recentRunIds: string[] = [];
  if (obj.recentRunIds !== undefined) {
    if (!Array.isArray(obj.recentRunIds)) return null;
    recentRunIds = obj.recentRunIds
      .filter((id): id is string => typeof id === "string" && RUN_ID_RE.test(id))
      .slice(-MAX_RECENT_RUN_IDS);
  }

  return {
    totalRuns: Math.round(obj.totalRuns),
    totalBankPolskiShares: Math.round(obj.totalBankPolskiShares),
    sumSavedPct: Math.round(obj.sumSavedPct),
    sumGuessedBreadMkp: Math.round(obj.sumGuessedBreadMkp),
    pkoTrapCount: Math.round(obj.pkoTrapCount),
    personaCounts,
    savedBuckets: (obj.savedBuckets as number[]).map((n) => Math.round(n)),
    recentRunIds,
    updatedAt: typeof obj.updatedAt === "string" && obj.updatedAt ? obj.updatedAt : new Date().toISOString(),
  };
}

async function preserveDiagnosticBackupOnce(dataDir: string, ledgerFile: string): Promise<void> {
  try {
    const entries = await fs.readdir(dataDir);
    const alreadyBackedUp = entries.some((name) =>
      name.startsWith("community-ledger.json.corrupt.")
    );
    if (!alreadyBackedUp) {
      const backupFile = `${ledgerFile}.corrupt.${Date.now()}.bak`;
      await fs.copyFile(ledgerFile, backupFile);
    }
  } catch {
    // Kopia diagnostyczna jest best-effort; oryginalny plik pozostaje nienaruszony.
  }
}

function getErrnoCode(err: unknown): string | undefined {
  if (err && typeof err === "object" && "code" in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}

async function loadLedgerStrict(
  dataDir: string,
  ledgerFile: string
): Promise<{ exists: boolean; state: CommunityLedgerState }> {
  let raw: string;
  try {
    raw = await fs.readFile(ledgerFile, "utf-8");
  } catch (err) {
    const code = getErrnoCode(err);
    if (code === "ENOENT") {
      return { exists: false, state: createInitialState() };
    }
    if (code === "EACCES" || code === "EPERM") {
      console.error(
        `[communityLedger] ALERT: Brak uprawnień do odczytu księgi (${code}): ${ledgerFile}`
      );
      throw new LedgerStorageError(
        "Brak uprawnień do odczytu księgi społeczności.",
        "PERMISSION_ERROR",
        503
      );
    }
    console.error(
      `[communityLedger] ALERT: Błąd I/O podczas odczytu księgi (${code ?? "UNKNOWN"}): ${ledgerFile}`
    );
    throw new LedgerStorageError(
      "Chwilowy błąd odczytu księgi społeczności.",
      "IO_ERROR",
      503
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    console.error(
      `[communityLedger] ALERT: Uszkodzony JSON w księdze społeczności — blokada nadpisania: ${ledgerFile}`
    );
    await preserveDiagnosticBackupOnce(dataDir, ledgerFile);
    throw new LedgerStorageError(
      "Księga społeczności jest tymczasowo niedostępna (błąd integralności danych).",
      "CORRUPT_LEDGER",
      503
    );
  }

  const validated = validateAndNormalizeLedger(parsed);
  if (!validated) {
    console.error(
      `[communityLedger] ALERT: Nieprawidłowy schemat księgi społeczności — blokada nadpisania: ${ledgerFile}`
    );
    await preserveDiagnosticBackupOnce(dataDir, ledgerFile);
    throw new LedgerStorageError(
      "Księga społeczności jest tymczasowo niedostępna (niezgodny schemat danych).",
      "CORRUPT_LEDGER",
      503
    );
  }

  return { exists: true, state: validated };
}

async function atomicWriteJsonWithFsync(ledgerFile: string, state: CommunityLedgerState): Promise<void> {
  const tmpFile = `${ledgerFile}.${process.pid}.${Date.now()}.${crypto.randomUUID()}.tmp`;
  const payload = `${JSON.stringify(state, null, 2)}\n`;

  let handle: fs.FileHandle | null = null;
  try {
    handle = await fs.open(tmpFile, "w", 0o600);
    await handle.writeFile(payload, "utf-8");
    await handle.sync();
    await handle.close();
    handle = null;

    await fs.rename(tmpFile, ledgerFile);
  } catch (err) {
    if (handle) {
      await handle.close().catch(() => {});
    }
    await fs.unlink(tmpFile).catch(() => {});

    const code = getErrnoCode(err);
    if (code === "EACCES" || code === "EPERM") {
      console.error(
        `[communityLedger] ALERT: Brak uprawnień do zapisu księgi (${code}): ${ledgerFile}`
      );
      throw new LedgerStorageError(
        "Brak uprawnień do zapisu księgi społeczności.",
        "PERMISSION_ERROR",
        503
      );
    }
    console.error(
      `[communityLedger] ALERT: Błąd I/O podczas zapisu księgi (${code ?? "UNKNOWN"}): ${ledgerFile}`
    );
    throw new LedgerStorageError(
      "Błąd zapisu księgi społeczności.",
      "IO_ERROR",
      503
    );
  }
}

let writeQueue: Promise<unknown> = Promise.resolve();

/**
 * Bezpieczny odczyt księgi społeczności (fail-safe read degradation bez modyfikacji dysku).
 * Przy braku pliku (`ENOENT`) zwraca pusty stan początkowy.
 * Przy błędzie I/O lub uszkodzonym JSON zwraca stan zdegradowany (`degraded: true`) i NIE nadpisuje pliku.
 */
export async function readCommunityLedger(): Promise<ReadLedgerResult> {
  const { dataDir, ledgerFile } = getLedgerPaths();
  try {
    const { state } = await loadLedgerStrict(dataDir, ledgerFile);
    return {
      ...state,
      savedBuckets: [...state.savedBuckets],
      degraded: false,
    };
  } catch (err) {
    if (err instanceof LedgerStorageError) {
      const fallback = createInitialState();
      return {
        ...fallback,
        savedBuckets: [...fallback.savedBuckets],
        degraded: true,
      };
    }
    throw err;
  }
}

/**
 * Bezinwazyjna sonda zdrowia księgi (zero zapisów na dysku).
 */
export async function checkLedgerHealth(): Promise<{
  status: "ok" | "empty" | "degraded";
  code?: LedgerErrorCode;
}> {
  const { dataDir, ledgerFile } = getLedgerPaths();
  try {
    const { exists } = await loadLedgerStrict(dataDir, ledgerFile);
    return { status: exists ? "ok" : "empty" };
  } catch (err) {
    if (err instanceof LedgerStorageError) {
      return { status: "degraded", code: err.code };
    }
    return { status: "degraded", code: "IO_ERROR" };
  }
}

/**
 * Serializowany, atomowy zapis wyniku gracza (fail-closed!).
 * Inicjalizuje nowy plik wyłącznie dla `ENOENT`.
 * Nigdy nie nadpisuje uszkodzonego lub nieczytelnego pliku na dysku.
 */
export async function recordRunInLedger(
  submission: RunSubmission
): Promise<RecordRunResult> {
  const task = async (): Promise<RecordRunResult> => {
    const { dataDir, ledgerFile } = getLedgerPaths();

    try {
      await fs.mkdir(dataDir, { recursive: true });
    } catch (err) {
      const code = getErrnoCode(err);
      const errType: LedgerErrorCode =
        code === "EACCES" || code === "EPERM" ? "PERMISSION_ERROR" : "IO_ERROR";
      console.error(
        `[communityLedger] ALERT: Nie można utworzyć katalogu księgi (${code ?? "UNKNOWN"}): ${dataDir}`
      );
      throw new LedgerStorageError(
        "Katalog księgi społeczności jest niedostępny do zapisu.",
        errType,
        503
      );
    }

    const { state: current } = await loadLedgerStrict(dataDir, ledgerFile);
    const cleanRunId = sanitizeRunId(submission.runId);
    const existingRunIds = current.recentRunIds ?? [];

    if (cleanRunId && existingRunIds.includes(cleanRunId)) {
      return {
        ...current,
        savedBuckets: [...current.savedBuckets],
        deduplicated: true,
      };
    }

    const clampedSaved = Math.max(
      0,
      Math.min(160, Math.round(submission.savedPurchasingPowerPct))
    );
    const clampedGuess = Math.max(
      500,
      Math.min(25_000_000, Math.round(submission.guessedJan1924BreadMkp))
    );
    const clampedShares = Math.max(0, Math.min(25, Math.round(submission.subscribedShares)));
    const bucketIdx = Math.min(9, Math.max(0, Math.floor(Math.min(99, clampedSaved) / 10)));

    const nextBuckets = [...current.savedBuckets];
    nextBuckets[bucketIdx] = (nextBuckets[bucketIdx] ?? 0) + 1;

    const personaKey = (ALLOWED_PERSONAS as readonly string[]).includes(submission.personaId)
      ? submission.personaId
      : "slusarz";

    const nextRunIds = cleanRunId
      ? [...existingRunIds.slice(-(MAX_RECENT_RUN_IDS - 1)), cleanRunId]
      : existingRunIds;

    const updatedState: CommunityLedgerState = {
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
      recentRunIds: nextRunIds,
      updatedAt: new Date().toISOString(),
    };

    await atomicWriteJsonWithFsync(ledgerFile, updatedState);

    return {
      ...updatedState,
      savedBuckets: [...updatedState.savedBuckets],
      deduplicated: false,
    };
  };

  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}
