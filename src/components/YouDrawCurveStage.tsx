"use client";

import React, { useMemo, useRef, useState } from "react";
import { soundEngine } from "@/engine/soundEngine";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";

export interface CurvePoint {
  shortLabel: string;
  monthLabel: string;
  breadKgMkp: number;
  usdRateMkp: number;
}

interface YouDrawCurveStageProps {
  points: CurvePoint[]; // 9 monthly points from May 1923 to Jan 1924
  communityAvgGuess?: number | null;
  onRevealCurve?: () => void;
  onComplete: (finalGuessMkp: number, errorFactor: number) => void;
}

export default function YouDrawCurveStage({
  points,
  communityAvgGuess,
  onRevealCurve,
  onComplete,
}: YouDrawCurveStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const startPrice = points[0]?.breadKgMkp || 1000;
  const actualFinalPrice = points[points.length - 1]?.breadKgMkp || 1_200_000;

  // User's drawn Y values in MKP for indices 0..points.length-1
  const [userGuesses, setUserGuesses] = useState<(number | null)[]>(() =>
    points.map((_, idx) => (idx === 0 ? startPrice : null))
  );
  const [isDrawing, setIsDrawing] = useState(false);
  const [revealed, setRevealed] = useState(false);

  // Max scale of chart: before reveal let user draw up to 2,000,000 mkp on log-hybrid or linear scale!
  // Using a smooth power/log scale (log10) makes BOTH 5,000 mkp AND 1,500,000 mkp clearly visible and tactile!
  const minVal = 1_500;
  const maxVal = Math.max(2_500_000, Math.ceil(actualFinalPrice * 1.45));

  const valToY = (val: number, height: number, padTop: number, padBottom: number) => {
    const clamped = Math.max(minVal, Math.min(maxVal, val));
    const logMin = Math.log10(minVal);
    const logMax = Math.log10(maxVal);
    const ratio = (Math.log10(clamped) - logMin) / (logMax - logMin);
    const plotH = height - padTop - padBottom;
    return height - padBottom - ratio * plotH;
  };

  const yToVal = (y: number, height: number, padTop: number, padBottom: number) => {
    const plotH = height - padTop - padBottom;
    const ratio = Math.max(0, Math.min(1, (height - padBottom - y) / plotH));
    const logMin = Math.log10(minVal);
    const logMax = Math.log10(maxVal);
    return Math.round(Math.pow(10, logMin + ratio * (logMax - logMin)));
  };

  const W = 760;
  const H = 360;
  const PAD_L = 82;
  const PAD_R = 32;
  const PAD_T = 28;
  const PAD_B = 46;

  const indexToX = (idx: number) => {
    const plotW = W - PAD_L - PAD_R;
    return PAD_L + (idx / Math.max(1, points.length - 1)) * plotW;
  };

  const updatePointFromPointer = (clientX: number, clientY: number) => {
    if (revealed || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * W;
    const relY = ((clientY - rect.top) / rect.height) * H;

    const plotW = W - PAD_L - PAD_R;
    const rawIdx = Math.round(((relX - PAD_L) / plotW) * (points.length - 1));
    const idx = Math.max(1, Math.min(points.length - 1, rawIdx));
    const guessedVal = yToVal(relY, H, PAD_T, PAD_B);

    setUserGuesses((prev) => {
      const next = [...prev];
      next[idx] = guessedVal;
      // Smoothly interpolate any skipped intermediate slots so single swipe fills everything!
      let lastKnownIdx = 0;
      for (let i = 1; i < next.length; i++) {
        if (next[i] !== null) {
          if (i - lastKnownIdx > 1) {
            const vStart = next[lastKnownIdx] ?? startPrice;
            const vEnd = next[i] ?? guessedVal;
            for (let k = lastKnownIdx + 1; k < i; k++) {
              const t = (k - lastKnownIdx) / (i - lastKnownIdx);
              next[k] = Math.round(vStart * Math.pow(vEnd / vStart, t));
            }
          }
          lastKnownIdx = i;
        }
      }
      return next;
    });
  };

  const applyQuickPreset = (targetFinalMkp: number) => {
    if (revealed) return;
    soundEngine.windCrown();
    setUserGuesses(
      points.map((_, idx) => {
        if (idx === 0) return startPrice;
        const t = idx / (points.length - 1);
        return Math.round(startPrice * Math.pow(targetFinalMkp / startPrice, Math.pow(t, 1.35)));
      })
    );
  };

  const allFilled = userGuesses.every((v) => v !== null);
  const finalUserGuess = userGuesses[userGuesses.length - 1] ?? startPrice * 10;

  const errorFactor = useMemo(() => {
    const hi = Math.max(actualFinalPrice, finalUserGuess);
    const lo = Math.max(1, Math.min(actualFinalPrice, finalUserGuess));
    return hi / lo;
  }, [actualFinalPrice, finalUserGuess]);

  const handleReveal = () => {
    // Fill any remaining trailing points if user drew almost to the end
    if (!allFilled) {
      let lastVal = startPrice * 8;
      for (let i = userGuesses.length - 1; i >= 0; i--) {
        if (userGuesses[i] !== null) {
          lastVal = userGuesses[i]!;
          break;
        }
      }
      setUserGuesses((prev) => prev.map((v, i) => (i === 0 ? startPrice : v ?? lastVal)));
    }
    soundEngine.teletypeBurst(true);
    setRevealed(true);
    onRevealCurve?.();
  };

  const userPath = useMemo(() => {
    const coords: string[] = [];
    userGuesses.forEach((val, idx) => {
      if (val !== null) {
        const x = indexToX(idx);
        const y = valToY(val, H, PAD_T, PAD_B);
        coords.push(`${coords.length === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
      }
    });
    return coords.join(" ");
  }, [userGuesses]);

  const actualPath = useMemo(() => {
    return points
      .map((pt, idx) => {
        const x = indexToX(idx);
        const y = valToY(pt.breadKgMkp, H, PAD_T, PAD_B);
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [points]);

  const yTicks = [2_000, 10_000, 50_000, 250_000, 750_000, 2_000_000];

  return (
    <div className="archival-frame rounded-2xl bg-[#120e0b]/95 p-4 sm:p-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#d4a054]">
            Krok 1 · Test Intuicji Historycznej („You Draw It”)
          </span>
          <h2
            className="text-2xl sm:text-3xl font-bold text-[#f3ede2] mt-1"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Narysuj cenę 1 kg chleba żytniego w Warszawie
          </h2>
          <p className="text-xs sm:text-sm text-[#b5aa99] mt-1">
            W maju 1923 r. bochenek kosztuje{" "}
            <strong className="text-[#f0c878] font-mono">
              {startPrice.toLocaleString("pl-PL")} mkp
            </strong>
            . Przeciągnij palcem lub myszą po siatce do{" "}
            <strong className="text-[#f3ede2]">stycznia 1924 r.</strong> (albo wybierz szybki strzał
            poniżej).
          </p>
        </div>

        {!revealed && (
          <button
            type="button"
            onClick={() =>
              setUserGuesses(points.map((_, idx) => (idx === 0 ? startPrice : null)))
            }
            className="self-start md:self-auto inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-mono text-[#b5aa99] hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Wyczyść kreskę
          </button>
        )}
      </div>

      {/* Interactive Millimeter Grid SVG */}
      <div className="relative rounded-xl border border-[#d4a054]/25 bg-[#0b0907] p-2 sm:p-3 overflow-hidden">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto select-none touch-none cursor-crosshair"
          onPointerDown={(e) => {
            (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
            setIsDrawing(true);
            updatePointFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawing) return;
            updatePointFromPointer(e.clientX, e.clientY);
          }}
          onPointerUp={() => setIsDrawing(false)}
          onPointerCancel={() => setIsDrawing(false)}
          role="img"
          aria-label="Interaktywny wykres ceny 1 kg chleba żytniego w Warszawie od maja 1923 do stycznia 1924"
        >
          {/* Horizontal log-grid lines */}
          {yTicks.map((tickVal) => {
            const y = valToY(tickVal, H, PAD_T, PAD_B);
            return (
              <g key={tickVal}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={W - PAD_R}
                  y2={y}
                  stroke="rgba(212, 160, 84, 0.14)"
                  strokeDasharray="3 4"
                />
                <text
                  x={PAD_L - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#9b9081"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {tickVal >= 1_000_000
                    ? `${(tickVal / 1_000_000).toFixed(1)} mln`
                    : `${(tickVal / 1_000).toFixed(0)} tys.`}
                </text>
              </g>
            );
          })}

          {/* Vertical month lines */}
          {points.map((pt, idx) => {
            const x = indexToX(idx);
            return (
              <g key={pt.shortLabel}>
                <line
                  x1={x}
                  y1={PAD_T}
                  x2={x}
                  y2={H - PAD_B}
                  stroke="rgba(255,255,255,0.06)"
                />
                <text
                  x={x}
                  y={H - 16}
                  textAnchor="middle"
                  fill={idx === points.length - 1 ? "#f0c878" : "#b5aa99"}
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight={idx === points.length - 1 ? "700" : "400"}
                >
                  {pt.shortLabel}
                </text>
              </g>
            );
          })}

          {/* User's drawn line */}
          {userPath && (
            <path
              d={userPath}
              fill="none"
              stroke="#4ecdc4"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={revealed ? "6 4" : undefined}
            />
          )}

          {/* User's drawn nodes */}
          {userGuesses.map((val, idx) => {
            if (val === null) return null;
            const x = indexToX(idx);
            const y = valToY(val, H, PAD_T, PAD_B);
            return (
              <circle
                key={idx}
                cx={x}
                cy={y}
                r={idx === 0 ? 6 : 4.5}
                fill={idx === 0 ? "#f0c878" : "#4ecdc4"}
                stroke="#090706"
                strokeWidth="2"
              />
            );
          })}

          {/* Actual GUS curve revealed! */}
          {revealed && (
            <>
              <path
                d={actualPath}
                fill="none"
                stroke="#ef4444"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {points.map((pt, idx) => {
                const x = indexToX(idx);
                const y = valToY(pt.breadKgMkp, H, PAD_T, PAD_B);
                return (
                  <g key={`real-${idx}`}>
                    <circle
                      cx={x}
                      cy={y}
                      r={idx === points.length - 1 ? 7 : 4.5}
                      fill="#ef4444"
                      stroke="#fff"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
            </>
          )}
        </svg>

        {/* Live tooltip badge inside chart */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 px-2 text-xs font-mono">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#4ecdc4]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4ecdc4]" />
              Twój strzał (I 1924):{" "}
              <strong>
                {userGuesses[userGuesses.length - 1]
                  ? `${userGuesses[userGuesses.length - 1]!.toLocaleString("pl-PL")} mkp`
                  : "przeciągnij po wykresie"}
              </strong>
            </span>
            {revealed && (
              <span className="inline-flex items-center gap-1.5 text-red-400">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                Tabela GUS (I 1924):{" "}
                <strong>{actualFinalPrice.toLocaleString("pl-PL")} mkp</strong>
              </span>
            )}
          </div>
          {communityAvgGuess && revealed && (
            <span className="text-[#b5aa99]">
              Średni strzał czytelników: {communityAvgGuess.toLocaleString("pl-PL")} mkp
            </span>
          )}
        </div>
      </div>

      {/* Quick-pick intuition buttons for effortless mobile & keyboard interaction */}
      {!revealed && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#b5aa99] mr-1">Szybki strzał dla stycznia 1924:</span>
            {[8_000, 35_000, 150_000, 600_000, 1_500_000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyQuickPreset(preset)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-mono transition cursor-pointer ${
                  userGuesses[userGuesses.length - 1] === preset
                    ? "border-[#4ecdc4] bg-[#4ecdc4]/20 text-[#7ee8e0] font-bold"
                    : "border-white/10 bg-white/5 text-[#d6cec2] hover:border-[#d4a054]/50"
                }`}
              >
                {preset.toLocaleString("pl-PL")} mkp
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReveal}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-5 py-3 text-sm font-bold text-[#090706] shadow-lg hover:brightness-110 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Odsłoń prawdziwą krzywą GUS 1924</span>
          </button>
        </div>
      )}

      {/* Shock Reveal Verdict */}
      {revealed && (
        <div className="mt-5 rounded-xl border border-red-500/30 bg-gradient-to-r from-red-950/35 via-[#18110e] to-[#14100d] p-4 sm:p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-red-400 font-semibold">
                {errorFactor <= 1.35
                  ? "Niezwykła precyzja historyczna!"
                  : finalUserGuess < actualFinalPrice
                  ? `Niedoszacowałeś hiperinflacji ${errorFactor.toFixed(1)}-krotnie!`
                  : `Przeszacowałeś cenę chleba ${errorFactor.toFixed(1)}-krotnie (pomyłka z niemiecką Papiermark)!`}
              </p>
              <p className="text-sm sm:text-base text-[#f3ede2] leading-relaxed">
                W ciągu zaledwie 8 miesięcy cena 1 kg żytniego chleba w Warszawie skoczyła z{" "}
                <strong className="font-mono text-[#f0c878]">
                  {startPrice.toLocaleString("pl-PL")} mkp
                </strong>{" "}
                do{" "}
                <strong className="font-mono text-red-400">
                  {actualFinalPrice.toLocaleString("pl-PL")} mkp
                </strong>
                , a kurs 1 dolara amerykańskiego przebił na Giełdzie Warszawskiej{" "}
                <strong className="font-mono text-[#f0c878]">9 300 000 marek polskich</strong> (w dniu szczytowej paniki 8 I 1924 r. —{" "}
                <strong className="font-mono text-[#f0c878]">10 125 000 mkp</strong>). Kto
                trzymał oszczędności w gotówce lub na książeczce PKO, stracił niemal wszystko.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onComplete(finalUserGuess, errorFactor)}
              className="flex-shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-6 py-3.5 text-sm font-bold text-[#090706] shadow-lg hover:brightness-110 transition cursor-pointer"
            >
              <span>Wejdź na ulicę Warszawy (Październik 1923)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
