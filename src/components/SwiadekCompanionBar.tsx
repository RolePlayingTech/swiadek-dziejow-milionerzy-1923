"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Pause, ShieldCheck, Volume2 } from "lucide-react";
import { soundEngine } from "@/engine/soundEngine";

export type EpistemicBadgeType = "fakt" | "rekonstrukcja" | "zrodlo";

interface SwiadekCompanionBarProps {
  quote: string;
  contextLabel: string;
  epistemicType?: EpistemicBadgeType;
  sourceCitation?: string;
  audioSrc?: string;
  onOpenSources?: () => void;
  /** Compact mobile mode (e.g., Stage 02 You-Draw) so the chart stays above the 844px fold */
  compactOnMobile?: boolean;
}

const BADGE_MAP: Record<
  EpistemicBadgeType,
  { label: string; colorClass: string }
> = {
  fakt: {
    label: "Udokumentowany fakt źródłowy",
    colorClass: "border-[#4ecdc4]/40 bg-[#4ecdc4]/10 text-[#7ee8e0]",
  },
  rekonstrukcja: {
    label: "Narracja Świadka na danych GUS 1923–1924",
    colorClass: "border-[#d4a054]/40 bg-[#d4a054]/10 text-[#f0c878]",
  },
  zrodlo: {
    label: "Cytat i metryka archiwalna",
    colorClass: "border-amber-300/40 bg-amber-400/10 text-amber-200",
  },
};

export default function SwiadekCompanionBar({
  quote,
  contextLabel,
  epistemicType = "rekonstrukcja",
  sourceCitation,
  audioSrc,
  onOpenSources,
  compactOnMobile = false,
}: SwiadekCompanionBarProps) {
  const badge = BADGE_MAP[epistemicType];
  const [playingSrc, setPlayingSrc] = useState<string | null>(() =>
    soundEngine.getPlayingVoiceSrc()
  );
  const [mobileExpanded, setMobileExpanded] = useState(false);

  useEffect(() => {
    return soundEngine.subscribeVoice((src) => {
      setPlayingSrc(src);
    });
  }, []);

  const isPlayingThis = Boolean(audioSrc && playingSrc === audioSrc);

  return (
    <div
      className={`archival-frame relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#15110d] via-[#120e0b] to-[#17120e] ${
        compactOnMobile ? "p-2.5 sm:p-5" : "p-3.5 sm:p-5"
      }`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
        {/* Top mobile header row with portrait + audio/expand controls when compactOnMobile */}
        <div className="flex items-center justify-between gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="relative flex-shrink-0">
              <div
                className={`${
                  compactOnMobile ? "h-11 w-11 sm:h-20 sm:w-20" : "h-14 w-14 sm:h-20 sm:w-20"
                } overflow-hidden rounded-xl border transition-shadow ${
                  isPlayingThis
                    ? "border-[#f0c878] shadow-[0_0_30px_rgba(240,200,120,0.45)]"
                    : "border-[#d4a054]/50 shadow-[0_0_25px_rgba(212,160,84,0.2)]"
                }`}
              >
                <img
                  src="/milionerzy-1923/swiadek.webp"
                  alt="Świadek Dziejów — naoczny obserwator"
                  width={160}
                  height={160}
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_26%] scale-[1.52] brightness-95 contrast-105"
                />
              </div>
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded border border-[#f0c878]/60 bg-[#0d0a08] font-serif text-[9px] font-bold text-[#f0c878]"
                title="Świadek Dziejów"
              >
                SD
              </span>
            </div>

            <div className="sm:hidden min-w-0 flex-1 overflow-hidden">
              <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#d4a054] font-semibold truncate">
                Świadek Dziejów · {contextLabel}
              </p>
              <span
                className={`mt-0.5 inline-flex max-w-full overflow-hidden items-center gap-1 rounded-md border px-2 py-0.5 text-[9.5px] font-mono ${badge.colorClass}`}
              >
                <ShieldCheck className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
                <span className="truncate">{badge.label}</span>
              </span>
            </div>
          </div>

          {compactOnMobile && (
            <button
              type="button"
              onClick={() => setMobileExpanded((v) => !v)}
              aria-expanded={mobileExpanded}
              className="sm:hidden inline-flex items-center gap-1 min-h-[44px] px-3 rounded-xl border border-white/15 bg-white/5 text-[11px] font-mono text-[#f0c878] cursor-pointer flex-shrink-0"
            >
              <span>{mobileExpanded ? "Zwiń" : "Cytat"}</span>
              {mobileExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Quote & Epistemic Verification */}
        <div
          className={`flex-1 min-w-0 w-full ${
            compactOnMobile && !mobileExpanded ? "hidden sm:block" : "block"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="hidden sm:flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#d4a054] font-semibold">
                Świadek Dziejów · {contextLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md sm:rounded-full border px-2.5 py-0.5 text-[10px] font-mono ${badge.colorClass}`}
              >
                <ShieldCheck className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
                <span>{badge.label}</span>
              </span>
            </div>

            {audioSrc && (
              <button
                type="button"
                onClick={() => soundEngine.toggleVoiceover(audioSrc)}
                className={`inline-flex items-center gap-1.5 min-h-[44px] rounded-full border px-4 py-2 text-xs font-mono transition cursor-pointer ${
                  isPlayingThis
                    ? "border-[#f0c878] bg-[#d4a054]/25 text-[#f0c878] font-bold shadow-[0_0_16px_rgba(212,160,84,0.3)]"
                    : "border-[#d4a054]/45 bg-white/5 text-[#f0c878] hover:border-[#f0c878] hover:bg-[#d4a054]/15"
                }`}
              >
                {isPlayingThis ? (
                  <>
                    <Pause className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                    <span>Zatrzymaj głos</span>
                    <span className="sr-only"> Świadka Dziejów</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                    <span>Posłuchaj Świadka</span>
                    <span className="sr-only"> Dziejów</span>
                  </>
                )}
              </button>
            )}
          </div>

          <p
            className="text-sm sm:text-base text-[#f3ede2] leading-relaxed italic"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            „{quote}”
          </p>

          {(sourceCitation || onOpenSources) && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#c2b7a6]">
              {sourceCitation && (
                <span className="font-mono text-[10.5px] text-[#b5aa99] leading-snug">
                  Przypis: {sourceCitation}
                </span>
              )}
              {onOpenSources && (
                <button
                  type="button"
                  onClick={onOpenSources}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-xs font-mono text-[#f0c878] hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                  <span>Otwórz archiwum i „Skąd to wiemy?”</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
