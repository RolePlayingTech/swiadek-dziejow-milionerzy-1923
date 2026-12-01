import { NextResponse } from "next/server";
import { checkLedgerHealth } from "@/lib/communityLedger";

export const dynamic = "force-dynamic";

export async function GET() {
  const ledger = await checkLedgerHealth();
  return NextResponse.json(
    {
      status: ledger.status === "degraded" ? "degraded" : "ok",
      project: "swiadek-dziejow-milionerzy-1923",
      basePath: "/milionerzy-1923",
      ledgerStatus: ledger.status,
      ...(ledger.code ? { ledgerErrorCode: ledger.code } : {}),
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
