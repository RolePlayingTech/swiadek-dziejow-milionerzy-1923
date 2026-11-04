import { NextRequest, NextResponse } from "next/server";
import { readCommunityLedger, recordRunInLedger } from "@/lib/communityLedger";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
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
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Zbyt wiele zapisów w krótkim czasie. Spróbuj za chwilę." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    if (
      typeof body !== "object" ||
      body === null ||
      typeof body.savedPurchasingPowerPct !== "number"
    ) {
      return NextResponse.json({ error: "Nieprawidłowe dane zgłoszenia." }, { status: 400 });
    }

    const updated = await recordRunInLedger({
      personaId: String(body.personaId || "slusarz").slice(0, 32),
      savedPurchasingPowerPct: Number(body.savedPurchasingPowerPct) || 50,
      guessedJan1924BreadMkp: Number(body.guessedJan1924BreadMkp) || 50000,
      chosePkoTrap: Boolean(body.chosePkoTrap),
      subscribedShares: Number(body.subscribedShares) || 1,
      archetype: String(body.archetype || "").slice(0, 64),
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
