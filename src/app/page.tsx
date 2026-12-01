import type { Metadata } from "next";
import Milionerzy1923Experience from "@/components/Milionerzy1923Experience";
import { CANONICAL_URL, parseAndVerifyChallenge } from "@/lib/challengeCodec";

type SearchParamsPromise = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}): Promise<Metadata> {
  const sp = await searchParams;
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
  return <Milionerzy1923Experience />;
}
