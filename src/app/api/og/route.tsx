import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

const PERSONA_LABELS: Record<string, string> = {
  slusarz: "Ślusarz fabryczny z Woli",
  nauczycielka: "Nauczycielka szkoły powszechnej",
  subiekt: "Subiekt handlowy z Marszałkowskiej",
  kolejarz: "Kolejarz węzła warszawskiego",
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const pKey = searchParams.get("p") || "";
  const roleParam =
    searchParams.get("role") ||
    PERSONA_LABELS[pKey] ||
    "Mieszkaniec Warszawy, jesień 1923";
  const role = roleParam.slice(0, 60);

  const rawSavedParam = searchParams.get("s") ?? searchParams.get("saved");
  const parsedSaved = rawSavedParam !== null ? Number(rawSavedParam) : NaN;
  const hasResult = Number.isFinite(parsedSaved) && rawSavedParam !== "";
  const saved = hasResult ? Math.max(0, Math.min(160, Math.round(parsedSaved))) : 0;

  const rawZl = Number(searchParams.get("zl") ?? "0");
  const zloty = Number.isFinite(rawZl) ? Math.max(0, Math.min(50000, Math.round(rawZl))) : 0;

  const arch = (
    searchParams.get("a") ||
    searchParams.get("arch") ||
    "Milionerzy bez Chleba · Gorączka 1923–1924"
  ).slice(0, 64);

  const signer = (searchParams.get("n") || "").trim().slice(0, 32);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "54px 64px",
          backgroundColor: "#0a0807",
          backgroundImage:
            "radial-gradient(circle at 80% 20%, rgba(212,160,84,0.22), transparent 55%), radial-gradient(circle at 15% 85%, rgba(217,78,52,0.18), transparent 50%)",
          border: "2px solid rgba(212,160,84,0.45)",
          color: "#f3ede2",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(212,160,84,0.28)",
            paddingBottom: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "20px",
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "#d4a054",
            }}
          >
            ŚWIADEK DZIEJÓW · ŚWIADECTWO SKARBOWE 1923–1924
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "18px",
              color: "#b5aa99",
            }}
          >
            1 ZŁ = 1 800 000 MKP
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              fontSize: hasResult ? "50px" : "62px",
              fontWeight: 700,
              lineHeight: 1.08,
              color: "#f3ede2",
            }}
          >
            {hasResult
              ? `${signer ? `${signer}: ` : ""}${
                  pKey === "nauczycielka" || role.toLowerCase().includes("nauczycielka")
                    ? "Ocaliłam"
                    : "Ocaliłem"
                } ${saved}% siły nabywczej w piekle 35 715% hiperinflacji`
              : "Milionerzy bez Chleba: Gorączka 1923–1924"}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "28px",
              color: "#f0c878",
            }}
          >
            {hasResult
              ? `${role} · Archetyp: ${arch}${zloty > 0 ? ` · ${zloty} zł w parytecie złotym 1924` : ""}`
              : "Czy przetrwałbyś tydzień, w którym 1 dolar skoczył do 10 125 000 marek polskich?"}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(212,160,84,0.28)",
            paddingTop: "20px",
            fontSize: "20px",
            color: "#b5aa99",
          }}
        >
          <div style={{ display: "flex" }}>
            Dane źródłowe: GUS Rocznik Statystyki RP 1924 · Dz.U. 1924 poz. 28 i 351
          </div>
          <div style={{ display: "flex", color: "#d4a054", fontWeight: 700 }}>
            swiadek-dziejow.pl/milionerzy-1923
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
    }
  );
}
