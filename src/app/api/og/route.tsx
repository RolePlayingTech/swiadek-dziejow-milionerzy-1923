import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { parseAndVerifyChallenge } from "@/lib/challengeCodec";

export const runtime = "nodejs";

interface CachedOgFonts {
  playfairBold: ArrayBuffer;
  spaceGroteskSemiBold: ArrayBuffer;
  jetBrainsMonoBold: ArrayBuffer;
}

let cachedFontsPromise: Promise<CachedOgFonts | null> | null = null;

function bufferToArrayBuffer(buf: Buffer): ArrayBuffer {
  const ab = new ArrayBuffer(buf.byteLength);
  new Uint8Array(ab).set(buf);
  return ab;
}

function getOgFonts(): Promise<CachedOgFonts | null> {
  if (!cachedFontsPromise) {
    cachedFontsPromise = (async () => {
      try {
        const [playfairBuf, spaceBuf, monoBuf] = await Promise.all([
          fs.readFile(path.join(process.cwd(), "public", "fonts", "PlayfairDisplay-Bold.ttf")),
          fs.readFile(path.join(process.cwd(), "public", "fonts", "SpaceGrotesk-SemiBold.ttf")),
          fs.readFile(path.join(process.cwd(), "public", "fonts", "JetBrainsMono-Bold.ttf")),
        ]);
        return {
          playfairBold: bufferToArrayBuffer(playfairBuf),
          spaceGroteskSemiBold: bufferToArrayBuffer(spaceBuf),
          jetBrainsMonoBold: bufferToArrayBuffer(monoBuf),
        };
      } catch {
        cachedFontsPromise = null;
        return null;
      }
    })();
  }
  return cachedFontsPromise;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const challenge = parseAndVerifyChallenge(searchParams);
  const fontAssets = await getOgFonts();

  const fonts = fontAssets
    ? [
        {
          name: "Playfair Display",
          data: fontAssets.playfairBold,
          weight: 700 as const,
          style: "normal" as const,
        },
        {
          name: "Space Grotesk",
          data: fontAssets.spaceGroteskSemiBold,
          weight: 600 as const,
          style: "normal" as const,
        },
        {
          name: "JetBrains Mono",
          data: fontAssets.jetBrainsMonoBold,
          weight: 700 as const,
          style: "normal" as const,
        },
      ]
    : undefined;

  const hasResult = Boolean(challenge && challenge.verified);
  const saved = challenge ? challenge.s : 0;
  const zloty = challenge ? challenge.zl : 0;
  const role = challenge ? challenge.roleLabel : "Mieszkaniec Warszawy, jesień 1923";
  const arch = challenge ? challenge.archetypeTitle : "Milionerzy bez Chleba · Gorączka 1923–1924";
  const signer = challenge?.n ?? "";
  const verb = challenge?.isFeminine ? "Ocaliłam" : "Ocaliłem";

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
          fontFamily: '"Space Grotesk", sans-serif',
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
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: "19px",
              letterSpacing: "3px",
              color: "#d4a054",
            }}
          >
            ŚWIADEK DZIEJÓW · ŚWIADECTWO SKARBOWE 1923–1924
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: '"JetBrains Mono", monospace',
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
              fontFamily: '"Playfair Display", serif',
              fontSize: hasResult ? "48px" : "58px",
              fontWeight: 700,
              lineHeight: 1.1,
              color: "#f3ede2",
            }}
          >
            {hasResult
              ? `${signer ? `${signer}: ` : ""}${verb} ${saved}% siły nabywczej w piekle 35 715% hiperinflacji`
              : "Milionerzy bez Chleba: Gorączka 1923–1924"}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "27px",
              lineHeight: 1.32,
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
            fontSize: "19px",
            color: "#b5aa99",
          }}
        >
          <div style={{ display: "flex" }}>
            Dane źródłowe: GUS Rocznik Statystyki RP 1924 · Dz.U. 1924 poz. 28 i 351
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: '"JetBrains Mono", monospace',
              color: "#d4a054",
              fontWeight: 700,
            }}
          >
            swiadek-dziejow.pl/milionerzy-1923
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      ...(fonts ? { fonts } : {}),
      headers: {
        "Cache-Control": hasResult
          ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400"
          : "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
      },
    }
  );
}
