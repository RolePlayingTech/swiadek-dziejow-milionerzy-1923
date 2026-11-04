import type { Metadata } from "next";
import Milionerzy1923Experience from "@/components/Milionerzy1923Experience";

const PERSONA_NAMES: Record<string, string> = {
  slusarz: "Ślusarz fabryczny z Woli",
  nauczycielka: "Nauczycielka szkoły powszechnej",
  subiekt: "Subiekt handlowy z Marszałkowskiej",
  kolejarz: "Kolejarz węzła warszawskiego",
};

type SearchParamsPromise = Promise<Record<string, string | string[] | undefined>>;

function pickFirst(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? "";
  return val ?? "";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}): Promise<Metadata> {
  const sp = await searchParams;
  const p = pickFirst(sp.p).slice(0, 24);
  const s = pickFirst(sp.s).slice(0, 8);
  const zl = pickFirst(sp.zl).slice(0, 8);
  const a = pickFirst(sp.a).slice(0, 64);
  const n = pickFirst(sp.n).slice(0, 32);

  const parsedSaved = s !== "" ? Number(s) : NaN;
  const hasChallenge = Number.isFinite(parsedSaved);

  if (!hasChallenge) {
    return {};
  }

  const safeSaved = Math.max(0, Math.min(160, Math.round(parsedSaved)));
  const roleLabel = PERSONA_NAMES[p] || "Mieszkaniec Warszawy (1923)";

  const ogQuery = new URLSearchParams();
  if (p) ogQuery.set("p", p);
  ogQuery.set("s", String(safeSaved));
  if (zl) ogQuery.set("zl", zl);
  if (a) ogQuery.set("a", a);
  if (n) ogQuery.set("n", n);

  const ogImageUrl = `/milionerzy-1923/api/og?${ogQuery.toString()}`;
  const socialTitle = `${
    n ? `${n}: ` : ""
  }${safeSaved}% ocalonej siły nabywczej w 1923 r. | Milionerzy bez Chleba`;
  const socialDesc = `Rola: ${roleLabel}${
    a ? ` · Archetyp: „${a}”` : ""
  }. Sprawdź, czy przetrwasz warszawską hiperinflację 35 715% i reformę Władysława Grabskiego!`;

  return {
    title: socialTitle,
    description: socialDesc,
    openGraph: {
      title: socialTitle,
      description: socialDesc,
      url: `https://swiadek-dziejow.pl/milionerzy-1923?${ogQuery.toString()}`,
      siteName: "Świadek Dziejów",
      locale: "pl_PL",
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: socialTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDesc,
      images: [ogImageUrl],
    },
  };
}

export default function Milionerzy1923Page() {
  return <Milionerzy1923Experience />;
}
