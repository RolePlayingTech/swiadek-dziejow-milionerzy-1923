"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Pause, ShieldCheck, Volume2 } from "lucide-react";
import { soundEngine } from "@/engine/soundEngine";

export type EpistemicBadgeType = "fakt" | "rekonstrukcja" | "zrodlo";

interface SwiadekCompanionBarProps {
  quote: string;
  contextLabel: string;
  epistemicType?: EpistemicBadgeType;
  sourceCitation?: string;
  audioSrc?: string;
  onOpenSources?: () => void;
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
    label: "Symulacja na tabelach GUS 1923–1924",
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
}: SwiadekCompanionBarProps) {
  const badge = BADGE_MAP[epistemicType];
  const [playingSrc, setPlayingSrc] = useState<string | null>(() =>
    soundEngine.getPlayingVoiceSrc()
  );

  useEffect(() => {
    return soundEngine.subscribeVoice((src) => {
      setPlayingSrc(src);
    });
  }, []);

  const isPlayingThis = Boolean(audioSrc && playingSrc === audioSrc);

  return (
    <div className="archival-frame relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#15110d] via-[#120e0b] to-[#17120e] p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        {/* Portrait of Świadek Dziejów */}
        <div className="relative flex-shrink-0">
          <div
            className={`h-16 w-16 sm:h-20 sm:w-20 overflow-hidden rounded-xl border transition-shadow ${
              isPlayingThis
                ? "border-[#f0c878] shadow-[0_0_30px_rgba(240,200,120,0.45)]"
                : "border-[#d4a054]/50 shadow-[0_0_25px_rgba(212,160,84,0.2)]"
            }`}
          >
            <img
              src="/milionerzy-1923/swiadek.jpg"
              alt="Świadek Dziejów — naoczny obserwator"
              className="h-full w-full object-cover object-top brightness-95 contrast-105"
            />
          </div>
          <span
            className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#f0c878]/60 bg-[#0d0a08] text-[9px] font-bold text-[#f0c878]"
            title="Świadek Dziejów"
          >
            ŚD
          </span>
        </div>

        {/* Quote & Epistemic Verification */}
        <div className="flex-1 min-w-0 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#d4a054] font-semibold">
                Świadek Dziejów · {contextLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-mono ${badge.colorClass}`}
              >
                <ShieldCheck className="w-3 h-3" />
                {badge.label}
              </span>
            </div>

            {audioSrc && (
              <button
                type="button"
                onClick={() => soundEngine.toggleVoiceover(audioSrc)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-mono transition cursor-pointer ${
                  isPlayingThis
                    ? "border-[#f0c878] bg-[#d4a054]/25 text-[#f0c878] font-bold shadow-[0_0_16px_rgba(212,160,84,0.3)]"
                    : "border-[#d4a054]/40 bg-white/5 text-[#d4a054] hover:border-[#f0c878] hover:text-[#f0c878]"
                }`}
                aria-label={
                  isPlayingThis
                    ? "Zatrzymaj głos Świadka Dziejów"
                    : "Odsłuchaj relację głosową Świadka Dziejów"
                }
              >
                {isPlayingThis ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Zatrzymaj głos Świadka</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Posłuchaj Świadka</span>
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
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#b5aa99]">
              {sourceCitation && (
                <span className="font-mono text-[10px] text-[#9b9081]">
                  Źródło: {sourceCitation}
                </span>
              )}
              {onOpenSources && (
                <button
                  type="button"
                  onClick={onOpenSources}
                  className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#d4a054] hover:text-[#f0c878] underline underline-offset-4 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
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
