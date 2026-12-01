/**
 * „Milionerzy bez Chleba: Gorączka 1923–1924” — Zweryfikowana warstwa danych historycznych
 * Świadek Dziejów (https://swiadek-dziejow.pl)
 *
 * ŹRÓDŁA PIERWOTNE (zero liczb syntetycznych):
 * 1. Główny Urząd Statystyczny RP, „Wiadomości Statystyczne Głównego Urzędu Statystycznego”,
 *    Rok I (nr 1–5, X–XII 1923) oraz Rok II (nr 1–24, I–XII 1924), Warszawa 1923–1924.
 * 2. Główny Urząd Statystyczny RP, „Statystyka Pracy”, Rok II, zeszyt 7–12 (lipiec–grudzień 1923), Warszawa 1923.
 * 3. Główny Urząd Statystyczny RP, „Rocznik Statystyki Rzeczypospolitej Polskiej 1924”, Warszawa 1925.
 * 4. Dziennik Ustaw Rzeczypospolitej Polskiej 1923 i 1924 (zweryfikowane przez Sejm ELI API: https://api.sejm.gov.pl/eli/acts/DU/1924):
 *    - Dz.U. 1923 nr 94 poz. 746 (Ustawa z 11 VIII 1923 r. o podatku majątkowym — 1 mld franków złotych)
 *    - Dz.U. 1923 nr 127 poz. 1044 (Ustawa z 6 XII 1923 r. o zastosowaniu stałej jednostki do obliczania danin — frank złoty)
 *    - Dz.U. 1924 nr 4 poz. 28 (Ustawa z 11 I 1924 r. o naprawie Skarbu Państwa i reformie walutowej)
 *    - Dz.U. 1924 nr 7 poz. 65 (Rozporządzenie Prezydenta RP z 20 I 1924 r. w przedmiocie systemu monetarnego)
 *    - Dz.U. 1924 nr 8 poz. 75 (Rozporządzenie Prezydenta RP z 20 I 1924 r. — statut Banku Polskiego SA)
 *    - Dz.U. 1924 nr 12 poz. 104 (Rozporządzenie Prezydenta RP z 1 II 1924 r. o zamknięciu kredytu dla Skarbu Państwa w PKKP)
 *    - Dz.U. 1924 nr 34 poz. 351 (Rozporządzenie Prezydenta RP z 14 IV 1924 r. o zmianie ustroju pieniężnego — 1 zł = 1 800 000 mkp)
 *    - Dz.U. 1924 nr 35 poz. 366 (Rozporządzenie Prezydenta RP z 14 IV 1924 r. o poborze pierwszej raty podatku majątkowego)
 *    - Dz.U. 1924 nr 39 poz. 406 (Ustawa z 11 IV 1924 r. o ochronie lokatorów)
 *    - Dz.U. 1924 nr 42 poz. 441 (Rozporządzenie Prezydenta RP z 14 V 1924 r. o przerachowaniu zobowiązań prywatno-prawnych — „Lex Zoll”)
 */

export type PersonaId = "slusarz" | "nauczycielka" | "subiekt" | "kolejarz";

export interface InflationTimelinePoint {
  id: string;
  monthLabel: string;
  shortLabel: string;
  dateISO: string;
  /** Kurs 1 USD na Giełdzie Pieniężnej w Warszawie (w markach polskich; dla V 1924 ekwiwalent 5,18 zł × 1 800 000 mkp) */
  usdRateMkp: number;
  /** Cena detaliczna 1 kg chleba żytniego pytlowego w Warszawie wg GUS (w mkp; dla V 1924 ekwiwalent 0,32 zł × 1 800 000 mkp) */
  breadKgMkp: number;
  /** Cena detaliczna 100 kg węgla kamiennego w Warszawie wg GUS (w mkp) */
  coal100kgMkp: number;
  /** Cena detaliczna 1 kg masła śmietankowego w Warszawie wg GUS (w mkp) */
  butterKgMkp: number;
  /** Cena detaliczna 1 pary skórzanych kamaszy męskich w Warszawie wg GUS (w mkp) */
  shoesPairMkp: number;
  /** Cena normalnego biletu dziennego Tramwajów Miejskich m.st. Warszawy (w mkp) */
  tramTicketMkp: number;
  /** Miesięczna zmiana kosztów utrzymania w Warszawie wg Komisji do badania kosztów utrzymania przy GUS (%) */
  monthlyInflationPct: number;
  /** Wypowiedź / adnotacja historyczna do punktu osi czasu */
  historicalNote: string;
  /** Dokładna metryka źródła GUS / Dz.U. */
  primarySource: string;
  /** Opcjonalny przelicznik w złotych po denominacji z 28 IV 1924 r. */
  postReformZloty?: {
    usdRateZl: number;
    breadKgZl: number;
    coal100kgZl: number;
    butterKgZl: number;
    shoesPairZl: number;
    tramTicketZl: number;
  };
}

export interface WorkDuration {
  hours: number;
  minutes: number;
  totalMinutes: number;
  formatted: string;
}

export type BasketItemId =
  | "bread1kg"
  | "butter1kg"
  | "shoesPair"
  | "coal1ton"
  | "rent1room";

export interface WorkTimeComparisonItem {
  itemId: BasketItemId;
  itemLabel: string;
  unitLabel: string;
  priceNov1923Mkp: number;
  priceJun1924Zloty: number;
  priceNov2026Pln: number;
  nov1923: WorkDuration;
  jun1924: WorkDuration;
  nov2026: WorkDuration;
  historicalInsight: string;
}

export interface Persona1923 {
  id: PersonaId;
  title: string;
  subtitle: string;
  workplaceAndDistrict: string;
  historicalDescription: string;
  swiadekIntroQuote: string;
  /** Płaca miesięczna w drugiej połowie października 1923 r. (punkt wejścia w jesienną gorączkę, w mkp) */
  payOct1923Mkp: number;
  /** Płaca miesięczna w listopadzie 1923 r. (w mkp) */
  payNov1923Mkp: number;
  /** Stabilna płaca miesięczna w czerwcu 1924 r. po reformie Grabskiego (w nowych złotych) */
  payJun1924Zloty: number;
  /** Orientacyjna płaca miesięczna netto (na rękę) na analogicznym etacie w Polsce w listopadzie 2026 r. (w PLN) */
  payNov2026NetPln: number;
  monthlyWorkHours1923: number;
  monthlyWorkHours2026: number;
  hourlyNov1923Mkp: number;
  hourlyJun1924Zloty: number;
  hourlyNov2026Pln: number;
  payFrequencyNote: string;
  primaryWageSource: string;
  /** Cechy mechaniczne odróżniające rozgrywkę tą rolą w Akcie 2 */
  isFeminine?: boolean;
  gameplayTraitBadge: string;
  hesitationIntervalMs: number;
  cashTrapExtraPenaltyPct: number;
  realAssetBonusPct: number;
  roleHintsByDilemma: Record<string, string>;
  workTimeBasket: WorkTimeComparisonItem[];
}

export interface StreetDilemmaOption {
  id: string;
  label: string;
  shortTag: string;
  actionSummary: string;
  /** Mnożnik realnej siły nabywczej na tym etapie (np. 0.28 = utrata 72% realnej wartości; 1.14 = zysk +14%) */
  purchasingPowerMultiplier: number;
  /** Zmiana procentowa realnej siły nabywczej na tym kroku (np. -72, +6, +14) */
  purchasingPowerDeltaPct: number;
  /** Flaga dla telemetrii: czy gracz wpadł w nominalną pułapkę książeczki PKO */
  isPkoTrap?: boolean;
  riskNote: string;
  outcomeHeadline: string;
  swiadekCommentary: string;
  howDoWeKnowFootnote: string;
}

export interface StreetDilemma1923 {
  id: string;
  stepNumber: number;
  dateLabel: string;
  locationLabel: string;
  title: string;
  historicalLead: string;
  archivalImageSrc: string;
  archivalImageCaption: string;
  /** Czy scena używa interaktywnego rachunku kawiarnianego CafeBillWidget */
  usesCafeBillWidget?: boolean;
  usdContextMkp: number;
  breadContextMkp: number;
  options: StreetDilemmaOption[];
}

export interface GrabskiLever1924 {
  id: string;
  pillarNumber: 1 | 2 | 3;
  dateLabel: string;
  title: string;
  subtitle: string;
  legalActCitation: string;
  eliPdfUrl: string;
  problemBefore: string;
  grabskiAction: string;
  measurableEffect: string;
  socialCostNote: string;
  swiadekCommentary: string;
  stabilizationWeightPct: number;
}

export interface PrimarySourceCard {
  id: string;
  category: "dziennik-ustaw" | "statystyka-gus" | "zbiory-archiwalne";
  badgeLabel: string;
  title: string;
  yearLabel: string;
  institution: string;
  keyExcerptOrMetric: string;
  url: string;
  secondaryUrl?: string;
}

export interface HistoricalMythCard {
  id: string;
  mythHeadline: string;
  factHeadline: string;
  detailedExplanation: string;
  verifiedMetricBadge: string;
  sourceCitation: string;
}

export interface ArchivalAssetMeta {
  id: string;
  /** Ścieżka z uwzględnieniem Next.js basePath (/milionerzy-1923/archiwum/...) dla tagów <img> */
  src: string;
  /** Ścieżka względem katalogu public (/archiwum/...) */
  publicPath: string;
  title: string;
  year: string;
  authorOrInstitution: string;
  license: string;
  licenseUrl?: string;
  legalBasis: string;
  sourceUrl: string;
  rewersSrc?: string;
  awersSrc?: string;
  width: number;
  height: number;
}

export interface SurvivalArchetype {
  id: string;
  minSavedPct: number;
  title: string;
  subtitle: string;
  swiadekVerdict: string;
}

/**
 * Twarde stałe ustawowe i statystyczne reformy skarbowo-walutowej 1923–1924
 */
export const REFORM_PARITY_1924 = {
  /** Kurs wymiany z 28 IV 1924 r. (Dz.U. 1924 nr 34 poz. 351): 1 zł = 1 800 000 mkp */
  mkpPerZloty: 1_800_000,
  /** Ustawowy parytet złota (Dz.U. 1924 nr 7 poz. 65): 9/31 grama czystego złota = 0,29032258 g Au */
  pureGoldGramsPerZlotyExact: 9 / 31,
  pureGoldGramsPerZloty: 0.2903,
  /** Parytet 1 USD po reformie: 5,1826 zł (w obrocie giełdowym 5,18 zł = 1 frank szwajcarski × 5,18) */
  usdParityZloty: 5.18,
  /** Kurs 1 USD na Giełdzie Warszawskiej 31 XII 1923 r. */
  endOf1923UsdMkp: 6_375_000,
  /** Rekordowy kurs urzędowy 1 USD na Giełdzie Warszawskiej w dniu paniki 8 I 1924 r. (Wiad. Stat. GUS 1924 nr 6 s. 3) */
  peakOfficialUsdMkp: 10_125_000,
  /** Rekordowy kurs w obrotach prywatnych 8 I 1924 r. (Wiad. Stat. GUS 1924 nr 6 s. 3) */
  peakPrivateUsdMkp: 12_610_000,
  /** Kurs stabilizacyjny 1 USD utrzymywany od lutego do 27 kwietnia 1924 r. */
  stabilizedSpring1924UsdMkp: 9_325_000,
  /** Najwyższy nominał banknotu wprowadzonego do obiegu przez PKKP (emisja z datą 20 XI 1923 r.) */
  highestCirculatingBanknoteMkp: 10_000_000,
  /** Zamrożony z dniem 1 II 1924 r. dług Skarbu Państwa w PKKP (Wiad. Stat. GUS 1924 nr 5–11) */
  pkkpFrozenTreasuryDebtMkp: 291_700_000_000_000,
  /** Kapitał zakładowy Banku Polskiego SA (Dz.U. 1924 nr 8 poz. 75): 100 000 000 zł = 1 000 000 akcji po 100 zł */
  bankPolskiShareCapitalZloty: 100_000_000,
  bankPolskiTotalShares: 1_000_000,
  bankPolskiSharePriceZloty: 100,
  /** Roczny wzrost kosztów utrzymania w Warszawie w 1923 r. wg Komisji przy GUS (%) */
  warsaw1923AnnualCostOfLivingRisePct: 35_715,
  /** Orientacyjna cena 1 grama czystego złota NBP / rynek kruszcowy w Polsce w XI 2026 r. (PLN/g) do przeliczeń edukacyjnych */
  goldGramPln2026Approx: 500,
} as const;

/**
 * Zweryfikowane skany archiwalne w katalogu public/archiwum/
 * (pełna metryka licencyjna również w public/archiwum/credits.json)
 */
export const ARCHIVAL_ASSETS: Record<string, ArchivalAssetMeta> = {
  banknot500tys: {
    id: "banknot-500tys-mkp-1923",
    src: "/milionerzy-1923/archiwum/banknot-500tys-mkp-1923.webp",
    publicPath: "/archiwum/banknot-500tys-mkp-1923.webp",
    title: "Banknot 500 000 marek polskich PKKP (30 sierpnia 1923 r., awers)",
    year: "1923",
    authorOrInstitution:
      "Polska Krajowa Kasa Pożyczkowa (reprodukcja: Gabinet Numizmatyczny Damian Marciniak / Wikimedia Commons)",
    license: "CC BY-SA 4.0 / Domena Publiczna (art. 4 pkt 2 PrAut)",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    legalBasis:
      "Urzędowy znak pieniężny PKKP w Domenie Publicznej (art. 4 pkt 2 PrAut); skan numizmatyczny udostępniony na CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:500000_marek_polskich_1923_awers.jpg",
    width: 720,
    height: 372,
  },
  banknot5mln: {
    id: "banknot-5mln-mkp-1923",
    src: "/milionerzy-1923/archiwum/banknot-5mln-mkp-1923.webp",
    publicPath: "/archiwum/banknot-5mln-mkp-1923.webp",
    title: "Banknot 5 000 000 marek polskich PKKP (20 listopada 1923 r., awers)",
    year: "1923",
    authorOrInstitution:
      "Polska Krajowa Kasa Pożyczkowa (reprodukcja: Gabinet Numizmatyczny Damian Marciniak / Wikimedia Commons)",
    license: "CC BY-SA 4.0 / Domena Publiczna (art. 4 pkt 2 PrAut)",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    legalBasis:
      "Urzędowy znak pieniężny PKKP w Domenie Publicznej (art. 4 pkt 2 PrAut); skan numizmatyczny udostępniony na CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:5000000_marek_polskich_1923_awers.jpg",
    width: 720,
    height: 350,
  },
  banknot10mln: {
    id: "banknot-10mln-mkp-1923",
    src: "/milionerzy-1923/archiwum/banknot-10mln-mkp-1923.webp",
    publicPath: "/archiwum/banknot-10mln-mkp-1923.webp",
    title: "Banknot 10 000 000 marek polskich PKKP (20 listopada 1923 r., awers)",
    year: "1923",
    authorOrInstitution: "Polska Krajowa Kasa Pożyczkowa (proj. Wacław Borowski) / Wikimedia Commons",
    license: "Domena Publiczna",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    legalBasis: "Domena Publiczna (art. 4 pkt 2 PrAut — urzędowy znak pieniężny RP)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:10_mln_PKKP.jpg",
    width: 720,
    height: 313,
  },
  banknot1zloty: {
    id: "banknot-1-zloty-1924",
    src: "/milionerzy-1923/archiwum/banknot-1-zloty-1924.webp",
    publicPath: "/archiwum/banknot-1-zloty-1924.webp",
    title: "Bilet Banku Polskiego 1 złoty (druk z datą 1919 r., w obiegu od 28 IV 1924 r.)",
    year: "1924 (druk 1919)",
    authorOrInstitution: "Bank Polski SA / Wikimedia Commons",
    license: "Domena Publiczna",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    legalBasis: "Domena Publiczna (art. 4 pkt 2 PrAut — urzędowy znak pieniężny Banku Polskiego)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:1zloty-1919.jpg",
    width: 720,
    height: 958,
  },
  moneta2zlote: {
    id: "moneta-2-zlote-1924",
    src: "/milionerzy-1923/archiwum/moneta-2-zlote-1924.webp",
    rewersSrc: "/milionerzy-1923/archiwum/moneta-2-zlote-1924-rewers.webp",
    awersSrc: "/milionerzy-1923/archiwum/moneta-2-zlote-1924-awers.webp",
    publicPath: "/archiwum/moneta-2-zlote-1924.webp",
    title:
      "Srebrna moneta 2 złote 1924 „Żniwiarka” (rewers proj. Tadeusz Breyer, awers proj. Edmund Bartłomiejczyk, Ag 750)",
    year: "1924 (obieg od I 1925)",
    authorOrInstitution: "Skarb Państwa RP / Mennica Paryska (fot. Janeczkas / Wikimedia Commons)",
    license: "CC BY-SA 4.0 / Domena Publiczna (art. 4 pkt 2 PrAut)",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    legalBasis:
      "Wizerunek urzędowej monety RP w Domenie Publicznej (art. 4 pkt 2 PrAut); fotografia numizmatyczna na licencji CC BY-SA 4.0 (Janeczkas — wyodrębniono tarcze awersu i rewersu)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:2_zlote_1924_rog_i_pochodnia.jpg",
    width: 720,
    height: 394,
  },
  grabskiPortret: {
    id: "wladyslaw-grabski-1925",
    src: "/milionerzy-1923/archiwum/wladyslaw-grabski-1925.webp",
    publicPath: "/archiwum/wladyslaw-grabski-1925.webp",
    title: "Premier i Minister Skarbu Władysław Grabski (zakład fot. A. Masłowskiego, ok. 1925 r.)",
    year: "ok. 1924–1925",
    authorOrInstitution: "Biblioteka Narodowa / Polona (sygn. F.1434/III) / Wikimedia Commons",
    license: "Domena Publiczna",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    legalBasis: "Domena Publiczna (zbiory Biblioteki Narodowej / Polona)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Wladyslaw_Grabski_ca_1925_(772758).jpg",
    width: 720,
    height: 1082,
  },
  warszawaChlodna: {
    id: "warszawa-chlodna-1923",
    src: "/milionerzy-1923/archiwum/warszawa-chlodna-1923.webp",
    publicPath: "/archiwum/warszawa-chlodna-1923.webp",
    title: "Ulica Chłodna w Warszawie z tramwajem miejskim w drodze ku Kercelakowi (lata 20. XX w.)",
    year: "ok. 1922–1925",
    authorOrInstitution: "Fot. Zdzisław Marcinkowski (1880–1944) / Wikimedia Commons",
    license: "Domena Publiczna",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    legalBasis: "Domena Publiczna (autor Zdzisław Marcinkowski zmarł w 1944 r. — ponad 70 lat temu)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Ulica_Ch%C5%82odna_w_Warszawie_w_latach_20.jpg",
    width: 720,
    height: 465,
  },
  warszawaPlacBankowy: {
    id: "warszawa-plac-bankowy-1923",
    src: "/milionerzy-1923/archiwum/warszawa-plac-bankowy-1923.webp",
    publicPath: "/archiwum/warszawa-plac-bankowy-1923.webp",
    title: "Plac Bankowy i gmach Ministerstwa Skarbu w Warszawie (lata 20. XX w.)",
    year: "ok. 1922–1925",
    authorOrInstitution: "Fot. Zdzisław Marcinkowski (1880–1944) / Wikimedia Commons",
    license: "Domena Publiczna",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    legalBasis: "Domena Publiczna (autor Zdzisław Marcinkowski zmarł w 1944 r. — ponad 70 lat temu)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Plac_Bankowy_w_Warszawie_w_latach_20.jpg",
    width: 720,
    height: 459,
  },
};

/**
 * 1. INFLATION_TIMELINE — 12 zweryfikowanych punktów od listopada 1918 r.,
 *    przez miesięczną krzywą hiperinflacji V 1923 – I 1924, po stabilizację w lutym i maju 1924 r.
 */
export const INFLATION_TIMELINE: InflationTimelinePoint[] = [
  {
    id: "1918-11",
    monthLabel: "Listopad 1918",
    shortLabel: "XI 1918",
    dateISO: "1918-11-11",
    usdRateMkp: 8,
    breadKgMkp: 2,
    coal100kgMkp: 12,
    butterKgMkp: 18,
    shoesPairMkp: 120,
    tramTicketMkp: 0.5,
    monthlyInflationPct: 6.5,
    historicalNote:
      "Odzyskanie niepodległości. Rzeczpospolita przejmuje tymczasowo Polską Krajową Kasę Pożyczkową (PKKP) i markę polską po okupacji niemieckiej — 1 dolar kosztuje zaledwie 8 marek, lecz młode państwo bez granic i jednolitego systemu podatkowego musi finansować odbudowę oraz wojnę o granice kredytem emisyjnym.",
    primarySource:
      "Rocznik Statystyki RP 1920/22 i 1924, GUS; Z. Karpiński, Ustroje pieniężne w Polsce od roku 1917.",
  },
  {
    id: "1923-05",
    monthLabel: "Maj 1923",
    shortLabel: "V 1923",
    dateISO: "1923-05-31",
    usdRateMkp: 52_875,
    breadKgMkp: 3_128,
    coal100kgMkp: 48_000,
    butterKgMkp: 28_168,
    shoesPairMkp: 350_000,
    tramTicketMkp: 1_000,
    monthlyInflationPct: 12.9,
    historicalNote:
      "Koniec krótkiej wiosennej odwilży za czasów Władysława Grabskiego jako ministra skarbu. Pod koniec maja powstaje większościowy gabinet Wincentego Witosa (koalicja Chjeno-Piast), a rynek walutowy z niepokojem patrzy na rosnący deficyt kolei i skarbu.",
    primarySource:
      "Statystyka Pracy GUS R. II z. 7–12 (1923), s. 135 i 154; Wiadomości Statystyczne GUS R. I nr 2, s. 2.",
  },
  {
    id: "1923-06",
    monthLabel: "Czerwiec 1923",
    shortLabel: "VI 1923",
    dateISO: "1923-06-30",
    usdRateMkp: 104_000,
    breadKgMkp: 3_493,
    coal100kgMkp: 54_280,
    butterKgMkp: 28_310,
    shoesPairMkp: 434_000,
    tramTicketMkp: 1_000,
    monthlyInflationPct: 48.5,
    historicalNote:
      "Dolar podwaja cenę w ciągu jednego miesiąca, przebijając psychologiczną barierę 100 000 marek polskich. W odpowiedzi na ucieczkę od marki dymisję składa Władysław Grabski (30 VI 1923), nie godząc się na dalszy dodruk bez reformy podatkowej.",
    primarySource:
      "Statystyka Pracy GUS R. II z. 7–12 (1923), s. 149–152; Wiadomości Statystyczne GUS R. I nr 2, s. 1–2.",
  },
  {
    id: "1923-07",
    monthLabel: "Lipiec 1923",
    shortLabel: "VII 1923",
    dateISO: "1923-07-31",
    usdRateMkp: 196_750,
    breadKgMkp: 5_743,
    coal100kgMkp: 88_291,
    butterKgMkp: 42_313,
    shoesPairMkp: 700_000,
    tramTicketMkp: 1_500,
    monthlyInflationPct: 51.0,
    historicalNote:
      "Restrykcje dewizowe ministra Huberta Ignacego Linde nie zatrzymują paniki — handel schodzi na „czarną giełdę”. Przez zakłady włókiennicze i metalowe przetacza się letnia fala strajków o automatyczną indeksację płac do drożyzny.",
    primarySource:
      "Statystyka Pracy GUS R. II z. 7–12 (1923), s. 149–155.",
  },
  {
    id: "1923-08",
    monthLabel: "Sierpień 1923",
    shortLabel: "VIII 1923",
    dateISO: "1923-08-31",
    usdRateMkp: 249_000,
    breadKgMkp: 9_147,
    coal100kgMkp: 162_250,
    butterKgMkp: 79_074,
    shoesPairMkp: 950_000,
    tramTicketMkp: 3_500,
    monthlyInflationPct: 91.1,
    historicalNote:
      "Miesięczny skok kosztów utrzymania w Warszawie przekracza 90% — gospodarka wchodzi w podręcznikowy próg hiperinflacji (powyżej 50% m/m). 30 sierpnia 1923 r. PKKP datuje nową emisję banknotów o nominale 500 000 marek.",
    primarySource:
      "Statystyka Pracy GUS R. II z. 7–12 (1923), s. 149–155; Wiadomości Statystyczne GUS R. I nr 2, s. 2.",
  },
  {
    id: "1923-09",
    monthLabel: "Wrzesień 1923",
    shortLabel: "IX 1923",
    dateISO: "1923-09-30",
    usdRateMkp: 350_000,
    breadKgMkp: 10_500,
    coal100kgMkp: 239_700,
    butterKgMkp: 141_400,
    shoesPairMkp: 1_365_000,
    tramTicketMkp: 5_000,
    monthlyInflationPct: 48.7,
    historicalNote:
      "Cisza przed jesiennym wybuchem. Tekę ministra skarbu obejmuje Władysław Kucharski. Para skórzanych kamaszy męskich w Warszawie kosztuje już ponad 1,36 mln marek — przeciętny warszawiak staje się papierowym milionerem.",
    primarySource:
      "Statystyka Pracy GUS R. II z. 7–12 (1923), s. 153–155; Wiadomości Statystyczne GUS R. I nr 2, s. 1–2.",
  },
  {
    id: "1923-10",
    monthLabel: "Październik 1923",
    shortLabel: "X 1923",
    dateISO: "1923-10-31",
    usdRateMkp: 1_612_000,
    breadKgMkp: 28_000,
    coal100kgMkp: 580_000,
    butterKgMkp: 480_000,
    shoesPairMkp: 5_970_000,
    tramTicketMkp: 10_000,
    monthlyInflationPct: 187.5,
    historicalNote:
      "Pionowa ściana hiperinflacji: w ciągu jednego miesiąca dolar rośnie prawie pięciokrotnie (do 1,61 mln mkp), odzież w Warszawie drożeje o 337%, a koszty utrzymania o rekordowe 187,5%! Zakłady przechodzą na wypłaty tygodniowe w paczkach banknotów 500 000 mkp.",
    primarySource:
      "Wiadomości Statystyczne GUS R. I nr 2 (XI 1923), s. 1–2 oraz nr 4 (XII 1923), s. 1–2.",
  },
  {
    id: "1923-11",
    monthLabel: "Listopad 1923",
    shortLabel: "XI 1923",
    dateISO: "1923-11-30",
    usdRateMkp: 3_535_000,
    breadKgMkp: 78_000,
    coal100kgMkp: 1_140_000,
    butterKgMkp: 1_650_000,
    shoesPairMkp: 11_950_000,
    tramTicketMkp: 30_000,
    monthlyInflationPct: 156.6,
    historicalNote:
      "Militaryzacja kolei, strajk powszechny i „Krwawy Wtorek” w Krakowie (6 XI 1923 — 32 zabitych po obu stronach). Dolar przekracza 3,5 mln mkp, 1 tona węgla kosztuje 11,4 mln mkp, a 20 listopada PKKP przygotowuje emisję banknotów 5 000 000 i 10 000 000 mkp.",
    primarySource:
      "Wiadomości Statystyczne GUS R. I nr 4 (XII 1923), s. 1–2 oraz nr 5, s. 2.",
  },
  {
    id: "1923-12",
    monthLabel: "Grudzień 1923",
    shortLabel: "XII 1923",
    dateISO: "1923-12-31",
    usdRateMkp: 6_375_000,
    breadKgMkp: 255_000,
    coal100kgMkp: 3_120_000,
    butterKgMkp: 4_590_000,
    shoesPairMkp: 29_300_000,
    tramTicketMkp: 80_000,
    monthlyInflationPct: 157.7,
    historicalNote:
      "Do obiegu wchodzą banknoty 10 000 000 marek polskich. 14 grudnia upada rząd Witosa, a 19 grudnia 1923 r. pozaparlamentarny gabinet ratunku skarbu tworzy Władysław Grabski. W Sylwestra na Giełdzie Warszawskiej 1 USD kosztuje 6 375 000 mkp.",
    primarySource:
      "Wiadomości Statystyczne GUS R. II nr 2 (I 1924), s. 1–4 oraz nr 3, s. 1.",
  },
  {
    id: "1924-01",
    monthLabel: "Styczeń 1924",
    shortLabel: "I 1924",
    dateISO: "1924-01-31",
    usdRateMkp: 9_300_000,
    breadKgMkp: 716_000,
    coal100kgMkp: 13_020_000,
    butterKgMkp: 8_277_000,
    shoesPairMkp: 50_800_000,
    tramTicketMkp: 250_000,
    monthlyInflationPct: 149.8,
    historicalNote:
      "Kulminacja gorączki i punkt zwrotny! 8 stycznia 1924 r. kurs urzędowy dolara dotyka szczytu 10 125 000 mkp (w obrotach prywatnych 12 610 000 mkp). 11 stycznia Sejm uchwala pełnomocnictwa dla Grabskiego (Dz.U. poz. 28), a interwencja giełdowa zbija i rygluje dolara na poziomie 9 300 000 – 9 350 000 mkp.",
    primarySource:
      "Wiadomości Statystyczne GUS R. II nr 3 (II 1924), s. 2; nr 4, s. 1; nr 6, s. 3; Dz.U. 1924 nr 4 poz. 28.",
  },
  {
    id: "1924-02",
    monthLabel: "Luty 1924",
    shortLabel: "II 1924",
    dateISO: "1924-02-29",
    usdRateMkp: 9_325_000,
    breadKgMkp: 662_000,
    coal100kgMkp: 12_122_500,
    butterKgMkp: 9_791_000,
    shoesPairMkp: 47_100_000,
    tramTicketMkp: 250_000,
    monthlyInflationPct: -2.2,
    historicalNote:
      "Szok stabilizacyjny! 1 lutego 1924 r. dekret Prezydenta RP (Dz.U. poz. 104) zamyka kredyt Skarbu Państwa w PKKP na kwocie 291,7 biliona mkp. Prasa drukarska dla budżetu staje — od 9 lutego dolar stoi nieruchomo na 9 325 000 mkp, a ceny w Warszawie spadają o 2,2%!",
    primarySource:
      "Wiadomości Statystyczne GUS R. II nr 5 (III 1924), s. 2 oraz nr 6, s. 1–3; Dz.U. 1924 nr 12 poz. 104.",
  },
  {
    id: "1924-05",
    monthLabel: "Maj 1924 (Epoka Złotego)",
    shortLabel: "V 1924",
    dateISO: "1924-05-31",
    usdRateMkp: 9_324_000,
    breadKgMkp: 576_000,
    coal100kgMkp: 10_800_000,
    butterKgMkp: 8_820_000,
    shoesPairMkp: 52_200_000,
    tramTicketMkp: 270_000,
    monthlyInflationPct: -0.9,
    historicalNote:
      "Pierwszy pełny miesiąc nowego Złotego po denominacji z 28 kwietnia 1924 r. (1 zł = 1 800 000 mkp = 0,2903 g złota). Bank Polski SA wymienia marki, dolar kosztuje stabilne 5,18 zł, bochenek żytniego chleba 32 grosze, a bilet tramwajowy 15 groszy.",
    primarySource:
      "Wiadomości Statystyczne GUS R. II nr 11 (VI 1924), s. 1; nr 12, s. 1; nr 20, s. 2–3; Dz.U. 1924 nr 34 poz. 351.",
    postReformZloty: {
      usdRateZl: 5.18,
      breadKgZl: 0.32,
      coal100kgZl: 6.0,
      butterKgZl: 4.9,
      shoesPairZl: 29.0,
      tramTicketZl: 0.15,
    },
  },
];

/**
 * 9 miesięcznych punktów (Maj 1923 → Styczeń 1924) gotowych bezpośrednio dla komponentu YouDrawCurveStage
 */
export const YOU_DRAW_CURVE_POINTS: InflationTimelinePoint[] = INFLATION_TIMELINE.slice(1, 10);

/**
 * Ceny referencyjne 5 towarów koszyka w trzech epokach (XI 1923, VI 1924, XI 2026)
 */
export const BASKET_BENCHMARK_PRICES: Record<
  BasketItemId,
  {
    itemLabel: string;
    unitLabel: string;
    nov1923Mkp: number;
    jun1924Zloty: number;
    nov2026Pln: number;
    sourceNote: string;
  }
> = {
  bread1kg: {
    itemLabel: "Chleb żytni pytlowy",
    unitLabel: "1 kg",
    nov1923Mkp: 78_000,
    jun1924Zloty: 0.3,
    nov2026Pln: 9.5,
    sourceNote:
      "XI 1923: 78 000 mkp (Wiad. Stat. GUS R. I nr 4); VI 1924: 0,30 zł (Wiad. Stat. GUS R. II nr 13 s. 1); XI 2026: 9,50 PLN (koszyk detaliczny GUS).",
  },
  butter1kg: {
    itemLabel: "Masło śmietankowe",
    unitLabel: "1 kg",
    nov1923Mkp: 1_650_000,
    jun1924Zloty: 4.1,
    nov2026Pln: 38.0,
    sourceNote:
      "XI 1923: 1 650 000 mkp (Wiad. Stat. GUS R. I nr 4); VI 1924: 4,10 zł (Wiad. Stat. GUS R. II nr 13 s. 1); XI 2026: 38,00 PLN (5 kostek po 200 g, GUS).",
  },
  shoesPair: {
    itemLabel: "Buty skórzane (kamasze)",
    unitLabel: "1 para",
    nov1923Mkp: 11_950_000,
    jun1924Zloty: 29.0,
    nov2026Pln: 380.0,
    sourceNote:
      "XI 1923: 11 950 000 mkp (Stat. Pracy s. 155 + wskaźnik odzieży GUS); VI 1924: 29,00 zł (Wiad. Stat. GUS R. II nr 20 s. 2: kamasze męskie w Warszawie); XI 2026: 380,00 PLN.",
  },
  coal1ton: {
    itemLabel: "Węgiel kamienny na opał",
    unitLabel: "1 tona (1000 kg)",
    nov1923Mkp: 11_400_000,
    jun1924Zloty: 55.0,
    nov2026Pln: 1_950.0,
    sourceNote:
      "XI 1923: 11 400 000 mkp za tonę (1 140 000 mkp / 100 kg wg GUS); VI 1924: 55,00 zł za tonę (Wiad. Stat. GUS R. II nr 14 s. 1: 0,55 zł / 10 kg); XI 2026: 1 950,00 PLN.",
  },
  rent1room: {
    itemLabel: "Czynsz za 1 izbę / kawalerkę w Warszawie",
    unitLabel: "1 miesiąc",
    nov1923Mkp: 380_000,
    jun1924Zloty: 10.8,
    nov2026Pln: 2_900.0,
    sourceNote:
      "XI 1923: ok. 380 000 mkp — komorne z wodą zamrożone ustawą o ochronie lokatorów do zaledwie 1,4% stawki złotej z 1914 r. (Wiad. Stat. GUS 1924 nr 17 s. 1)! VI 1924: 10,80 zł po częściowej waloryzacji do 31,6% stawki przedwojennej (Dz.U. 1924 poz. 406); XI 2026: 2 900,00 PLN najem rynkowy kawalerki w Warszawie.",
  },
};

function calcWorkDuration(itemPrice: number, hourlyWage: number): WorkDuration {
  const totalMinutes = Math.max(1, Math.round((itemPrice / hourlyWage) * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  let formatted: string;
  if (hours === 0) {
    formatted = `${minutes} min`;
  } else if (minutes === 0) {
    formatted = `${hours} godz.`;
  } else {
    formatted = `${hours} godz. ${minutes} min`;
  }
  return { hours, minutes, totalMinutes, formatted };
}

function buildPersonaBasket(
  hourlyNov1923Mkp: number,
  hourlyJun1924Zloty: number,
  hourlyNov2026Pln: number
): WorkTimeComparisonItem[] {
  const insights: Record<BasketItemId, string> = {
    bread1kg:
      "Jesienią 1923 r. czas pracy na bochenek chleba podwoił się względem okresu po stabilizacji Grabskiego, bo płace indeksowano z dwutygodniowym opóźnieniem.",
    butter1kg:
      "Tłuszcze i nabiał były w 1923 r. dobrem luksusowym — 1 kg masła pochłaniał niemal dwie dniówki robocze (ponad 10× więcej czasu pracy niż w 2026 r.).",
    shoesPair:
      "Największy szok przemysłowy II RP: na jedną parę porządnych skórzanych butów w listopadzie 1923 r. trzeba było pracować od 82 do 109 godzin — ponad pół miesiąca!",
    coal1ton:
      "Tona górnośląskiego węgla w warszawskim detalu wymagała blisko dwóch tygodni pracy w 1923 r.; po reformie 1924 r. spadła do ok. 45–52 godzin.",
    rent1room:
      "Paradoks epoki! Ustawa o ochronie lokatorów zamroziła czynsze w 1923 r. do 1,4% przedwojennej wartości (2–3 godziny pracy miesięcznie!), co uratowało najemców przed eksmisją, ale całkowicie zatrzymało prywatną budowę kamienic.",
  };

  return (Object.keys(BASKET_BENCHMARK_PRICES) as BasketItemId[]).map((itemId) => {
    const ref = BASKET_BENCHMARK_PRICES[itemId];
    return {
      itemId,
      itemLabel: ref.itemLabel,
      unitLabel: ref.unitLabel,
      priceNov1923Mkp: ref.nov1923Mkp,
      priceJun1924Zloty: ref.jun1924Zloty,
      priceNov2026Pln: ref.nov2026Pln,
      nov1923: calcWorkDuration(ref.nov1923Mkp, hourlyNov1923Mkp),
      jun1924: calcWorkDuration(ref.jun1924Zloty, hourlyJun1924Zloty),
      nov2026: calcWorkDuration(ref.nov2026Pln, hourlyNov2026Pln),
      historicalInsight: insights[itemId],
    };
  });
}

/**
 * 2. PERSONAS_1923 — 4 grywalne tożsamości warszawskie z jesieni 1923 r.
 *    (identyfikatory zgodne z src/lib/communityLedger.ts: slusarz | nauczycielka | subiekt | kolejarz)
 */
export const PERSONAS_1923: Persona1923[] = [
  {
    id: "slusarz",
    title: "Ślusarz fabryczny z Woli",
    subtitle: "Wykwalifikowany rzemieślnik metalowiec · 46 godzin tygodniowo",
    workplaceAndDistrict:
      "Towarzystwo Przemysłowe Zakładów Mechanicznych „Lilpop, Rau i Loewenstein” SA, Warszawa-Wola",
    historicalDescription:
      "Należysz do najlepiej zorganizowanej grupy robotniczej stolicy. Związek zawodowy metalowców wywalczył wypłaty co sobotę oraz automatyczny dodatek drożyźniany liczony według wskaźnika Komisji GUS — problem w tym, że zanim komisja podliczy ceny z ubiegłego tygodnia, bochenek na Woli zdąży podrożeć o kolejną połowę.",
    swiadekIntroQuote:
      "Widziałem Twoje dłonie czarne od smaru pod bramą „Lilpopa” przy Bema. W sobotę w południe kasjer wydawał Ci przewiązany sznurkiem plik półmilionówek, a Twoja żona już czekała u furty, by biec z nimi ku straganom przy Chłodnej, zanim popołudniowa ceduła giełdowa zetnie z nich jedną trzecią.",
    payOct1923Mkp: 13_950_000,
    payNov1923Mkp: 29_212_500,
    payJun1924Zloty: 220,
    payNov2026NetPln: 6_200,
    monthlyWorkHours1923: 200,
    monthlyWorkHours2026: 168,
    hourlyNov1923Mkp: 146_062.5,
    hourlyJun1924Zloty: 1.1,
    hourlyNov2026Pln: 36.9,
    payFrequencyNote:
      "Wypłata tygodniowa (w każdą sobotę): śr. 1 168 500 mkp dziennie w XI 1923 r. (931 000 mkp w I poł. i 1 406 000 mkp w II poł. listopada).",
    primaryWageSource:
      "Wiadomości Statystyczne GUS R. I nr 4 (XII 1923), s. 1 (płace rzemieślnika w przemyśle metalowym w Warszawie) oraz R. II nr 9 (1924), s. 6–7.",
    gameplayTraitBadge: "Wypłata tygodniowa + dodatek GUS: wolniejsze topnienie gotówki i +3% przy zakupach towarowych",
    hesitationIntervalMs: 8200,
    cashTrapExtraPenaltyPct: 0,
    realAssetBonusPct: 3,
    roleHintsByDilemma: {
      "october-payday-gate":
        "Perspektywa Woli: Jako metalowiec z „Lilpopa” dostajesz pieniądze co sobotę, a żony robotników czekają pod bramą przy Bema z wózkami na węgiel.",
      "mala-ziemianska-and-loan":
        "Perspektywa Woli: Koledzy z odlewni przestrzegają przed rewersami w markach — w cechu metalowców liczy się już tylko kwintal żyta lub tona węgla.",
      "bloody-tuesday-november-strike":
        "Perspektywa Woli: Związek metalowców prowadzi na Woli własną spółdzielnię spożywców i ma bezpośredni kontakt z gospodarzami spod Ożarowa.",
      "december-10m-note-and-turning-point":
        "Perspektywa Woli: Majster ostrzega, że prasy PKKP będą jeszcze tłoczyć marki przez cały styczeń — zabezpiecz opał do lutego.",
    },
    workTimeBasket: buildPersonaBasket(146_062.5, 1.1, 36.9),
  },
  {
    id: "nauczycielka",
    title: "Nauczycielka szkoły powszechnej",
    subtitle: "Inteligencja na etacie państwowym · X grupa uposażenia",
    workplaceAndDistrict: "Publiczna Szkoła Powszechna nr 34 na Powiślu, Warszawa",
    historicalDescription:
      "Uczysz siedemdziesięcioro dzieci w dwuzmianowej klasie na Powiślu. Twoją pensję reguluje ustawa z 9 października 1923 r. (Dz.U. poz. 924) poprzez tzw. „mnożną” uchwalaną raz na miesiąc przez Radę Ministrów. Otrzymujesz pieniądze z góry pierwszego dnia miesiąca — i patrzysz bezradnie, jak do dwudziestego listopada Twoja pensja topnieje o sześćdziesiąt procent.",
    swiadekIntroQuote:
      "Pamiętam nauczycielki z Powiśla i Starego Miasta jesienią dwudziestego trzeciego roku: pierwszego listopada niosły z kasy skarbowej dziewiętnaście milionów marek, a pod koniec miesiąca dzieliły jedną kostkę margaryny na czworo i cerowały przedwojenne trzewiki, bo na nowe zabrakłoby połowy pensji.",
    payOct1923Mkp: 9_900_000,
    payNov1923Mkp: 19_180_000,
    payJun1924Zloty: 195,
    payNov2026NetPln: 5_800,
    monthlyWorkHours1923: 160,
    monthlyWorkHours2026: 168,
    hourlyNov1923Mkp: 119_875,
    hourlyJun1924Zloty: 1.21875,
    hourlyNov2026Pln: 34.52,
    payFrequencyNote:
      "Wypłata miesięczna z góry 1. dnia miesiąca (+ doraźne zaliczki drożyźniane w połowie miesiąca) z 20% dodatkiem stołecznym dla m.st. Warszawy.",
    primaryWageSource:
      "Dz.U. 1923 nr 116 poz. 924 (Ustawa z 9 X 1923 r. o uposażeniu funkcjonarjuszów państwowych) + poz. 937; Wiadomości Statystyczne GUS R. II nr 11 (1924), s. 8.",
    isFeminine: true,
    gameplayTraitBadge: "Pensja raz w miesiącu z góry: surowsza kara (-5%) za trzymanie gotówki, +2% w spółdzielni i obligacjach złotych",
    hesitationIntervalMs: 5600,
    cashTrapExtraPenaltyPct: -5,
    realAssetBonusPct: 2,
    roleHintsByDilemma: {
      "october-payday-gate":
        "Perspektywa Powiśla: Kolejna pełna pensja nauczycielska dopiero 1 listopada! Jeśli zostawisz marki w szufladzie lub w PKO, w trzecim tygodniu miesiąca zabraknie na opał.",
      "mala-ziemianska-and-loan":
        "Perspektywa Powiśla: W pokoju nauczycielskim starsza koleżanka pokazuje przedwojenną książeczkę oszczędnościową — stopniała do ceny zeszytu szkolnego.",
      "bloody-tuesday-november-strike":
        "Perspektywa Powiśla: Rodzice uczniów z Powiśla organizują samopomoc i wspólne zakupy ziemniaków bezpośrednio z wozów za rogatkami.",
      "december-10m-note-and-turning-point":
        "Perspektywa Powiśla: Czytasz w Dzienniku Ustaw z 6 XII 1923 r. o wprowadzeniu stałego miernika „franka złotego” (0,2903 g złota).",
    },
    workTimeBasket: buildPersonaBasket(119_875, 1.21875, 34.52),
  },
  {
    id: "subiekt",
    title: "Subiekt handlowy z Marszałkowskiej",
    subtitle: "Młodszy pracownik sklepowo-biurowy · Śródmieście",
    workplaceAndDistrict: "Dom Towarowy i Magazyn Konfekcji przy ul. Marszałkowskiej, Warszawa",
    historicalDescription:
      "Stoisz za mahoniową ladą w sercu handlowej Warszawy i trzy razy dziennie przepisujesz kartoniki z cenami w witrynie, gdy goniec przynosi z Giełdy Pieniężnej przy Królewskiej najnowszy kurs dolara. Znasz każdy fortel kupców, wiesz kiedy hurtownicy chowają towar pod ladę na „remanent”, ale sam dostajesz pensję w papierowych markach co dwa tygodnie.",
    swiadekIntroQuote:
      "Przez szybę przy Marszałkowskiej widziałeś gorączkę z pierwszego rzędu: rano klient kupował u Ciebie parę kamaszy za dziesięć milionów, a wieczorem szef kazał Ci wypisać na metce dwanaście milionów i zamknąć drzwi na zasuwę. Kto stał blisko kasy, ten najszybciej rozumiał, że papier parzy w palce.",
    payOct1923Mkp: 12_500_000,
    payNov1923Mkp: 24_000_000,
    payJun1924Zloty: 210,
    payNov2026NetPln: 5_200,
    monthlyWorkHours1923: 200,
    monthlyWorkHours2026: 168,
    hourlyNov1923Mkp: 120_000,
    hourlyJun1924Zloty: 1.05,
    hourlyNov2026Pln: 30.95,
    payFrequencyNote:
      "Wypłata dwutygodniowa (1. i 15. dnia miesiąca) + drobna prowizja od utargu sklepowego.",
    primaryWageSource:
      "Wiadomości Statystyczne GUS R. I nr 4 (XII 1923), s. 1 (płace pracowników handlowych i biurowych w Warszawie) oraz R. II nr 9 (1924), s. 6–7.",
    gameplayTraitBadge: "Wgląd w cedułę giełdową przy Królewskiej: +4% premii przy walucie, wekslach i mierniku złotym",
    hesitationIntervalMs: 6800,
    cashTrapExtraPenaltyPct: -2,
    realAssetBonusPct: 4,
    roleHintsByDilemma: {
      "october-payday-gate":
        "Perspektywa Marszałkowskiej: Twój pryncypał co wieczór wymienia cały dzienny utarg u zaufanego kantoru i ani jednej marki nie zostawia w kasie na noc.",
      "mala-ziemianska-and-loan":
        "Perspektywa Marszałkowskiej: Widzisz na własne oczy, jak hurtownicy tekstylni biorą towar na 30-dniowy weksel markowy, a sprzedają go za ekwiwalent dolara.",
      "bloody-tuesday-november-strike":
        "Perspektywa Marszałkowskiej: Wszystkie magazyny przy Marszałkowskiej spuszczają żaluzje z napisem „REMANENT” — kupowanie dziś za marki u ulicznych pośredników to pewna strata.",
      "december-10m-note-and-turning-point":
        "Perspektywa Marszałkowskiej: Na giełdzie przy Królewskiej szepczą, że w styczniu nowy rząd rzuci rezerwy walutowe przeciw spekulantom grającym na dalszy krach marki!",
    },
    workTimeBasket: buildPersonaBasket(120_000, 1.05, 30.95),
  },
  {
    id: "kolejarz",
    title: "Kolejarz węzła warszawskiego",
    subtitle: "Starszy konduktor ruchu · Warszawska Dyrekcja Kolei Państwowych",
    workplaceAndDistrict: "Koleje Państwowe (MKŻ), Dworzec Główny (dawny Wiedeński) przy Al. Jerozolimskich",
    historicalDescription:
      "Obsługujesz pociągi dalekobieżne między Warszawą, Zagłębiem a Krakowem. Państwowe koleje przynoszą gigantyczny deficyt, bo taryfy przewozowe nie nadążają za ceną węgla i stali, a rząd Witosa odmawia pełnej waloryzacji Waszych pensji. Gdy w listopadzie 1923 r. stajecie do strajku o chleb, gabinet ogłasza militaryzację kolei i sądy doraźne.",
    swiadekIntroQuote:
      "Na peronie Dworca Głównego u zbiegu Marszałkowskiej i Alej Jerozolimskich widziałem rozlepione białe afisze o militaryzacji kolei. Kazano Wam prowadzić parowozy pod rygorem sądu wojennego, podczas gdy za miesięczną służbę na mrozie nie mogłeś kupić rodzinie nawet dwóch ton węgla.",
    payOct1923Mkp: 10_800_000,
    payNov1923Mkp: 22_000_000,
    payJun1924Zloty: 230,
    payNov2026NetPln: 6_600,
    monthlyWorkHours1923: 200,
    monthlyWorkHours2026: 168,
    hourlyNov1923Mkp: 110_000,
    hourlyJun1924Zloty: 1.15,
    hourlyNov2026Pln: 39.29,
    payFrequencyNote:
      "Wypłata miesięczna z kas Warszawskiej Dyrekcji Kolei Państwowych + dodatki godzinowe drużyn konduktorskich (w XI 1923 r. objęty militaryzacją kolei).",
    primaryWageSource:
      "Dz.U. 1923 nr 116 poz. 924 i nr 117 poz. 937; Dz.U. 1923 nr 113 poz. 908–909 (drużyny konduktorskie) oraz nr 137 poz. 1142; Rocznik Statystyki RP 1924, GUS (koleje państwowe).",
    gameplayTraitBadge: "Służba w ruchu kolejowym: +4% premii przy opale, wymianie podmiejskiej i solidarności strajkowej",
    hesitationIntervalMs: 6500,
    cashTrapExtraPenaltyPct: -3,
    realAssetBonusPct: 4,
    roleHintsByDilemma: {
      "october-payday-gate":
        "Perspektywa Dworca Głównego: Maszyniści z parowozowni na Pradze od tygodni ładują każdą wolną markę w węgiel i słoninę przywożoną z linii siedleckiej.",
      "mala-ziemianska-and-loan":
        "Perspektywa Dworca Głównego: Kasy biletowe co tydzień zmieniają taryfę przewozową — pożyczka bez przelicznika na żyto lub węgiel stopnieje przed grudniem.",
      "bloody-tuesday-november-strike":
        "Perspektywa Dworca Głównego: To Twój własny węzeł kolejowy został zmilitaryzowany! Solidarność związku ZZK i wymiana towarowa na linii podmiejskiej ratują rodziny kolejarzy.",
      "december-10m-note-and-turning-point":
        "Perspektywa Dworca Głównego: Nowy gabinet Grabskiego zapowiada natychmiastową przebudowę budżetu kolei — nie graj na ślepo przeciw stabilizacji.",
    },
    workTimeBasket: buildPersonaBasket(110_000, 1.15, 39.29),
  },
];

/**
 * 3. STREET_DILEMMAS_1923 — 4 autentyczne sceny decyzyjne z jesieni 1923 roku w Warszawie
 */
export const STREET_DILEMMAS_1923: StreetDilemma1923[] = [
  {
    id: "october-payday-gate",
    stepNumber: 1,
    dateLabel: "15 października 1923 · Godzina 14:30",
    locationLabel: "Kasa wypłat i stragany przy ul. Chłodnej w Warszawie",
    title: "Brama Wypłat i Pękające Paczki Półmilionówek",
    historicalLead:
      "Właśnie odbierasz wypłatę w świeżych, pachnących jeszcze farbą drukarską banknotach po 500 000 marek polskich (emisja z 30 VIII 1923 r.). W tym jednym miesiącu koszty utrzymania w Warszawie skoczą o 187,5%, a dolar wzrośnie z 350 000 do 1 612 000 mkp! Masz dwie godziny do zamknięcia składów i kas. Co robisz z gotówką?",
    archivalImageSrc: ARCHIVAL_ASSETS.banknot500tys.src,
    archivalImageCaption:
      "Oryginalny banknot 500 000 marek polskich PKKP z datą 30 sierpnia 1923 r. — podstawowy nominał październikowych wypłat.",
    usdContextMkp: 1_120_000,
    breadContextMkp: 24_000,
    options: [
      {
        id: "pko-booklet",
        label: "Wpłacam pieniądze na książeczkę oszczędnościową PKO",
        shortTag: "Książeczka PKO (Nominalny spokój)",
        actionSummary:
          "Zanosisz plik marek do okienka Pocztowej Kasy Oszczędności przy ul. Jasnej, wierząc w państwowe oprocentowanie i bezpieczeństwo przed kradzieżą.",
        purchasingPowerMultiplier: 0.28,
        purchasingPowerDeltaPct: -72,
        isPkoTrap: true,
        riskNote: "Pułapka iluzji nominalnej: roczne odsetki w markach są ułamkiem tygodniowej inflacji!",
        outcomeHeadline: "Książeczka PKO stopniała o 72% realnej wartości w sześć tygodni",
        swiadekCommentary:
          "Najtragiczniejsza pułapka uczciwych ludzi w 1923 roku. Urzędnik w okienku PKO przy Jasnej starannie wbił stempel z milionami marek, ale gdy wrócisz z tą książeczką zimą, za całość październikowej pensji nie kupisz nawet biletu tramwajowego w obie strony.",
        howDoWeKnowFootnote:
          "Skąd to wiemy? W październiku 1923 r. koszty utrzymania w Warszawie wzrosły o 187,5% w miesiąc (Wiadomości Statystyczne GUS R. I nr 2, s. 1), podczas gdy wkłady markowe w PKO nie podlegały bieżącej waloryzacji złotej; w 1924 r. przeliczono je jedynie ułamkowo na mocy Lex Zoll (Dz.U. 1924 nr 42 poz. 441).",
      },
      {
        id: "coal-and-flour",
        label: "Kupuję od razu węgiel na składzie i worek mąki żytniej",
        shortTag: "Ucieczka w towar (Węgiel i mąka)",
        actionSummary:
          "Wynajmujesz ręczny wózek i ładujesz 200 kg górnośląskiego węgla oraz zapas mąki żytniej i kaszy, zanim hurtownicy podniosą ceny o poranku.",
        purchasingPowerMultiplier: 1.06,
        purchasingPowerDeltaPct: 6,
        riskNote: "Towar nie zgnije do zimy, choć trudno nim zapłacić za nagłą wizytę u lekarza.",
        outcomeHeadline: "Piwnica pełna opału uchroniła budżet przed jesiennym skokiem cen (+6%)",
        swiadekCommentary:
          "Tak ratowała się cała przytomna Warszawa! Gdy papierowy pieniądz traci funkcję tezauryzacji, węgiel w piwnicy, mąka w spiżarni i podzelowane buty stają się twardą walutą domowego skarbca.",
        howDoWeKnowFootnote:
          "Skąd to wiemy? Według GUS cena 100 kg węgla w Warszawie skoczyła między wrześniem a listopadem 1923 r. z 239 700 mkp do 1 140 000 mkp (+375%), wyprzedzając wzrost płac nominalnych (Statystyka Pracy 1923 s. 153; Wiadomości Statystyczne R. I nr 4 s. 1).",
      },
      {
        id: "kercelak-dollar",
        label: "Biegnę na Kercelak wymienić marki na jednodolarówki USA",
        shortTag: "Czarna giełda na Kercelaku (USD)",
        actionSummary:
          "Przeciskasz się między straganami przy ul. Okopowej i Chłodnej, by u ulicznego waluciarza kupić wymięte „zielone” dolary mimo zakazów dewizowych.",
        purchasingPowerMultiplier: 1.14,
        purchasingPowerDeltaPct: 14,
        riskNote: "Ryzyko policyjnej obławy przeciw „paskarstwu walutowemu” oraz szeroki spread cinkciarza.",
        outcomeHeadline: "Dolar przebił 1,6 mln mkp pod koniec miesiąca — ochroniłeś i pomnożyłeś siłę nabywczą (+14%)",
        swiadekCommentary:
          "Miniony gabinet słał policję na „czarną giełdę”, ale ekonomii nie da się zakazać bagnetem. Jednodolarówka zaszyta w podszewce płaszcza na Kercelaku obroniła więcej robotniczych rodzin niż wszystkie okólniki ministra Kucharskiego.",
        howDoWeKnowFootnote:
          "Skąd to wiemy? Restrykcje dewizowe z lata i jesieni 1923 r. wypchnęły obrót walutami na nieoficjalną giełdę uliczną, gdzie kurs dolara przewyższał notowania urzędowe o 8–20% (Wiadomości Statystyczne GUS R. II nr 6, s. 3; Z. Karpiński, O Wielkopolsce, złocie i dalekich podróżach).",
      },
    ],
  },
  {
    id: "mala-ziemianska-and-loan",
    stepNumber: 2,
    dateLabel: "29 października 1923 · Godzina 13:15",
    locationLabel: "Kawiarnia „Mała Ziemiańska”, ul. Mazowiecka 12",
    title: "Ołówek Kopiowy Kelnera i Prośba o Pożyczkę",
    historicalLead:
      "Wchodzisz na chwilę do „Małej Ziemiańskiej” przy Mazowieckiej 12. Zanim dopijesz pół czarnej, goniec z Giełdy Pieniężnej przynosi popołudniowe notowania — kelner podchodzi do stolika i fioletowym ołówkiem kopiowym przekreśla cenę na Twoim rachunku! Przy sąsiednim stoliku znajomy rzemieślnik prosi Cię o pilną pożyczkę 10 milionów marek na wykup surowca „do pierwszego grudnia”.",
    archivalImageSrc: ARCHIVAL_ASSETS.warszawaPlacBankowy.src,
    archivalImageCaption:
      "Plac Bankowy i gmachy skarbowo-giełdowe w Warszawie w latach 20. XX w. (fot. Zdzisław Marcinkowski) — stąd rozchodziły się ceduły kursowe po śródmiejskich kawiarniach.",
    usesCafeBillWidget: true,
    usdContextMkp: 1_612_000,
    breadContextMkp: 28_000,
    options: [
      {
        id: "nominal-loan",
        label: "Pożyczam sąsiadowi w markach bez przelicznika („marka równa marce”)",
        shortTag: "Pożyczka nominalna w mkp",
        actionSummary:
          "Ufasz dawnej zasadzie prawnej, że dług 10 milionów marek pozostaje długiem 10 milionów marek, i spisujecie zwykły rewers na grudzień.",
        purchasingPowerMultiplier: 0.66,
        purchasingPowerDeltaPct: -34,
        riskNote: "Do grudnia 10 mln marek straci trzy czwarte siły nabywczej!",
        outcomeHeadline: "Sąsiad oddał Ci w grudniu dokładnie 10 mln mkp — starczyło ledwie na ułamek dawnego towaru (-34%)",
        swiadekCommentary:
          "Zasada „marka równa marce” zamieniła wierzycieli w żebraków! Dopiero w maju 1924 roku profesor Fryderyk Zoll napisze słynne rozporządzenie waloryzacyjne (Lex Zoll), które pozwoli sądom częściowo przeliczać prywatne długi z okresu hiperinflacji.",
        howDoWeKnowFootnote:
          "Skąd to wiemy? Problem rujnowania wierzycieli nominalizmem markowym przesądził o wydaniu Rozporządzenia Prezydenta RP z 14 maja 1924 r. o przerachowaniu zobowiązań prywatno-prawnych — tzw. Lex Zoll (Dz.U. 1924 nr 42 poz. 441), wprowadzającego skale przerachowania zależne od daty powstania długu.",
      },
      {
        id: "rye-or-gold-clause",
        label: "Płacę kelnerowi z góry przy barze, a pożyczkę indeksuję do kwintala żyta",
        shortTag: "Klauzula żytnia + płatność z góry",
        actionSummary:
          "W kawiarni regulujesz rachunek w sekundzie zamówienia, a na rewersie sąsiada wpisujecie równowartość 100 kg żyta według ceduły giełdy zbożowej.",
        purchasingPowerMultiplier: 1.04,
        purchasingPowerDeltaPct: 4,
        riskNote: "Uczciwe zabezpieczenie obu stron bez lichwy i bez straty kapitału.",
        outcomeHeadline: "Zbożowy miernik wartości ochronił Twój kapitał i dobre relacje z sąsiadem (+4%)",
        swiadekCommentary:
          "Tak narodzili się ziemiańscy i kupieccy ekonomiści z konieczności! W 1923 roku nawet Państwowy Bank Rolny i majątki ziemskie emitowały obligacje i umowy dzierżawne liczone w kwintalach żyta, tonach węgla albo we frankach złotych.",
        howDoWeKnowFootnote:
          "Skąd to wiemy? Miernik żytni i złoty w umowach prywatnych oraz listach zastawnych z lat 1923–1924 dokumentuje Rocznik Statystyki RP 1924 GUS oraz uzasadnienie Komisji Kodyfikacyjnej prof. Fryderyka Zolla do Dz.U. 1924 poz. 441.",
      },
      {
        id: "speculative-credit",
        label: "Odmawiam pożyczki i sam biorę towar ze składu na 30-dniowy weksel markowy",
        shortTag: "Dług inflacyjny (Kupno na weksel)",
        actionSummary:
          "Wykorzystujesz lukę kredytową: bierzesz skórę i tkaniny na kredyt wekslowy w markach, licząc że za miesiąc spłacisz weksel ułamkiem towaru.",
        purchasingPowerMultiplier: 1.12,
        purchasingPowerDeltaPct: 12,
        riskNote: "Wysoki zysk inflacyjny, ale banki i hurtownicy zaczynają żądać lichwiarskich odsetek do 10–15% miesięcznie.",
        outcomeHeadline: "Spłaciłeś listopadowy weksel zdewaluowanym papierem, zyskując na inflacji (+12%)",
        swiadekCommentary:
          "Na tym mechanizmie wyrosły błyskawiczne fortuny „rekiniarzy” z 1923 roku: kto miał dostęp do kredytu markowego w PKKP lub bankach prywatnych, kupował realny majątek, a dług oddawał makulaturą. Gdy Grabski zatrzyma inflację w lutym 1924 r., ci sami spekulanci zbankrutują z dnia na dzień.",
        howDoWeKnowFootnote:
          "Skąd to wiemy? Władysław Grabski w pracy „Dwa lata pracy u podstaw państwowości naszej (1924–1925)” szczegółowo opisał patologię taniego kredytu dyskontowego PKKP, który do końca 1923 r. zasilał spekulację towarową i walutową.",
      },
    ],
  },
  {
    id: "bloody-tuesday-november-strike",
    stepNumber: 3,
    dateLabel: "6–8 listopada 1923 · Alarm w całym kraju",
    locationLabel: "Węzeł kolejowy i rogatki wolskie w Warszawie (echa Krakowa)",
    title: "6 Listopada 1923: Krwawy Wtorek, Strajk i „Remanent”",
    historicalLead:
      "Wstrząs polityczny! Rząd Witosa militaryzuje koleje i wprowadza sądy doraźne, PPS i związki zawodowe ogłaszają strajk powszechny. Z Krakowa nadchodzą dramatyczne depesze o walkach ulicznych przy ul. Dunajewskiego i Domu Robotniczym: ginie 18 robotników i 14 żołnierzy (ułanów), a tłum rozbraja samochód pancerny „Dziadek”. W Warszawie kupcy spuszczają żelazne rolety z kartką „REMANENT”, a podwarszawscy chłopi odmawiają przyjmowania papierowych marek za żywność!",
    archivalImageSrc: ARCHIVAL_ASSETS.warszawaChlodna.src,
    archivalImageCaption:
      "Ulica Chłodna w Warszawie z tramwajem miejskim i dorożkami na arterii prowadzącej ku Kercelakowi (fot. Zdzisław Marcinkowski, lata 20. XX w.) — w dniach strajku listopadowego chłopi pod rogatkami żądali wymiany towarowej.",
    usdContextMkp: 2_450_000,
    breadContextMkp: 68_000,
    options: [
      {
        id: "panic-queue-mkp",
        label: "Przepłacam w markach u paskudników handlujących spod połaci płaszcza",
        shortTag: "Paniczny wykup za marki",
        actionSummary:
          "Stoisz od piątej rano pod zamkniętymi składami i płacisz potrójną stawkę w markach pośrednikom sprzedającym chleb i słoninę od podwórza.",
        purchasingPowerMultiplier: 0.72,
        purchasingPowerDeltaPct: -28,
        riskNote: "Panika strajkowa winduje marże ulicznych spekulantów o kilkadziesiąt procent w jedną dobę.",
        outcomeHeadline: "Strajkowa drożyzna wydrenowała Twój portfel markowy o 28%",
        swiadekCommentary:
          "Kartka „Zamknięte z powodu remanentu” na warszawskich drzwiach nie oznaczała liczenia towaru — oznaczała, że sklepikarz bał się sprzedać mąkę za marki, za które nazajutrz nie odkupi w hurtowni nawet połowy worka.",
        howDoWeKnowFootnote:
          "Skąd to wiemy? Zjawisko zamykania sklepów pod pretekstem inwentaryzacji, odmowy przyjmowania marek przez wieś oraz gwałtownego skoku cen żywności w pierwszym tygodniu listopada 1923 r. dokumentują Wiadomości Statystyczne GUS R. I nr 3–4 oraz prasa warszawska („Kurjer Warszawski”, „Robotnik”, XI 1923).",
      },
      {
        id: "barter-suburban",
        label: "Jadę za rogatki z naftą, solą i gwoździami na wymianę bezpośrednio u gospodarzy",
        shortTag: "Handel wymienny (Barter z wsią)",
        actionSummary:
          "Zamiast bezużytecznego papieru zabierasz bańkę nafty, paczkę gwoździ i sól kuchenną do podwarszawskiej wsi w zamian za worek ziemniaków i połcie słoniny.",
        purchasingPowerMultiplier: 1.05,
        purchasingPowerDeltaPct: 5,
        riskNote: "Wyczerpująca wyprawa w listopadowym chłodzie, ale omijasz marżę pośredników i paraliż gotówki.",
        outcomeHeadline: "Powrót do wymiany naturalnej uchronił domową spiżarnię przed głodem (+5%)",
        swiadekCommentary:
          "Kiedy w dwudziestym wieku obywatel europejskiej stolicy musi wieźć gwoździe i naftę pod Ożarów, by dostać worek kartofli — to znak, że pieniądz papierowy umarł śmiercią kliniczną.",
        howDoWeKnowFootnote:
          "Skąd to wiemy? Cofnięcie się obrotu między miastem a wsią do form wymiany naturalnej (barteru za naftę, sól, żelazo i tkaniny) jesienią 1923 r. odnotował Władysław Grabski w exposé sejmowym oraz J. Zdziechowski w monografii „Finanse Polski w latach 1924 i 1925”.",
      },
      {
        id: "solidarity-mutual-aid",
        label: "Wspieram spółdzielnię spożywców i komitet walczący o „ruchomą skalę płac” wg GUS",
        shortTag: "Spółdzielnia i indeksacja GUS",
        actionSummary:
          "Korzystasz z przydziałów robotniczej spółdzielni spożywców po kosztach hurtowych i dołączasz do żądania cofnięcia militaryzacji oraz indeksacji płac.",
        purchasingPowerMultiplier: 0.96,
        purchasingPowerDeltaPct: -4,
        riskNote: "Kilka dni bez dniówki strajkowej, lecz rząd musi ustąpić i cofnąć sądy doraźne.",
        outcomeHeadline: "Rząd cofnął militaryzację kolei i wypłacił dodatek drożyźniany — przetrwałeś kryzys niemal bez strat (-4%)",
        swiadekCommentary:
          "Po krakowskiej tragedii 6 listopada 1923 roku gabinet Witosa musiał cofnąć stan wyjątkowy i sądy doraźne, lecz politycznie był już skończony. Cała Polska zrozumiała, że hiperinflacja przestała być rubryką w gazecie — stała się kwestią krwi na bruku i przetrwania państwa.",
        howDoWeKnowFootnote:
          "Skąd to wiemy? Bilans wydarzeń krakowskich z 6 XI 1923 r. (18 poległych robotników i 14 żołnierzy, rozbrojenie samochodu pancernego „Dziadek”, odwołanie militaryzacji kolei po rokowaniach z PPS) potwierdzają sprawozdania sejmowej komisji śledczej RP z 1923/1924 r.",
      },
    ],
  },
  {
    id: "december-10m-note-and-turning-point",
    stepNumber: 4,
    dateLabel: "14–20 grudnia 1923 · Przesilenie zimowe",
    locationLabel: "Śródmieście Warszawy · Przeddzień rządu Władysława Grabskiego",
    title: "Banknot 10 000 000 Marek i Efekt Olivery-Tanziego",
    historicalLead:
      "Do kas wchodzi najwyższy w dziejach Polski banknot obiegowy: 10 000 000 marek polskich (z datą 20 XI 1923 r.) — a mimo to nie starcza nawet na dwa kilogramy masła i pół worka węgla! Skarb Państwa dusi się w pętli (dziś zwanej efektem Olivery-Tanziego): podatki naliczone jesienią w markach w chwili wpłaty do urzędu mają już wartość makulatury. 14 grudnia upada rząd Witosa, a 19 grudnia premierem i ministrem skarbu zostaje Władysław Grabski. Jak ustawiasz swój portfel na przełom 1923 i 1924 roku?",
    archivalImageSrc: ARCHIVAL_ASSETS.banknot10mln.src,
    archivalImageCaption:
      "Banknot 10 000 000 marek polskich PKKP z 20 listopada 1923 r. (proj. Wacław Borowski) — najwyższy nominał obiegowy polskiej hiperinflacji.",
    usdContextMkp: 6_375_000,
    breadContextMkp: 255_000,
    options: [
      {
        id: "hold-cash-new-year",
        label: "Zostawiam świąteczną wypłatę w banknotach 10 000 000 mkp na styczeń",
        shortTag: "Gotówka 10 mln mkp w szufladzie",
        actionSummary:
          "Liczysz, że sama dymisja rządu natychmiast umocni markę, więc trzymasz dziesięciomilionowe banknoty w domowej kasetce przez Nowy Rok.",
        purchasingPowerMultiplier: 0.62,
        purchasingPowerDeltaPct: -38,
        riskNote: "Zanim Grabski dostanie pełnomocnictwa z Sejmu, w pierwszym tygodniu stycznia nastąpi ostatni, dziki atak spekulacyjny!",
        outcomeHeadline: "Styczniowy finał gorączki (dolar po 9,3–10,1 mln mkp) ściął z Twojej gotówki kolejne 38%",
        swiadekCommentary:
          "Wielu warszawiaków uwierzyło w grudniu, że najgorsze minęło w dniu nominacji Grabskiego. Tymczasem prasa PKKP tłoczyła jeszcze biliony marek do końca stycznia — w ciągu pierwszych ośmiu dni 1924 roku chleb skoczył z ćwierć miliona do ponad siedmiuset tysięcy marek!",
        howDoWeKnowFootnote:
          "Skąd to wiemy? W styczniu 1924 r. koszty utrzymania w Warszawie wzrosły jeszcze o 149,8%, cena 1 kg chleba żytniego osiągnęła 716 000 mkp, a 8 I 1924 r. kurs urzędowy dolara dotknął szczytu 10 125 000 mkp (Wiadomości Statystyczne GUS R. II nr 3 s. 2, nr 4 s. 1, nr 6 s. 3).",
      },
      {
        id: "dump-goods-panic",
        label: "Stawiam wszystko na dalszy krach marki i kupuję dolary na kredyt po czarnorynkowym szczycie",
        shortTag: "Gra va banque przeciw marce",
        actionSummary:
          "Na początku stycznia zadłużasz się i skupujesz dolary na czarnej giełdzie powyżej 11–12 mln mkp, licząc że w lutym dolar przebije 30 milionów.",
        purchasingPowerMultiplier: 0.85,
        purchasingPowerDeltaPct: -15,
        riskNote: "Uwaga na kontratak interwencyjny Skarbu Państwa w połowie stycznia 1924 r.!",
        outcomeHeadline: "Grabski rzucił rezerwy dewizowe na giełdę i zbił dolara do 9,32 mln mkp — sparzyłeś się na górce (-15%)",
        swiadekCommentary:
          "Spekulanci z giełdy przy Królewskiej byli pewni, że Warszawa powtórzy los Berlina. Kiedy w styczniu 1924 r. Grabski sypnął na rynek waluty ze skarbca i 1 lutego zamknął kredyt w PKKP, „czarna giełda” pękła z hukiem, a grający na spadek marki liczyli dotkliwe straty!",
        howDoWeKnowFootnote:
          "Skąd to wiemy? 8 stycznia 1924 r. prywatny kurs dolara sięgnął 12 610 000 mkp, po czym interwencja walutowa Ministerstwa Skarbu trwale zbiła kurs do 9 325 000 mkp, zadając dotkliwe straty graczom na zniżkę marki (Wiadomości Statystyczne GUS R. II nr 6, s. 3).",
      },
      {
        id: "gold-franc-bonds-and-staples",
        label: "Dzielę portfel: połowa w zimowy opał, połowa w waloryzowane w złocie bony i kruszec",
        shortTag: "Dywersyfikacja: opał + złoty miernik",
        actionSummary:
          "Zabezpieczasz styczeń realnym zapasem węgla i żywności, a nadwyżkę lokujesz w jednostkach liczonych we frankach złotych, gotowych na konwersję walutową.",
        purchasingPowerMultiplier: 1.09,
        purchasingPowerDeltaPct: 9,
        riskNote: "Rozważna strategia obronna bez hazardu czarnorynkowego.",
        outcomeHeadline: "Przeszedłeś styczniowy szczyt suchą stopą i wszedłeś w wiosnę 1924 r. z ocalonym kapitałem (+9%)",
        swiadekCommentary:
          "Mistrzowska zimna krew! 6 grudnia 1923 roku jeszcze przed odejściem Sejm uchwalił ustawę o liczeniu podatków i papierów skarbowych w stałym franku złotym — dokładnie tej samej jednostce (0,2903 g złota), z której za cztery miesiące Władysław Grabski odleje nowego Złotego.",
        howDoWeKnowFootnote:
          "Skąd to wiemy? Ustawa z 6 grudnia 1923 r. o zastosowaniu stałej jednostki do obliczania danin, niektórych innych dochodów publicznych oraz kredytów (Dz.U. 1923 nr 127 poz. 1044) przerwała efekt Olivery-Tanziego, wprowadzając miernik oparty na franku złotym (9/31 g czystego złota).",
      },
    ],
  },
];

/**
 * 4. GRABSKI_LEVERS_1924 — 3 filary reformy skarbowo-walutowej Władysława Grabskiego (styczeń–kwiecień 1924)
 */
export const GRABSKI_LEVERS_1924: GrabskiLever1924[] = [
  {
    id: "sejm-powers-and-press-stop",
    pillarNumber: 1,
    dateLabel: "11 stycznia & 1 lutego 1924",
    title: "Filar I: Pełnomocnictwa bez Kurateli Ligi Narodów i Stop Prasy PKKP",
    subtitle: "Suwerenna naprawa Skarbu i zamrożenie długu emisyjnego na 291,7 bln mkp",
    legalActCitation: "Dz.U. 1924 nr 4 poz. 28 oraz Dz.U. 1924 nr 12 poz. 104",
    eliPdfUrl: "https://api.sejm.gov.pl/eli/acts/DU/1924/104/text.pdf",
    problemBefore:
      "Parlamentarne debaty nad każdą ustawą trwały miesiącami, podczas gdy prasa drukarska PKKP pokrywała ponad 60% wydatków państwa. Zagraniczni doradcy sugerowali oddanie finansów RP pod kontrolę Komitetu Finansowego Ligi Narodów (jak w Austrii i na Węgrzech), gdzie silne wpływy miał kapitał brytyjski i niemiecki.",
    grabskiAction:
      "Grabski odrzucił zagraniczną kuratelę polityczną, uzyskał od Sejmu 6-miesięczne pełnomocnictwa do wydawania dekretów z mocą ustawy (11 I 1924) i już 1 lutego 1924 r. dekretem Prezydenta RP prawnie zakazał PKKP udzielania dalszych kredytów Skarbowi Państwa.",
    measurableEffect:
      "Dług Skarbu Państwa w PKKP zamarł co do marki na kwocie 291 700 000 000 000 mkp. Od 9 lutego 1924 r. kurs dolara stanął nieruchomo na 9 325 000 mkp, a inflacja w Warszawie spadła ze +149,8% w styczniu do -2,2% (deflacji!) w lutym.",
    socialCostNote:
      "Nagłe odcięcie taniego kredytu emisyjnego wywołało bolesny szok poinflacyjny: wzrost stóp procentowych i falę upadłości spekulacyjnych firm.",
    swiadekCommentary:
      "Jednym podpisem z 1 lutego 1924 roku Grabski zrobił rzecz, w którą nie wierzyła połowa warszawskiej giełdy: wyłączył maszynę drukarską pracującą na deficyt budżetu, zanim jeszcze miał w skarbcu nowego złotego!",
    stabilizationWeightPct: 35,
  },
  {
    id: "property-tax-and-pkp-reform",
    pillarNumber: 2,
    dateLabel: "Styczeń – Kwiecień 1924",
    title: "Filar II: Podatek Majątkowy (1 mld fr. zł), Waloryzacja Danin i Cięcie Deficytu Kolei",
    subtitle: "Przerwanie pętli Olivery-Tanziego i zbilansowanie budżetu własnymi siłami",
    legalActCitation: "Dz.U. 1923 nr 94 poz. 746, nr 127 poz. 1044 oraz Dz.U. 1924 nr 35 poz. 366",
    eliPdfUrl: "https://api.sejm.gov.pl/eli/acts/DU/1924/366/text.pdf",
    problemBefore:
      "Skarb Państwa bankrutował przez opóźnienie poboru podatków w tracącej wartość marce (efekt Olivery-Tanziego), a ponad połowę całego deficytu budżetowego Rzeczypospolitej pochłaniała dopłata do kolei państwowych.",
    grabskiAction:
      "Bezwzględnie wyegzekwował raty nadzwyczajnego podatku majątkowego (uchwalonego na 1 miliard franków złotych od ziemiaństwa, przemysłu i kupiectwa), przeliczył wszystkie podatki na złoto, skomercjalizował koleje państwowe (wyodrębniając ich budżet ze Skarbu) i wprowadził nowe monopole skarbowe (spirytusowy i tytoniowy).",
    measurableEffect:
      "Przychody z samego podatku majątkowego przyniosły w 1924 r. blisko 199 mln złotych w twardej walucie i kruszcu, dając Skarbowi pomost finansowy do zrównoważenia budżetu bez zagranicznej pożyczki.",
    socialCostNote:
      "Wysokie obciążenie podatkowe przemysłu i rolnictwa przy mocnej walucie obniżyło konkurencyjność eksportu i podniosło bezrobocie w drugiej połowie 1924 r.",
    swiadekCommentary:
      "Zatrzymać prasę drukarską potrafi każdy dekret na tydzień — ale utrzymać ją w bezruchu można tylko wtedy, gdy kasa państwa naprawdę się spina. Grabski zmusił najzamożniejsze warstwy II RP, by zapłaciły rachunek za ocalenie własnego państwa.",
    stabilizationWeightPct: 30,
  },
  {
    id: "bank-polski-and-zloty-parity",
    pillarNumber: 3,
    dateLabel: "20 stycznia – 28 kwietnia 1924",
    title: "Filar III: Obywatelski Bank Polski SA (100 mln zł) i Denominacja 1 800 000 : 1",
    subtitle: "Prywatny bank emisyjny niezależny od rządu i Złoty równy frankowi szwajcarskiemu",
    legalActCitation: "Dz.U. 1924 nr 7 poz. 65, nr 8 poz. 75 oraz nr 34 poz. 351",
    eliPdfUrl: "https://api.sejm.gov.pl/eli/acts/DU/1924/351/text.pdf",
    problemBefore:
      "Polska Krajowa Kasa Pożyczkowa była instytucją państwową całkowicie podległą rządowi — obywatele pamiętali, że każdy gabinet w potrzebie politycznej sięgał po jej prasę drukarską.",
    grabskiAction:
      "Powołał Bank Polski jako prywatną spółkę akcyjną o kapitale 100 000 000 zł (1 000 000 akcji po 100 zł) opłaconym w złocie, dolarach i walutach obcych w drodze ogólnonarodowej subskrypcji obywatelskiej! 28 kwietnia 1924 r. Bank Polski otworzył podwoje i rozpoczął wymianę po kursie 1 złoty = 1 800 000 marek polskich.",
    measurableEffect:
      "Nowy Złoty otrzymał parytet 9/31 g (0,2903 g) czystego złota (identyczny z frankiem szwajcarskim Unii Łacińskiej, 1 USD = 5,18 zł) oraz ponad 30-procentowe pokrycie kruszcowo-dewizowe. Marka polska przestała być prawnym środkiem płatniczym z dniem 1 lipca 1924 r.",
    socialCostNote:
      "Sztywny, ambitny parytet złoty (5,18 zł za 1 USD) okaże się bardzo trudny do obrony podczas nieurodzaju i wojny celnej z Niemcami w drugiej połowie 1925 r., zanim ustabilizuje się po 1926/1927 r.",
    swiadekCommentary:
      "Widziałem kolejki przed okienkami subskrypcyjnymi wiosną 1924 roku: urzędnicy oddawali obrączki, rzemieślnicy wyciągali ze skrytek carskie ruble w złocie i amerykańskie dolary, kupując akcje własnego Banku Polskiego. Naród sam sobie ufundował bank centralny!",
    stabilizationWeightPct: 35,
  },
];

/**
 * 5A. PRIMARY_SOURCES — 6 klikalnych kart źródeł pierwotnych (Sejm ELI API, CBS GUS, Polona / Wikimedia)
 */
export const PRIMARY_SOURCES: PrimarySourceCard[] = [
  {
    id: "du-1924-28-pelnomocnictwa",
    category: "dziennik-ustaw",
    badgeLabel: "Dz.U. 1924 nr 4 poz. 28 · Oryginalny PDF",
    title: "Ustawa z dnia 11 stycznia 1924 r. o naprawie Skarbu Państwa i reformie walutowej",
    yearLabel: "11 stycznia 1924",
    institution: "Internetowy System Aktów Prawnych Sejmu RP (ELI API)",
    keyExcerptOrMetric:
      "Sześciomiesięczne pełnomocnictwa ustawodawcze dla rządu Władysława Grabskiego obejmujące waloryzację danin, zaciąganie pożyczek, reorganizację kolei, utworzenie banku emisyjnego i wprowadzenie nowej waluty.",
    url: "https://api.sejm.gov.pl/eli/acts/DU/1924/28/text.pdf",
  },
  {
    id: "du-1924-104-stop-prasy",
    category: "dziennik-ustaw",
    badgeLabel: "Dz.U. 1924 nr 12 poz. 104 · Oryginalny PDF",
    title:
      "Rozporządzenie Prezydenta RP z dnia 1 lutego 1924 r. o zamknięciu kredytu dla Skarbu Państwa w PKKP",
    yearLabel: "1 lutego 1924",
    institution: "Internetowy System Aktów Prawnych Sejmu RP (ELI API)",
    keyExcerptOrMetric:
      "Prawne odcięcie rządu od prasy drukarskiej Polskiej Krajowej Kasy Pożyczkowej — zamrożenie długu skarbowego na poziomie 291 700 000 000 000 mkp i natychmiastowe wyhamowanie hiperinflacji.",
    url: "https://api.sejm.gov.pl/eli/acts/DU/1924/104/text.pdf",
  },
  {
    id: "du-1924-351-ustroj-pieniezny",
    category: "dziennik-ustaw",
    badgeLabel: "Dz.U. 1924 nr 34 poz. 351 (+ poz. 65 i 75)",
    title:
      "Rozporządzenie Prezydenta RP z dnia 14 kwietnia 1924 r. o zmianie ustroju pieniężnego",
    yearLabel: "14 / 28 kwietnia 1924",
    institution: "Internetowy System Aktów Prawnych Sejmu RP (ELI API)",
    keyExcerptOrMetric:
      "Wprowadzenie złotego z dniem 28 IV 1924 r. w relacji 1 złoty = 1 800 000 marek polskich = 9/31 g (0,2903 g) czystego złota oraz likwidacja obiegu marki z końcem czerwca 1924 r.",
    url: "https://api.sejm.gov.pl/eli/acts/DU/1924/351/text.pdf",
    secondaryUrl: "https://api.sejm.gov.pl/eli/acts/DU/1924/65/text.pdf",
  },
  {
    id: "du-1924-441-lex-zoll",
    category: "dziennik-ustaw",
    badgeLabel: "Dz.U. 1924 nr 42 poz. 441 · Lex Zoll",
    title:
      "Rozporządzenie Prezydenta RP z dnia 14 maja 1924 r. o przerachowaniu zobowiązań prywatno-prawnych",
    yearLabel: "14 maja 1924",
    institution: "Internetowy System Aktów Prawnych Sejmu RP (ELI API)",
    keyExcerptOrMetric:
      "Słynne „Lex Zoll” opracowane pod kierunkiem prof. Fryderyka Zolla: tabele waloryzacji hipotek, weksli, pożyczek, polis i wkładów oszczędnościowych zdewaluowanych przez hiperinflację.",
    url: "https://api.sejm.gov.pl/eli/acts/DU/1924/441/text.pdf",
  },
  {
    id: "gus-wiadomosci-statystyczne-1923-1924",
    category: "statystyka-gus",
    badgeLabel: "GUS Warszawa 1923–1925 · Skany tabel",
    title:
      "Wiadomości Statystyczne Głównego Urzędu Statystycznego (R. I–II) oraz Statystyka Pracy (1923)",
    yearLabel: "1923–1924",
    institution: "Centralna Biblioteka Statystyczna GUS w Warszawie",
    keyExcerptOrMetric:
      "Dwutygodniowe notowania cen detalicznych chleba, masła, węgla i obuwia w Warszawie, wskaźniki Komisji Kosztów Utrzymania, kursy giełdowe dolara oraz stawki płac metalowców, kolejarzy i urzędników.",
    url: "https://statlibr.stat.gov.pl/F?func=find-b&find_code=SYS&request=000024604",
    secondaryUrl: "https://statlibr.stat.gov.pl/F?func=find-b&find_code=SYS&request=000025313",
  },
  {
    id: "polona-commons-numizmatyka-1923",
    category: "zbiory-archiwalne",
    badgeLabel: "Domena Publiczna · Polona & Wikimedia",
    title:
      "Kolekcja znaków pieniężnych PKKP 1923 i Banku Polskiego 1924 oraz pisma Władysława Grabskiego",
    yearLabel: "1923–1925",
    institution: "Biblioteka Narodowa (Polona) & Wikimedia Commons",
    keyExcerptOrMetric:
      "Skany oryginalnych banknotów 500 000, 5 000 000 i 10 000 000 mkp, biletu 1 złoty (1919/1924), srebrnej „Żniwiarki” 2 zł 1924 oraz wspomnień W. Grabskiego „Dwa lata pracy u podstaw państwowości naszej”.",
    url: "https://commons.wikimedia.org/wiki/Category:Banknotes_of_Poland,_1923",
    secondaryUrl: "https://polona.pl",
  },
];

/**
 * 5B. HISTORICAL_MYTHS — 4 karty „Fakt kontra Mit” obalające najczęstsze przekłamania o 1923–1924 r.
 */
export const HISTORICAL_MYTHS: HistoricalMythCard[] = [
  {
    id: "myth-german-billions-wheelbarrows",
    mythHeadline:
      "MIT: „W Polsce w 1923 roku za bochenek chleba płacono miliardami i bilionami marek wożonymi na taczkach”",
    factHeadline:
      "FAKT: To obrazy z Republiki Weimarskiej (Papiermark) — w Warszawie 1 USD kosztował w szczycie ok. 9,3–10,1 mln mkp!",
    detailedExplanation:
      "W Niemczech jesienią 1923 r. 1 dolar osiągnął 4 200 000 000 000 (4,2 biliona!) marek niemieckich, a w obiegu krążyły banknoty stobilionowe. W Polsce skala była o pięć rzędów wielkości niższa: 31 grudnia 1923 r. 1 USD kosztował na Giełdzie Warszawskiej 6 375 000 mkp, a w dniu największej paniki 8 stycznia 1924 r. kurs urzędowy dotknął 10 125 000 mkp (12 610 000 mkp prywatnie). Najwyższym banknotem w obiegu PKKP było 10 000 000 marek polskich z 20 XI 1923 r. (wydrukowany w rezerwie nominał 50 mln mkp nigdy nie wszedł do obiegu), a 1 kg chleba żytniego kosztował w styczniu 1924 r. 716 000 mkp.",
    verifiedMetricBadge: "Szczyt urzędowy: 1 USD = 10 125 000 mkp (nigdy miliardy!)",
    sourceCitation: "Wiadomości Statystyczne GUS R. II nr 3 (s. 2) i nr 6 (s. 3), 1924 r.",
  },
  {
    id: "myth-foreign-loan-1924",
    mythHeadline:
      "MIT: „Reforma Władysława Grabskiego z kwietnia 1924 roku udała się dzięki wielkiej pożyczce z Ligi Narodów i USA”",
    factHeadline:
      "FAKT: Grabski odrzucił kuratelę Ligi Narodów — Polacy sfinansowali reformę 1924 roku z własnych kieszeni!",
    detailedExplanation:
      "Komitet Finansowy Ligi Narodów uzależniał pomoc kredytową od zagranicznej kontroli nad polskim budżetem i koleją, co przy silnych wpływach Londynu i Berlina groziło naciskami politycznymi w sprawie Gdańska i Górnego Śląska. Grabski postawił na suwerenny wysiłek wewnętrzny: podatek majątkowy oraz obywatelską subskrypcję 100 mln zł kapitału Banku Polskiego SA (zagraniczne pożyczki drobne — włoska tytoniowa — miały znaczenie pomocnicze, a wielka pożyczka stabilizacyjna z misją Charlesa Deweya nastąpiła dopiero w 1927 r., już po przewrocie majowym).",
    verifiedMetricBadge: "100 000 000 zł kapitału Banku Polskiego z subskrypcji krajowej",
    sourceCitation: "W. Grabski, Dwa lata pracy u podstaw państwowości naszej (1924–1925); Dz.U. 1924 nr 8 poz. 75.",
  },
  {
    id: "myth-equal-impoverishment",
    mythHeadline:
      "MIT: „Hiperinflacja zubażała wszystkich mieszkańców Polski dokładnie tak samo”",
    factHeadline:
      "FAKT: Hiperinflacja wywłaszczyła oszczędzających i inteligencję, a oddłużyła kredytobiorców i zamroziła czynsze do 1,4%!",
    detailedExplanation:
      "Inflacja działała jak gigantyczna, niewidzialna prasa redystrybucji majątku. Ciupacze trzymający oszczędności życia na książeczkach PKO lub w obligacjach państwowych stracili niemal 100% kapitału, a nauczyciele i urzędnicy z wypłatą raz w miesiącu ubożeli z tygodnia na tydzień. Tymczasem dłużnicy hipoteczni i wekslowi spłacali przedwojenne kamienice ułamkiem realnej wartości (aż częściowo naprawiło to Lex Zoll z 14 V 1924 r.), a lokatorzy warszawskich mieszkań płacili w XI 1923 r. ustawowo zamrożone komorne równe zaledwie 2–3 godzinom pracy miesięcznie!",
    verifiedMetricBadge: "Komorne w XI 1923 r. = 1,4% stawki złotej z 1914 r.",
    sourceCitation: "Wiadomości Statystyczne GUS R. II nr 17 (1924), s. 1; Dz.U. 1924 nr 39 poz. 406 i nr 42 poz. 441.",
  },
  {
    id: "myth-state-owned-bank-polski",
    mythHeadline:
      "MIT: „Bank Polski otwarty 28 kwietnia 1924 roku był państwowym urzędem podległym Ministrowi Skarbu”",
    factHeadline:
      "FAKT: Bank Polski SA był prywatną spółką akcyjną 1 000 000 akcji, prawnie odgrodzoną od deficytu rządu!",
    detailedExplanation:
      "Właśnie dlatego, że państwowa Polska Krajowa Kasa Pożyczkowa (PKKP) była bezbronna wobec żądań kolejnych ministrów o dodruk marek na pokrycie dziury budżetowej, statut z 20 stycznia 1924 r. (Dz.U. nr 8 poz. 75) nadał Bankowi Polskiemu formę prywatnej spółki akcyjnej. Skarb Państwa objął na starcie jedynie symboliczną pulę akcji, a zdecydowaną większość wykupili obywatele, urzędnicy, wojskowi, przemysłowcy i banki prywatne — co dało nowemu Złotemu wiarygodność instytucjonalną.",
    verifiedMetricBadge: "1 000 000 akcji imiennych i na okaziciela po 100 zł w złocie/dewizach",
    sourceCitation: "Rozporządzenie Prezydenta RP z 20 I 1924 r. — Statut Banku Polskiego (Dz.U. 1924 nr 8 poz. 75).",
  },
];

export const PRIMARY_SOURCES_AND_MYTHS = {
  sources: PRIMARY_SOURCES,
  myths: HISTORICAL_MYTHS,
};

/**
 * Archetypy końcowe na Świadectwo Skarbowe (CertificateGenerator) zależnie od ocalonej siły nabywczej (%)
 */
export const SURVIVAL_ARCHETYPES: SurvivalArchetype[] = [
  {
    id: "zelazny-subskrybent",
    minSavedPct: 95,
    title: "Żelazny Subskrybent Banku Polskiego",
    subtitle: "Kapitał ocalony w węglu, życie i złocie — bez hazardu na górce spekulacyjnej",
    swiadekVerdict:
      "Przejście przez warszawską jesień 1923 roku z chłodnym okiem starego kupca i obywatelskim instynktem. Twój portfel dotrwał do 28 kwietnia 1924 roku w pełnej sile parytetu złota.",
  },
  {
    id: "przezorny-warszawiak",
    minSavedPct: 72,
    title: "Przezorny Gospodarz z Woli i Śródmieścia",
    subtitle: "Spiżarnia i większość pensji obronione przed pożarem papierowej marki",
    swiadekVerdict:
      "Choć listopadowe strajki i styczniowy szczyt uszczknęły część Twojej wypłaty, udało się uniknąć nominalnej iluzji i powitać nowego Złotego z bezpiecznym zapasem.",
  },
  {
    id: "rozbitek-goraczki",
    minSavedPct: 42,
    title: "Poturbowany Świadek Jesiennej Gorączki",
    subtitle: "Połowę dorobku pochłonęły opóźnione indeksacje i wahania giełdy",
    swiadekVerdict:
      "To los, którego doświadczyła większość warszawskich rodzin jesienią 1923 roku: nim dobiegło się z wypłatą na targ, ołówek kopiowy przekreślał wczorajsze ceny.",
  },
  {
    id: "ofiara-iluzji-markowej",
    minSavedPct: 0,
    title: "Ofiara Iluzji „Marka Równa Marce”",
    subtitle: "Zaufanie do papierowych milionów i książeczki PKO w środku hiperinflacji 35 715%",
    swiadekVerdict:
      "Uczciwość bez znajomości praw pieniądza kosztowała w 1923 roku utratę dorobku pokoleń. Dopiero ustawa waloryzacyjna Lex Zoll z maja 1924 r. zwróci drobny ułamek strat.",
  },
];

export function resolveSurvivalArchetype(savedPct: number): SurvivalArchetype {
  for (const arch of SURVIVAL_ARCHETYPES) {
    if (savedPct >= arch.minSavedPct) {
      return arch;
    }
  }
  return SURVIVAL_ARCHETYPES[SURVIVAL_ARCHETYPES.length - 1];
}
