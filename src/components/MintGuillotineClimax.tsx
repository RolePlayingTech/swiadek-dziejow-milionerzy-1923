"use client";

import React, { useState } from "react";
import { soundEngine } from "@/engine/soundEngine";
import { Sparkles, CheckCircle2 } from "lucide-react";

interface MintGuillotineClimaxProps {
  savedMkpMillions: number;
  zloty1924CoinImage?: string;
  banknote1923Image?: string;
  onMinted: () => void;
}

export default function MintGuillotineClimax({
  savedMkpMillions,
  zloty1924CoinImage,
  banknote1923Image,
  onMinted,
}: MintGuillotineClimaxProps) {
  const [sliderVal, setSliderVal] = useState(0);
  const [minted, setMinted] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const convertedZloty = Math.max(12, Math.round((savedMkpMillions * 1_000_000) / 1_800_000));
  const pureGoldGrams = (convertedZloty * 0.2903).toFixed(1);

  const handleSliderChange = (val: number) => {
    if (minted) return;
    setSliderVal(val);
    if (val >= 96) {
      setSliderVal(100);
      setMinted(true);
      soundEngine.strikeSilverZloty();
    }
  };

  return (
    <div className="archival-frame relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#17120e] via-[#0e0b09] to-[#12161b] p-5 sm:p-8">
      <div className="text-center max-w-2xl mx-auto mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f0c878]/40 bg-[#d4a054]/15 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.22em] text-[#f0c878]">
          <Sparkles className="w-3.5 h-3.5" />
          28 Kwietnia 1924 · Punkt Kulminacyjny Reformy Grabskiego
        </span>
        <h2
          className="text-2xl sm:text-4xl font-bold text-[#f3ede2] mt-3"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Mennicza Gilotyna: <span className="text-[#f0c878]">1 800 000 : 1</span>
        </h2>
        <p className="text-sm text-[#b5aa99] mt-2 leading-relaxed">
          Bank Polski SA otwiera skarbce przy ul. Bielańskiej. Przeciągnij dźwignię prasy menniczej
          do końca, aby przetopić stos{" "}
          <strong className="text-[#f3ede2] font-mono">
            {savedMkpMillions.toLocaleString("pl-PL")} mln marek polskich
          </strong>{" "}
          w nowego, opartego na złocie Złotego.
        </p>
      </div>

      {/* Visual Transformation Chamber */}
      <div className="relative mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#08070a] p-6 sm:p-8 flex flex-col items-center justify-center min-h-[290px]">
        {!minted ? (
          <div
            className="transition-all duration-150 flex flex-col items-center text-center"
            style={{
              transform: `scale(${1 - sliderVal * 0.0045}) translateY(${sliderVal * 0.35}px)`,
              opacity: Math.max(0.2, 1 - sliderVal * 0.008),
            }}
          >
            {banknote1923Image ? (
              <img
                src={banknote1923Image}
                alt="Archiwalny banknot Marki Polskiej PKKP z 1923 roku"
                className="h-36 sm:h-44 w-auto rounded border border-[#d4a054]/40 shadow-2xl object-contain mb-4"
              />
            ) : (
              <div className="h-36 w-64 rounded border-2 border-[#d4a054]/40 bg-[#231b12] flex items-center justify-center font-serif text-2xl font-bold text-[#f0c878] mb-4">
                10 000 000 MKP
              </div>
            )}
            <p className="font-mono text-xs uppercase tracking-widest text-[#d4a054]">
              Stos papieru PKKP do umorzenia: {(100 - sliderVal).toFixed(0)}%
            </p>
          </div>
        ) : (
          <div
            className="flex flex-col items-center text-center animate-fadeIn"
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 22;
              const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -22;
              setTilt({ x: ny, y: nx });
            }}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          >
            <div
              className="relative h-44 w-44 sm:h-52 sm:w-52 rounded-full silver-glow border-4 border-slate-200/80 bg-gradient-to-br from-slate-100 via-slate-300 to-slate-500 flex items-center justify-center shadow-[0_0_80px_rgba(226,232,240,0.35)] overflow-hidden transition-transform duration-150"
              style={{
                transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              }}
            >
              {zloty1924CoinImage ? (
                <img
                  src={zloty1924CoinImage}
                  alt="Srebrna moneta Złotego z 1924 roku"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-slate-900 text-center px-3">
                  <p className="text-[10px] font-mono tracking-widest uppercase font-bold">
                    Rzeczpospolita Polska
                  </p>
                  <p className="text-4xl font-extrabold font-serif my-1">1 ZŁOTY</p>
                  <p className="text-xs font-mono font-bold">1924 · 0,2903 g Au</p>
                </div>
              )}
            </div>

            <div className="mt-5 space-y-1">
              <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#4ecdc4]">
                Wybity kruszec Rzeczypospolitej · Parytet franka szwajcarskiego
              </p>
              <p
                className="text-2xl sm:text-3xl font-bold text-white"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Ocaliłeś {convertedZloty} srebrnych złotych ({pureGoldGrams} g czystego złota)
              </p>
              <p className="text-xs text-[#b5aa99]">
                Kurs stały z 28 IV 1924 r.:{" "}
                <span className="font-mono text-slate-200">1 USD = 5,18 zł</span> · Koniec epoki
                Polskiej Krajowej Kasy Pożyczkowej.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Tactile Mint Press Slider */}
      {!minted ? (
        <div className="mt-6 max-w-xl mx-auto">
          <div className="flex justify-between text-xs font-mono text-[#d4a054] mb-2">
            <span>PRZECIĄGNIJ DŹWIGNIĘ PRASY MENNICZEJ ➔</span>
            <span>{sliderVal}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderVal}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            aria-label="Dźwignia prasy menniczej — wymiana 1 800 000 marek polskich na 1 złotego"
            className="w-full h-4 rounded-lg appearance-none bg-[#241c14] accent-[#f0c878] cursor-ew-resize border border-[#d4a054]/40"
          />
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() => handleSliderChange(100)}
              className="text-xs font-mono text-[#b5aa99] hover:text-[#f0c878] underline underline-offset-4 cursor-pointer"
            >
              Lub uderz prasą jednym kliknięciem
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onMinted}
            className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-7 py-4 text-sm sm:text-base font-bold text-[#090706] shadow-xl hover:brightness-110 transition cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Odbierz Świadectwo Skarbowe i porównaj swój portfel z 2026 r.</span>
          </button>
        </div>
      )}
    </div>
  );
}
