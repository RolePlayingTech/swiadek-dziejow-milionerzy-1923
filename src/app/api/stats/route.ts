import { NextRequest, NextResponse } from "next/server";
import { readCommunityLedger, recordRunInLedger } from "@/lib/communityLedger";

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

  return NextResponse.json({
    totalRuns: state.totalRuns,
    totalBankPolskiShares: state.totalBankPolskiShares,
    avgSavedPct,
    avgGuessedBreadMkp,
    pkoTrapRatePct,
    personaCounts: state.personaCounts,
    savedBuckets: state.savedBuckets,
    updatedAt: state.updatedAt,
  });
}

export async function POST(req: NextRequest) {
  const contentLength = Number(req.headers.get("content-length") || "0");
  if (!Number.isFinite(contentLength) || contentLength > 4096) {
    return NextResponse.json(
      { error: "Przekroczono dopuszczalny rozmiar żądania." },
      { status: 413 }
    );
  }

  const ip = getTrustedClientIp(req);
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Zbyt wiele zapisów w krótkim czasie. Spróbuj za chwilę." },
      { status: 429 }
    );
  }

  try {
    const rawText = await req.text();
    if (!rawText || rawText.length > 4096) {
      return NextResponse.json({ error: "Błąd odczytu danych." }, { status: 400 });
    }
    const body = JSON.parse(rawText);

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: "Nieprawidłowe dane zgłoszenia." }, { status: 400 });
    }

    const savedVal = body.savedPurchasingPowerPct;
    const guessVal = body.guessedJan1924BreadMkp ?? 60_000;
    const sharesVal = body.subscribedShares ?? 1;
    const personaId = String(body.personaId || "");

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
      return NextResponse.json({ error: "Nieprawidłowe dane zgłoszenia." }, { status: 400 });
    }

    const updated = await recordRunInLedger({
      personaId,
      savedPurchasingPowerPct: Math.round(savedVal),
      guessedJan1924BreadMkp: Math.round(guessVal),
      chosePkoTrap: Boolean(body.chosePkoTrap),
      subscribedShares: Math.round(sharesVal),
      archetype: typeof body.archetype === "string" ? body.archetype.slice(0, 64) : "",
    });

    return NextResponse.json({
      ok: true,
      totalRuns: updated.totalRuns,
      totalBankPolskiShares: updated.totalBankPolskiShares,
      avgSavedPct: Math.round(updated.sumSavedPct / updated.totalRuns),
      savedBuckets: updated.savedBuckets,
    });
  } catch {
    return NextResponse.json({ error: "Błąd odczytu danych." }, { status: 400 });
  }
}
