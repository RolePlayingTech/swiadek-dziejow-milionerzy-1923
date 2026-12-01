import type { Metadata } from "next";
import { Playfair_Display, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { CANONICAL_URL } from "@/lib/challengeCodec";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: ["400", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://swiadek-dziejow.pl"),
  title: "Milionerzy bez Chleba: Gorączka 1923–1924 | Świadek Dziejów",
  description:
    "Interaktywne doświadczenie historyczne Świadka Dziejów. Sprawdź, czy przetrwasz warszawską hiperinflację 35 715% z jesieni 1923 r., zatrzymaj prasy drukarskie z Władysława Grabskiego i przelicz swój dzisiejszy portfel na złotego w parytecie złota z 1924 r.",
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    title: "Milionerzy bez Chleba: Gorączka 1923–1924 | Świadek Dziejów",
    description:
      "Gdy 1 dolar skoczył na giełdzie w Warszawie do 10 125 000 marek polskich, a kelner podbijał rachunek w trakcie picia kawy. Cofnij zegarek Świadka Dziejów do 1923 r.",
    url: CANONICAL_URL,
    siteName: "Świadek Dziejów",
    locale: "pl_PL",
    type: "website",
    images: [
      {
        url: "/milionerzy-1923/api/og",
        width: 1200,
        height: 630,
        alt: "Milionerzy bez Chleba: Gorączka 1923–1924 — Świadek Dziejów",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Milionerzy bez Chleba: Gorączka 1923–1924 | Świadek Dziejów",
    description:
      "Czy przetrwasz gorączkę, w której 1 dolar kosztował ponad 10 milionów marek, a 1 nowego złotego wymieniano za 1 800 000 mkp?",
    images: ["/milionerzy-1923/api/og"],
  },
};

const STRUCTURED_DATA_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${CANONICAL_URL}#webapp`,
      name: "Milionerzy bez Chleba: Gorączka 1923–1924",
      url: CANONICAL_URL,
      inLanguage: "pl-PL",
      applicationCategory: "EducationalApplication",
      operatingSystem: "All",
      isAccessibleForFree: true,
      description:
        "Interaktywny symulator historyczny warszawskiej hiperinflacji 35 715% (1923–1924) oraz reformy walutowej Władysława Grabskiego oparty na danych pierwotnych GUS i Dziennika Ustaw RP.",
      author: {
        "@type": "Organization",
        name: "Świadek Dziejów",
        url: "https://swiadek-dziejow.pl/",
        sameAs: ["https://www.youtube.com/@swiadek_dziejow"],
      },
      publisher: {
        "@type": "Organization",
        name: "Świadek Dziejów",
        url: "https://swiadek-dziejow.pl/",
        sameAs: ["https://www.youtube.com/@swiadek_dziejow"],
      },
      isPartOf: {
        "@type": "WebSite",
        name: "Świadek Dziejów",
        url: "https://swiadek-dziejow.pl/",
      },
    },
    {
      "@type": "LearningResource",
      "@id": `${CANONICAL_URL}#learning-resource`,
      name: "Milionerzy bez Chleba — hiperinflacja w II RP i reforma walutowa Władysława Grabskiego (1923–1924)",
      url: CANONICAL_URL,
      inLanguage: "pl-PL",
      learningResourceType: ["Interactive Simulation", "Historical Case Study"],
      educationalUse: ["Self-directed learning", "History & Economics Education"],
      about: [
        "Hiperinflacja w Polsce 1923",
        "Reforma walutowa Władysława Grabskiego 1924",
        "Marka polska i wprowadzenie złotego",
        "Bank Polski SA",
      ],
      temporalCoverage: "1918/1924",
      isAccessibleForFree: true,
      author: {
        "@type": "Organization",
        name: "Świadek Dziejów",
        url: "https://swiadek-dziejow.pl/",
      },
      isPartOf: {
        "@type": "WebSite",
        name: "Świadek Dziejów",
        url: "https://swiadek-dziejow.pl/",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" className="dark">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(STRUCTURED_DATA_JSON_LD),
          }}
        />
      </head>
      <body
        className={`${playfair.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} antialiased bg-[#08070a] text-[#f3ede2] selection:bg-[#d4a054]/30 selection:text-[#f0c878]`}
      >
        <div className="film-grain" aria-hidden="true" />
        {children}
        <Script
          src="https://app.mumro.io/api/website-analytics/script.js?p=wa_DRu7oiXMoXiW117JsnANN4fb"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
