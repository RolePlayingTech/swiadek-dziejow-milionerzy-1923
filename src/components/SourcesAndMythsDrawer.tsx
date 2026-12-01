"use client";

import React, { useEffect, useState } from "react";
import {
  ARCHIVAL_ASSETS,
  HISTORICAL_MYTHS,
  PRIMARY_SOURCES,
} from "@/data/warsaw1923Data";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Scale,
  ShieldCheck,
  X,
} from "lucide-react";

interface SourcesAndMythsDrawerProps {
  open: boolean;
  onClose: () => void;
  initialTab?: "mity" | "dokumenty" | "licencje";
}

export function SourcesAndMythsContent({
  initialTab = "mity",
}: {
  initialTab?: "mity" | "dokumenty" | "licencje";
}) {
  const [tab, setTab] = useState<"mity" | "dokumenty" | "licencje">(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const archivalList = Object.values(ARCHIVAL_ASSETS);

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        <button
          type="button"
          onClick={() => setTab("mity")}
          className={`inline-flex items-center gap-2 min-h-[44px] rounded-xl px-4 py-2 text-xs font-mono transition cursor-pointer ${
            tab === "mity"
              ? "bg-[#d4a054] text-[#090706] font-bold"
              : "border border-white/10 bg-white/5 text-[#d6cec2] hover:border-[#d4a054]/50"
          }`}
        >
          <Scale className="w-3.5 h-3.5 flex-shrink-0" />
          <span>Fakt kontra Mit ({HISTORICAL_MYTHS.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("dokumenty")}
          className={`inline-flex items-center gap-2 min-h-[44px] rounded-xl px-4 py-2 text-xs font-mono transition cursor-pointer ${
            tab === "dokumenty"
              ? "bg-[#d4a054] text-[#090706] font-bold"
              : "border border-white/10 bg-white/5 text-[#d6cec2] hover:border-[#d4a054]/50"
          }`}
        >
          <FileText className="w-3.5 h-3.5 flex-shrink-0" />
          <span>Dokumenty Pierwotne GUS & Dz.U. ({PRIMARY_SOURCES.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("licencje")}
          className={`inline-flex items-center gap-2 min-h-[44px] rounded-xl px-4 py-2 text-xs font-mono transition cursor-pointer ${
            tab === "licencje"
              ? "bg-[#d4a054] text-[#090706] font-bold"
              : "border border-white/10 bg-white/5 text-[#d6cec2] hover:border-[#d4a054]/50"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
          <span>Metodologia i Licencje ({archivalList.length} skanów)</span>
        </button>
      </div>

      {/* Tab 1: Fact vs Myth */}
      {tab === "mity" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HISTORICAL_MYTHS.map((m) => (
            <article
              key={m.id}
              className="rounded-xl border border-white/10 bg-[#0b0907] p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-3">
                <div className="rounded-lg border border-red-500/25 bg-red-950/20 p-3">
                  <p className="flex items-start gap-2 text-xs font-semibold text-red-300">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-400" />
                    <span>{m.mythHeadline}</span>
                  </p>
                </div>

                <div className="rounded-lg border border-[#4ecdc4]/30 bg-[#4ecdc4]/10 p-3">
                  <p className="flex items-start gap-2 text-xs sm:text-sm font-bold text-[#7ee8e0]">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#4ecdc4]" />
                    <span>{m.factHeadline}</span>
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-[#d6cec2] leading-relaxed">
                  {m.detailedExplanation}
                </p>
              </div>

              <div className="border-t border-white/10 pt-3 space-y-1">
                <p className="text-[11px] font-mono font-semibold text-[#f0c878]">
                  ✓ {m.verifiedMetricBadge}
                </p>
                <p className="text-[10.5px] font-mono text-[#b5aa99]">
                  Źródło: {m.sourceCitation}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Tab 2: Primary Sources */}
      {tab === "dokumenty" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRIMARY_SOURCES.map((src) => (
            <article
              key={src.id}
              className="rounded-xl border border-[#d4a054]/25 bg-[#0b0907] p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="rounded-md sm:rounded-full border border-[#d4a054]/40 bg-[#d4a054]/10 px-2.5 py-0.5 text-[10px] font-mono text-[#f0c878]">
                    {src.badgeLabel}
                  </span>
                  <span className="text-[11px] font-mono text-[#b5aa99]">{src.yearLabel}</span>
                </div>
                <h4
                  className="text-base sm:text-lg font-bold text-[#f3ede2]"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {src.title}
                </h4>
                <p className="text-xs text-[#d4a054] mt-1">{src.institution}</p>
                <p className="text-xs sm:text-sm text-[#c2b7a6] mt-2.5 leading-relaxed">
                  {src.keyExcerptOrMetric}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-xs font-mono font-semibold text-[#4ecdc4] hover:text-[#7ee8e0] underline underline-offset-4"
                >
                  <span>Otwórz dokument źródłowy</span>
                  <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                </a>
                {src.secondaryUrl && (
                  <a
                    href={src.secondaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-[44px] px-2 text-xs font-mono text-[#c2b7a6] hover:text-white underline underline-offset-4"
                  >
                    <span>Akt powiązany</span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Tab 3: Methodology & Archival Licensing */}
      {tab === "licencje" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#d4a054]/30 bg-[#0b0907] p-5 space-y-3 text-xs sm:text-sm text-[#d6cec2] leading-relaxed">
            <h4
              className="text-lg font-bold text-[#f0c878]"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Uczciwość historyczna: jak odróżniamy fakt od symulacji i rekonstrukcji?
            </h4>
            <ul className="list-disc pl-5 space-y-1.5 text-[#c2b7a6]">
              <li>
                <strong className="text-[#7ee8e0]">Udokumentowane fakty i liczby źródłowe:</strong>{" "}
                wszystkie notowania giełdowe dolara (szczyt urzędowy 10 125 000 mkp z 8 I 1924 r.,
                stabilizacja 9 325 000 mkp), ceny detaliczne w Warszawie (1 kg chleba: 3 128 mkp w V
                1923 r. → 716 000 mkp w I 1924 r. → 0,32 zł w V 1924 r.), wskaźnik 35 715% wzrostu
                kosztów utrzymania w 1923 r. oraz stawki płac pochodzą bezpośrednio z{" "}
                <em>Wiadomości Statystycznych GUS (1923–1924)</em>, <em>Statystyki Pracy (1923)</em>{" "}
                oraz aktów <em>Dziennika Ustaw RP (1923–1924)</em>.
              </li>
              <li>
                <strong className="text-[#f0c878]">Model symulacyjny decyzji ulicznych:</strong>{" "}
                cztery tożsamości mieszkańców Warszawy i procentowe zmiany realnej siły nabywczej w
                dylematach jesieni 1923 r. są modelem edukacyjnym zbudowanym na rzeczywistych
                relacjach cen i płac GUS, a nie biografią pojedynczej osoby o imieniu i nazwisku.
              </li>
              <li>
                <strong className="text-[#f3ede2]">Warstwa wizualna i głosowa:</strong> oryginalne
                banknoty PKKP/Banku Polskiego, srebrna moneta 2 zł z rocznikiem 1924 (wprowadzona do
                obiegu na początku 1925 r.) oraz fotografie Warszawy Zdzisława Marcinkowskiego i
                portret Władysława Grabskiego są autentycznymi obiektami z epoki (Domena Publiczna /
                CC BY-SA 4.0; miniatury kadrowane do podglądu). Z kolei sceny narracyjne z postacią{" "}
                <strong>Świadka Dziejów</strong> oraz jego pierwszoosobowe komentarze głosowe stanowią
                współczesną rekonstrukcję artystyczną wyraźnie oznaczoną w interfejsie.
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {archivalList.map((asset) => (
              <div
                key={asset.id}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#0b0907] p-3.5"
              >
                <img
                  src={asset.src}
                  alt={asset.title}
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-20 rounded border border-white/15 object-cover flex-shrink-0 bg-black"
                />
                <div className="min-w-0 text-xs space-y-1">
                  <p className="font-semibold text-[#f3ede2] leading-snug">{asset.title}</p>
                  <p className="text-[11px] text-[#c2b7a6]">{asset.authorOrInstitution}</p>
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono pt-0.5">
                    {asset.licenseUrl ? (
                      <a
                        href={asset.licenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-1.5 text-[#4ecdc4] hover:underline inline-flex items-center gap-1"
                      >
                        <span>{asset.license}</span>
                        <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
                      </a>
                    ) : (
                      <span className="text-[#4ecdc4]">{asset.license}</span>
                    )}
                    <a
                      href={asset.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-1.5 text-[#f0c878] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Źródło skanu</span>
                      <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SourcesAndMythsDrawer({
  open,
  onClose,
  initialTab = "mity",
}: SourcesAndMythsDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Archiwum źródłowe i weryfikacja faktów historycznych"
      onClick={onClose}
    >
      <div
        className="archival-frame relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-[#120e0b]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/10 bg-[#120e0b]/95 backdrop-blur-md px-5 sm:px-8 py-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#d4a054]">
              <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Warsztat Historyczny Świadka Dziejów</span>
            </span>
            <h3
              className="text-xl sm:text-2xl md:text-3xl font-bold text-[#f3ede2] mt-1"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Skąd to wiemy? Źródła pierwotne, ustawy z 1924 r. i „Fakt kontra Mit”
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-white/15 bg-white/5 p-2 text-[#c2b7a6] hover:text-white cursor-pointer flex-shrink-0"
            aria-label="Zamknij okno źródeł"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-8 pt-5">
          <SourcesAndMythsContent initialTab={initialTab} />
        </div>
      </div>
    </div>
  );
}
