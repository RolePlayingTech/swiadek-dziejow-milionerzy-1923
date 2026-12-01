import type { Metadata } from "next";
import Script from "next/script";
import Milionerzy1923Experience from "@/components/Milionerzy1923Experience";
import { CANONICAL_URL, parseAndVerifyChallenge } from "@/lib/challengeCodec";

export const dynamic = "force-static";

type SearchParamsPromise = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata(
  ...args: [{ searchParams?: SearchParamsPromise }?]
): Promise<Metadata> {
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return {
      alternates: {
        canonical: CANONICAL_URL,
      },
    };
  }
  const sp = args[0]?.searchParams ? await args[0].searchParams : {};
  const verifiedChallenge = parseAndVerifyChallenge(sp);

  if (!verifiedChallenge) {
    return {
      alternates: {
        canonical: CANONICAL_URL,
      },
    };
  }

  const { s: safeSaved, n: signer, roleLabel, archetypeTitle, token } = verifiedChallenge;
  const ogImageUrl = `/milionerzy-1923/api/og?w=${encodeURIComponent(token)}`;
  const socialTitle = `${
    signer ? `${signer}: ` : ""
  }${safeSaved}% ocalonej siły nabywczej w 1923 r. | Milionerzy bez Chleba`;
  const socialDesc = `Rola: ${roleLabel} · Archetyp: „${archetypeTitle}”. Sprawdź, czy przetrwasz warszawską hiperinflację 35 715% i reformę Władysława Grabskiego!`;

  return {
    title: socialTitle,
    description: socialDesc,
    alternates: {
      canonical: CANONICAL_URL,
    },
    openGraph: {
      title: socialTitle,
      description: socialDesc,
      url: CANONICAL_URL,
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
  return (
    <>
      <Milionerzy1923Experience />

      <section
        aria-label="Kontekst historyczny, źródła pierwotne GUS i powiązane materiały Świadka Dziejów"
        className="sr-only"
      >
        <h2>
          Hiperinflacja marki polskiej 1923 i reforma walutowa Władysława Grabskiego 1924
        </h2>
        <p>
          Milionerzy bez Chleba 1923–1924 to interaktywny symulator historyczny oparty na
          pierwotnych tablicach <em>Rocznika Statystyki Rzeczypospolitej Polskiej 1924</em>{" "}
          Głównego Urzędu Statystycznego, ustawie o naprawie Skarbu Państwa z 11 stycznia
          1924 r. (Dz.U. 1924 nr 4 poz. 28) oraz rozporządzeniu Prezydenta RP o zmianie
          ustroju pieniężnego z 14 kwietnia 1924 r. (Dz.U. 1924 nr 34 poz. 351). Od
          stycznia 1923 do stycznia 1924 cena chleba razowego w Warszawie wzrosła o
          35 715%, a 28 kwietnia 1924 r. otwarto prywatny akcyjny Bank Polski SA i
          wprowadzono złotego po kursie 1 zł = 1 800 000 marek polskich (9/31 g czystego
          złota).
        </p>

        <h2>Powiązane filmy dokumentalne, artykuły i rozdziały w ekosystemie Świadek Dziejów</h2>
        <ul>
          <li>
            <a href="https://swiadek-dziejow.pl/">
              Portal główny Świadek Dziejów — filmy, mapy i gry historyczne
            </a>
          </li>
          <li>
            <a href="https://www.youtube.com/watch?v=1q1moyxiDPg">
              Film dokumentalny: Polska lat 90. — transformacja, hiperinflacja 1989–1990 i
              denominacja złotego 1995 (YouTube @swiadek_dziejow)
            </a>
          </li>
          <li>
            <a href="https://www.youtube.com/watch?v=anmdb9GJ-8M">
              Film dokumentalny: Złoto Banku Polskiego 1939 — ewakuacja kruszcu II RP
              (YouTube @swiadek_dziejow)
            </a>
          </li>
          <li>
            <a href="https://www.youtube.com/@swiadek_dziejow">
              Oficjalny kanał YouTube Świadek Dziejów
            </a>
          </li>
          <li>
            <a href="https://swiadek-dziejow.pl/artykuly-historyczne/11-listopada-1918-dlaczego-niepodleglosc-nie-narodzila-sie-w-jeden-dzien">
              Esej źródłowy: 11 listopada 1918 — dlaczego niepodległość i skarb II RP nie
              narodziły się w jeden dzień
            </a>
          </li>
          <li>
            <a href="https://swiadek-dziejow.pl/historia-polski/niepodleglosc/">
              Historia Polski: Odzyskanie niepodległości i budowa II Rzeczypospolitej
            </a>
          </li>
          <li>
            <a href="https://swiadek-dziejow.pl/historia-polski/iii-rp/">
              Historia Polski: Narodziny III RP i reforma Balcerowicza
            </a>
          </li>
          <li>
            <a href="https://swiadek-dziejow.pl/artykuly-historyczne">
              Artykuły i analizy historyczne Świadka Dziejów
            </a>
          </li>
          <li>
            <a href="https://swiadek-dziejow.pl/wielki-trebusz">
              Wielki Trebusz 3D — symulator średniowiecznej machiny oblężniczej
            </a>
          </li>
        </ul>
      </section>

      <Script
        src="https://app.mumro.io/api/website-analytics/script.js?p=wa_DRu7oiXMoXiW117JsnANN4fb"
        strategy="afterInteractive"
      />
    </>
  );
}
