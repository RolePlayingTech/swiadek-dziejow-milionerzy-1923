import type { Metadata, Viewport } from "next";
import { Playfair_Display, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { CANONICAL_URL } from "@/lib/challengeCodec";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  preload: false,
  weight: ["700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  preload: true,
  weight: ["400", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  preload: false,
  weight: ["500", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#08070a",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://swiadek-dziejow.pl"),
  title: "Milionerzy bez Chleba: Gorączka 1923–1924 | Świadek Dziejów",
  description:
    "Symulator warszawskiej hiperinflacji 35 715% (1923) i reformy walutowej Władysława Grabskiego (1924) na pierwotnych danych GUS | Świadek Dziejów.",
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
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
      "@type": "Organization",
      "@id": "https://swiadek-dziejow.pl/#organization",
      name: "Świadek Dziejów",
      url: "https://swiadek-dziejow.pl/",
      sameAs: ["https://www.youtube.com/@swiadek_dziejow"],
    },
    {
      "@type": "WebSite",
      "@id": "https://swiadek-dziejow.pl/#website",
      name: "Świadek Dziejów",
      url: "https://swiadek-dziejow.pl/",
    },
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
        "Symulator warszawskiej hiperinflacji 35 715% (1923) i reformy walutowej Władysława Grabskiego (1924) na pierwotnych danych GUS | Świadek Dziejów.",
      author: { "@id": "https://swiadek-dziejow.pl/#organization" },
      publisher: { "@id": "https://swiadek-dziejow.pl/#organization" },
      isPartOf: { "@id": "https://swiadek-dziejow.pl/#website" },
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
      author: { "@id": "https://swiadek-dziejow.pl/#organization" },
      publisher: { "@id": "https://swiadek-dziejow.pl/#organization" },
      isPartOf: { "@id": "https://swiadek-dziejow.pl/#website" },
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
      </body>
    </html>
  );
}
