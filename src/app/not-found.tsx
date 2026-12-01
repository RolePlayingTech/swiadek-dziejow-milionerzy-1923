import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "404 — Nie znaleziono strony | Milionerzy bez Chleba · Świadek Dziejów",
  description:
    "Szukana strona w symulatorze Milionerzy bez Chleba 1923–1924 nie istnieje. Wróć do doświadczenia historycznego lub przejdź do portalu Świadek Dziejów.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

const SITE_ORIGIN = "https://swiadek-dziejow.pl";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#08070a] text-[#f3ede2] flex flex-col justify-between px-4 py-8 sm:px-8">
      <header className="max-w-3xl w-full mx-auto flex items-center justify-between border-b border-[#d4a054]/25 pb-4">
        <a
          href={`${SITE_ORIGIN}/`}
          className="inline-flex items-center gap-2.5 min-h-[44px] px-2 rounded-lg text-[#f3ede2] hover:text-[#f0c878] transition-colors"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#d4a054]/20 border border-[#d4a054]/55 font-serif font-bold text-xs tracking-wider text-[#f0c878]"
          >
            SD
          </span>
          <span className="font-serif font-bold text-sm tracking-wide">
            Świadek Dziejów
          </span>
        </a>
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#c2b7a6]">
          Kod błędu · 404
        </span>
      </header>

      <section
        aria-labelledby="nf-heading"
        className="max-w-3xl w-full mx-auto my-10 rounded-2xl border border-[#d4a054]/30 bg-[#120e0b]/95 p-6 sm:p-10 shadow-2xl"
      >
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#f0c878] mb-2">
          Zaginiona karta księgi skarbowej (1923–1924)
        </p>
        <h1
          id="nf-heading"
          className="font-serif text-2xl sm:text-4xl font-bold text-[#f3ede2] leading-tight mb-4"
        >
          404 — Ten adres wyparował szybciej niż marka polska jesienią 1923 roku
        </h1>
        <p className="text-sm sm:text-base text-[#c2b7a6] leading-relaxed mb-8">
          Podany adres URL w aplikacji{" "}
          <strong className="text-[#f3ede2]">Milionerzy bez Chleba 1923–1924</strong>{" "}
          nie istnieje lub został przeniesiony. Wybierz jeden z poniższych szlaków,
          aby wrócić do symulatora reformy Władysława Grabskiego albo przejść do
          pozostałych modułów portalu Świadek Dziejów.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/"
            className="flex items-center justify-between min-h-[48px] px-4 py-3 rounded-xl bg-gradient-to-r from-[#f0c878] via-[#d4a054] to-[#b58136] text-[#090706] font-bold text-sm hover:brightness-105 transition"
          >
            <span>Uruchom Milionerzy bez Chleba 1923</span>
            <span aria-hidden="true">→</span>
          </Link>

          <a
            href={`${SITE_ORIGIN}/`}
            className="flex items-center justify-between min-h-[48px] px-4 py-3 rounded-xl border border-[#d4a054]/40 bg-[#181310] text-[#f3ede2] hover:border-[#f0c878] text-sm font-semibold transition"
          >
            <span>Portal główny Świadek Dziejów</span>
            <span aria-hidden="true">↗</span>
          </a>

          <a
            href={`${SITE_ORIGIN}/historia-polski/niepodleglosc/`}
            className="flex items-center justify-between min-h-[48px] px-4 py-3 rounded-xl border border-[#d4a054]/25 bg-[#15110e] text-[#e6dccb] hover:border-[#d4a054]/60 text-sm transition"
          >
            <span>Historia Polski: II Rzeczpospolita</span>
            <span aria-hidden="true">↗</span>
          </a>

          <a
            href={`${SITE_ORIGIN}/artykuly-historyczne/11-listopada-1918-dlaczego-niepodleglosc-nie-narodzila-sie-w-jeden-dzien`}
            className="flex items-center justify-between min-h-[48px] px-4 py-3 rounded-xl border border-[#d4a054]/25 bg-[#15110e] text-[#e6dccb] hover:border-[#d4a054]/60 text-sm transition"
          >
            <span>Esej: Odbudowa państwa i skarbu 1918</span>
            <span aria-hidden="true">↗</span>
          </a>

          <a
            href={`${SITE_ORIGIN}/wielki-trebusz`}
            className="flex items-center justify-between min-h-[48px] px-4 py-3 rounded-xl border border-[#d4a054]/25 bg-[#15110e] text-[#e6dccb] hover:border-[#d4a054]/60 text-sm transition"
          >
            <span>Gra 3D: Wielki Trebusz</span>
            <span aria-hidden="true">↗</span>
          </a>

          <a
            href="https://www.youtube.com/watch?v=1q1moyxiDPg"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between min-h-[48px] px-4 py-3 rounded-xl border border-[#d4a054]/25 bg-[#15110e] text-[#e6dccb] hover:border-[#d4a054]/60 text-sm transition"
          >
            <span>Film: Polska lat 90. i denominacja (YT)</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <footer className="max-w-3xl w-full mx-auto text-center font-mono text-xs text-[#9e9383] border-t border-[#d4a054]/15 pt-4">
        Świadek Dziejów · Historia oparta na źródłach pierwotnych GUS i Dziennika Ustaw RP
      </footer>
    </main>
  );
}
