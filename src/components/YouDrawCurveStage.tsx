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
  const startPrice = points[0]?.breadKgMkp || 3128;
  const actualFinalPrice = points[points.length - 1]?.breadKgMkp || 716_000;

  // User's drawn Y values in MKP for indices 0..points.length-1
  const [userGuesses, setUserGuesses] = useState<(number | null)[]>(() =>
    points.map((_, idx) => (idx === 0 ? startPrice : null))
  );
  const [isDrawing, setIsDrawing] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [scaleMode, setScaleMode] = useState<"linear" | "log">("linear");

  // Linear scale delivers the authentic NYT "You Draw It" vertical wall shock!
  // Optional post-reveal log toggle lets curious readers inspect the summer 1923 percentage ramp.
  const linearMaxVal = 800_000;
  const logMinVal = 2_000;
  const logMaxVal = 1_500_000;

  const valToY = (val: number, height: number, padTop: number, padBottom: number) => {
    const plotH = height - padTop - padBottom;
    if (scaleMode === "linear") {
      const clamped = Math.max(0, Math.min(linearMaxVal, val));
      const ratio = clamped / linearMaxVal;
      return height - padBottom - ratio * plotH;
    }
    const clamped = Math.max(logMinVal, Math.min(logMaxVal, val));
    const logMin = Math.log10(logMinVal);
    const logMax = Math.log10(logMaxVal);
    const ratio = (Math.log10(clamped) - logMin) / (logMax - logMin);
    return height - padBottom - ratio * plotH;
  };

  const yToVal = (y: number, height: number, padTop: number, padBottom: number) => {
    const plotH = height - padTop - padBottom;
    const ratio = Math.max(0, Math.min(1, (height - padBottom - y) / plotH));
    if (scaleMode === "linear") {
      return Math.max(startPrice, Math.round((ratio * linearMaxVal) / 1000) * 1000);
    }
    const logMin = Math.log10(logMinVal);
    const logMax = Math.log10(logMaxVal);
    return Math.round(Math.pow(10, logMin + ratio * (logMax - logMin)));
  };

  const W = 760;
  const H = 370;
  const PAD_L = 90;
  const PAD_R = 28;
  const PAD_T = 26;
  const PAD_B = 48;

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
      let lastKnownIdx = 0;
      for (let i = 1; i < next.length; i++) {
        if (next[i] !== null) {
          if (i - lastKnownIdx > 1) {
            const vStart = next[lastKnownIdx] ?? startPrice;
            const vEnd = next[i] ?? guessedVal;
            for (let k = lastKnownIdx + 1; k < i; k++) {
              const t = (k - lastKnownIdx) / (i - lastKnownIdx);
              next[k] = Math.round(vStart + (vEnd - vStart) * Math.pow(t, 1.5));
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
        return Math.round(startPrice + (targetFinalMkp - startPrice) * Math.pow(t, 2.2));
      })
    );
  };

  const allFilled = userGuesses.every((v) => v !== null);
  const finalUserGuess = userGuesses[userGuesses.length - 1] ?? 50_000;

  const errorFactor = useMemo(() => {
    const hi = Math.max(actualFinalPrice, finalUserGuess);
    const lo = Math.max(1, Math.min(actualFinalPrice, finalUserGuess));
    return hi / lo;
  }, [actualFinalPrice, finalUserGuess]);

  const handleReveal = () => {
    if (!allFilled) {
      let lastVal = 50_000;
      for (let i = userGuesses.length - 1; i >= 0; i--) {
        if (userGuesses[i] !== null && i > 0) {
          lastVal = userGuesses[i]!;
          break;
        }
      }
      setUserGuesses((prev) =>
        prev.map((v, i) => {
          if (i === 0) return startPrice;
          if (v !== null) return v;
          const t = i / (points.length - 1);
          return Math.round(startPrice + (lastVal - startPrice) * Math.pow(t, 2));
        })
      );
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
  }, [userGuesses, scaleMode]);

  const actualPath = useMemo(() => {
    return points
      .map((pt, idx) => {
        const x = indexToX(idx);
        const y = valToY(pt.breadKgMkp, H, PAD_T, PAD_B);
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [points, scaleMode]);

  const yTicks =
    scaleMode === "linear"
      ? [0, 200_000, 400_000, 600_000, 800_000]
      : [3_000, 15_000, 75_000, 300_000, 1_000_000];

  return (
    <div className="archival-frame rounded-2xl bg-[#120e0b]/95 p-3.5 sm:p-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5 sm:gap-3 mb-3 sm:mb-5">
        <div>
          <span className="text-[10.5px] sm:text-[11px] font-mono uppercase tracking-[0.22em] text-[#d4a054]">
            Krok 1 · Test Intuicji Historycznej („Narysuj Krzywą”)
          </span>
          <h2
            className="text-xl sm:text-3xl font-bold text-[#f3ede2] mt-0.5 sm:mt-1 leading-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Narysuj cenę 1 kg chleba żytniego w Warszawie
          </h2>
          <p className="text-xs sm:text-sm text-[#c2b7a6] mt-1">
            W maju 1923 r. bochenek kosztuje{" "}
            <strong className="text-[#f0c878] font-mono">
              {startPrice.toLocaleString("pl-PL")} mkp
            </strong>
            . Przeciągnij palcem lub myszą po siatce aż do{" "}
            <strong className="text-[#f3ede2]">stycznia 1924 r.</strong> (albo wybierz szybki strzał
            poniżej).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {revealed && (
            <div className="inline-flex rounded-lg border border-white/15 bg-black/50 p-0.5 text-xs font-mono">
              <button
                type="button"
                onClick={() => setScaleMode("linear")}
                className={`min-h-[44px] px-3 py-1.5 rounded-md transition cursor-pointer ${
                  scaleMode === "linear"
                    ? "bg-[#d4a054] text-[#090706] font-bold"
                    : "text-[#c2b7a6] hover:text-white"
                }`}
              >
                Skala liniowa
              </button>
              <button
                type="button"
                onClick={() => setScaleMode("log")}
                className={`min-h-[44px] px-3 py-1.5 rounded-md transition cursor-pointer ${
                  scaleMode === "log"
                    ? "bg-[#d4a054] text-[#090706] font-bold"
                    : "text-[#c2b7a6] hover:text-white"
                }`}
              >
                Logarytmiczna
              </button>
            </div>
          )}

          {!revealed && (
            <button
              type="button"
              onClick={() =>
                setUserGuesses(points.map((_, idx) => (idx === 0 ? startPrice : null)))
              }
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-mono text-[#c2b7a6] hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Wyczyść kreskę</span>
            </button>
          )}
        </div>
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
          {/* Horizontal grid lines */}
          {yTicks.map((tickVal) => {
            const y = valToY(tickVal, H, PAD_T, PAD_B);
            return (
              <g key={tickVal}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={W - PAD_R}
                  y2={y}
                  stroke="rgba(212, 160, 84, 0.16)"
                  strokeDasharray="3 4"
                />
                <text
                  x={PAD_L - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#c2b7a6"
                  fontSize="13.5"
                  fontFamily="monospace"
                >
                  {tickVal === 0
                    ? "3 tys."
                    : tickVal >= 1_000_000
                    ? `${(tickVal / 1_000_000).toFixed(1).replace(".", ",")} mln`
                    : `${(tickVal / 1_000).toFixed(0)} tys.`}
                </text>
              </g>
            );
          })}

          {/* Vertical month lines */}
          {points.map((pt, idx) => {
            const x = indexToX(idx);
            const compactLabel = pt.shortLabel.replace("1923", "23").replace("1924", "24");
            return (
              <g key={pt.shortLabel}>
                <line
                  x1={x}
                  y1={PAD_T}
                  x2={x}
                  y2={H - PAD_B}
                  stroke="rgba(255,255,255,0.07)"
                />
                <text
                  x={x}
                  y={H - 15}
                  textAnchor="middle"
                  fill={idx === points.length - 1 ? "#f0c878" : "#c2b7a6"}
                  fontSize="13.5"
                  fontFamily="monospace"
                  fontWeight={idx === points.length - 1 ? "700" : "500"}
                >
                  {compactLabel}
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
              strokeWidth="4"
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
                r={idx === 0 ? 6.5 : 5}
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
                strokeWidth="4.5"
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
                      r={idx === points.length - 1 ? 7.5 : 5}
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
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 px-2 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[#4ecdc4]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4ecdc4] flex-shrink-0" />
              <span>
                Twój strzał (I 1924):{" "}
                <strong>
                  {userGuesses[userGuesses.length - 1]
                    ? `${userGuesses[userGuesses.length - 1]!.toLocaleString("pl-PL")} mkp`
                    : "przeciągnij po wykresie"}
                </strong>
              </span>
            </span>
            {revealed && (
              <span className="inline-flex items-center gap-1.5 text-red-400">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500 flex-shrink-0" />
                <span>
                  Tabela GUS (I 1924):{" "}
                  <strong>{actualFinalPrice.toLocaleString("pl-PL")} mkp</strong>
                </span>
              </span>
            )}
          </div>
          {communityAvgGuess && revealed && (
            <span className="text-[#c2b7a6]">
              Średni strzał czytelników: {communityAvgGuess.toLocaleString("pl-PL")} mkp
            </span>
          )}
        </div>
      </div>

      {/* Quick-pick intuition buttons for effortless mobile & keyboard interaction */}
      {!revealed && (
        <div className="mt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#c2b7a6] mr-1">Szybki strzał dla stycznia 1924:</span>
            {[15_000, 60_000, 180_000, 450_000, 750_000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyQuickPreset(preset)}
                className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-mono transition cursor-pointer ${
                  userGuesses[userGuesses.length - 1] === preset
                    ? "border-[#4ecdc4] bg-[#4ecdc4]/20 text-[#7ee8e0] font-bold"
                    : "border-white/15 bg-white/5 text-[#e2dad0] hover:border-[#d4a054]/50"
                }`}
              >
                {preset.toLocaleString("pl-PL")} mkp
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReveal}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-5 py-3 text-sm font-bold text-[#090706] shadow-lg hover:brightness-110 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            <span>Odsłoń prawdziwą krzywą GUS 1924</span>
          </button>
        </div>
      )}

      {/* Shock Reveal Verdict */}
      {revealed && (
        <div className="mt-5 rounded-xl border border-red-500/30 bg-gradient-to-r from-red-950/35 via-[#18110e] to-[#14100d] p-4 sm:p-5 animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-red-400 font-semibold">
                {errorFactor <= 1.35
                  ? "Niezwykła precyzja historyczna!"
                  : finalUserGuess < actualFinalPrice
                  ? `Rozminięcie z hiperinflacją ${errorFactor.toFixed(1).replace(".", ",")}-krotne!`
                  : `Przeszacowanie ceny chleba ${errorFactor.toFixed(1).replace(".", ",")}-krotne (echo niemieckiej Papiermark)!`}
              </p>
              <p className="text-sm sm:text-base text-[#f3ede2] leading-relaxed">
                Przez całe lato linia pełzła tuż nad osią, by od października wystrzelić niemal{" "}
                <strong className="text-red-300">pionową ścianą</strong>: z{" "}
                <strong className="font-mono text-[#f0c878]">
                  {startPrice.toLocaleString("pl-PL")} mkp
                </strong>{" "}
                do{" "}
                <strong className="font-mono text-red-400">
                  {actualFinalPrice.toLocaleString("pl-PL")} mkp
                </strong>{" "}
                za 1 kg chleba (229-krotny skok w 8 miesięcy!). W dniu szczytowej paniki 8 I 1924 r.
                1 dolar kosztował na giełdzie{" "}
                <strong className="font-mono text-[#f0c878]">10 125 000 mkp</strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onComplete(finalUserGuess, errorFactor)}
              className="min-h-[48px] flex-shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-6 py-3.5 text-sm font-bold text-[#090706] shadow-lg hover:brightness-110 transition cursor-pointer"
            >
              <span>Wejdź na ulicę Warszawy (Październik 1923)</span>
              <ArrowRight className="w-4 h-4 flex-shrink-0" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
