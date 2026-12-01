"use client";

import React, { useRef, useState } from "react";
import { REFORM_PARITY_1924 } from "@/data/warsaw1923Data";
import { soundEngine } from "@/engine/soundEngine";
import { CheckCircle2, RefreshCw, Sparkles } from "lucide-react";

interface MintGuillotineClimaxProps {
  savedMkpMillions: number;
  zloty1924RewersImage?: string;
  zloty1924AwersImage?: string;
  zloty1924NoteImage?: string;
  banknote1923Image?: string;
  isFeminine?: boolean;
  onMinted: () => void;
}

export default function MintGuillotineClimax({
  savedMkpMillions,
  zloty1924RewersImage = "/milionerzy-1923/archiwum/moneta-2-zlote-1924-rewers.webp",
  zloty1924AwersImage = "/milionerzy-1923/archiwum/moneta-2-zlote-1924-awers.webp",
  zloty1924NoteImage = "/milionerzy-1923/archiwum/banknot-1-zloty-1924.webp",
  banknote1923Image,
  isFeminine = false,
  onMinted,
}: MintGuillotineClimaxProps) {
  const [sliderVal, setSliderVal] = useState(0);
  const [minted, setMinted] = useState(false);
  const [coinSide, setCoinSide] = useState<"rewers" | "awers">("rewers");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const lastTickBucketRef = useRef(0);

  const convertedZloty = Math.max(
    12,
    Math.round((savedMkpMillions * 1_000_000) / REFORM_PARITY_1924.mkpPerZloty)
  );
  const pureGoldGrams = (
    convertedZloty * REFORM_PARITY_1924.pureGoldGramsPerZlotyExact
  )
    .toFixed(1)
    .replace(".", ",");

  const liveRemainingMkpMillions = Math.max(
    0,
    Math.round(savedMkpMillions * (1 - sliderVal / 100))
  );
  const liveMintedZloty = Math.round(convertedZloty * (sliderVal / 100));

  const handleSliderChange = (val: number) => {
    if (minted) return;
    const bucket = Math.floor(val / 10);
    if (bucket !== lastTickBucketRef.current) {
      lastTickBucketRef.current = bucket;
      soundEngine.tick(0.55);
    }
    setSliderVal(val);
    if (val >= 92) {
      setSliderVal(100);
      setMinted(true);
      soundEngine.strikeSilverZloty();
    }
  };

  const handleSliderRelease = () => {
    if (!minted && sliderVal > 0 && sliderVal < 92) {
      setSliderVal(0);
      lastTickBucketRef.current = 0;
    }
  };

  return (
    <div className="archival-frame relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#17120e] via-[#0e0b09] to-[#12161b] p-5 sm:p-8">
      {/* Preload lightweight WebP coin obverse/reverse & 1924 note when Stage 05 mounts */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0"
      >
        <img src={zloty1924RewersImage} alt="" loading="lazy" decoding="async" />
        <img src={zloty1924AwersImage} alt="" loading="lazy" decoding="async" />
        {zloty1924NoteImage && (
          <img src={zloty1924NoteImage} alt="" loading="lazy" decoding="async" />
        )}
      </div>

      <div className="text-center max-w-2xl mx-auto mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-xl sm:rounded-full border border-[#f0c878]/40 bg-[#d4a054]/15 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.2em] text-[#f0c878]">
          <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
          <span>28 Kwietnia 1924 · Punkt Kulminacyjny Reformy Grabskiego</span>
        </span>
        <h2
          className="text-2xl sm:text-4xl font-bold text-[#f3ede2] mt-3"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Gilotyna Walutowa: <span className="text-[#f0c878]">1 800 000 : 1</span>
        </h2>
        <p className="text-sm text-[#c2b7a6] mt-2 leading-relaxed">
          Bank Polski SA otwiera kasy przy ul. Bielańskiej. Przeciągnij dźwignię wymiany do końca,
          aby umorzyć stos{" "}
          <strong className="text-[#f3ede2] font-mono">
            {savedMkpMillions.toLocaleString("pl-PL")} mln marek polskich
          </strong>{" "}
          i odebrać nowe Złote oparte na parytecie czystego złota.
        </p>
      </div>

      {/* Visual Transformation Chamber */}
      <div className="relative mx-auto max-w-2xl rounded-2xl border border-white/10 bg-[#08070a] p-5 sm:p-8 flex flex-col items-center justify-center min-h-[310px]">
        {!minted ? (
          <div className="w-full flex flex-col items-center text-center">
            <div
              className="transition-transform duration-100 flex flex-col items-center"
              style={{
                transform: `scale(${1 - sliderVal * 0.0038}) translateY(${sliderVal * 0.28}px)`,
                opacity: Math.max(0.22, 1 - sliderVal * 0.0075),
              }}
            >
              {banknote1923Image ? (
                <img
                  src={banknote1923Image}
                  alt="Archiwalny banknot 10 000 000 marek polskich PKKP z 1923 roku"
                  className="h-32 sm:h-40 w-auto rounded border border-[#d4a054]/40 shadow-2xl object-contain mb-4"
                />
              ) : (
                <div className="h-36 w-64 rounded border-2 border-[#d4a054]/40 bg-[#231b12] flex items-center justify-center font-serif text-2xl font-bold text-[#f0c878] mb-4">
                  10 000 000 MKP
                </div>
              )}
            </div>

            {/* Live conversion counter while dragging */}
            <div className="mt-2 grid grid-cols-2 gap-3 w-full max-w-md rounded-xl border border-white/10 bg-white/[0.03] p-3 font-mono text-xs">
              <div>
                <p className="text-[10px] uppercase text-[#c2b7a6]">Pozostało papieru PKKP</p>
                <p className="text-base sm:text-lg font-bold text-red-300 mt-0.5">
                  {liveRemainingMkpMillions.toLocaleString("pl-PL")} mln mkp
                </p>
              </div>
              <div className="border-l border-white/10 pl-3">
                <p className="text-[10px] uppercase text-[#4ecdc4]">Należne nowe Złote</p>
                <p className="text-base sm:text-lg font-bold text-[#f0c878] mt-0.5">
                  {liveMintedZloty.toLocaleString("pl-PL")} zł
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div
            className="w-full flex flex-col items-center text-center animate-fadeIn"
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
              const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -18;
              setTilt({ x: ny, y: nx });
            }}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          >
            {/* Side-by-side: 28 IV 1924 Bank Polski Note + Flippable 1924 "Żniwiarka" Silver Coin */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              {/* Circular Flippable 2 Złote 1924 Coin */}
              <div className="flex flex-col items-center gap-2.5">
                <div
                  className="relative h-44 w-44 sm:h-48 sm:w-48 rounded-full silver-glow border-2 border-slate-200/70 bg-radial from-slate-800 to-[#09080b] p-1.5 flex items-center justify-center shadow-[0_0_70px_rgba(226,232,240,0.3)] transition-transform duration-150"
                  style={{
                    transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                  }}
                >
                  <img
                    src={coinSide === "rewers" ? zloty1924RewersImage : zloty1924AwersImage}
                    alt={
                      coinSide === "rewers"
                        ? "Srebrna moneta 2 złote z rocznikiem 1924 — rewers Żniwiarka (proj. Tadeusz Breyer)"
                        : "Srebrna moneta 2 złote z rocznikiem 1924 — awers Orzeł (proj. Edmund Bartłomiejczyk)"
                    }
                    className="h-full w-full object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.8)]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.windCrown();
                    setCoinSide((s) => (s === "rewers" ? "awers" : "rewers"));
                  }}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-slate-300/35 bg-white/5 px-4 py-2 text-[11px] font-mono text-slate-200 hover:border-[#f0c878] hover:text-[#f0c878] transition cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3 flex-shrink-0" />
                  <span>
                    Odwróć monetę ({coinSide === "rewers" ? "pokaż Orła" : "pokaż Żniwiarkę"})
                  </span>
                </button>
              </div>

              {/* 28 IV 1924 Bank Polski 1 Złoty Note */}
              {zloty1924NoteImage && (
                <div className="flex flex-col items-center gap-2">
                  <img
                    src={zloty1924NoteImage}
                    alt="Bilet Banku Polskiego 1 złoty z datą 1919 r. wydawany w kasach od 28 kwietnia 1924 r."
                    className="h-40 sm:h-44 w-auto rounded-lg border border-[#d4a054]/45 shadow-xl object-contain bg-black"
                  />
                  <span className="text-[10.5px] font-mono text-[#c2b7a6]">
                    Bilet 1 zł w kasach od 28 IV 1924 r.
                  </span>
                </div>
              )}
            </div>

            <div className="mt-5 space-y-1.5 max-w-xl">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#4ecdc4]">
                Parytet złoty Rzeczypospolitej · Równy frankowi szwajcarskiemu
              </p>
              <p
                className="text-2xl sm:text-3xl font-bold text-white"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {isFeminine ? "Ocaliłaś" : "Ocaliłeś"} {convertedZloty} nowych złotych (równowartość{" "}
                {pureGoldGrams} g czystego złota)
              </p>
              <p className="text-xs text-[#c2b7a6] leading-relaxed">
                Kurs stały z 28 IV 1924 r.:{" "}
                <span className="font-mono text-slate-200">
                  1 zł = 9/31 g Au (0,2903 g) · 1 USD = 5,18 zł
                </span>
                . W kwietniu kasy wydawały bilety Banku Polskiego (druk 1919), a srebrne dwuzłotówki
                „Żniwiarka” z rocznikiem 1924 dotarły z mennicy paryskiej do obiegu na początku 1925 r.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Tactile Mint Press Slider */}
      {!minted ? (
        <div className="mt-6 max-w-xl mx-auto">
          <div className="flex justify-between text-xs font-mono text-[#f0c878] mb-2">
            <span>PRZECIĄGNIJ DŹWIGNIĘ WYMIANY DO KOŃCA ➔</span>
            <span>{sliderVal}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderVal}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            onPointerUp={handleSliderRelease}
            onTouchEnd={handleSliderRelease}
            aria-label="Dźwignia wymiany walutowej — 1 800 000 marek polskich za 1 złotego"
            className="w-full min-h-[44px] h-11 rounded-lg appearance-none bg-[#241c14] accent-[#f0c878] cursor-ew-resize border border-[#d4a054]/45 px-2"
          />
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() => handleSliderChange(100)}
              className="min-h-[44px] px-4 text-xs font-mono text-[#c2b7a6] hover:text-[#f0c878] underline underline-offset-4 cursor-pointer"
            >
              Lub zatwierdź wymianę jednym dotknięciem
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onMinted}
            className="min-h-[52px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-7 py-4 text-sm sm:text-base font-bold text-[#090706] shadow-xl hover:brightness-110 transition cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>Odbierz Świadectwo Skarbowe i porównaj swój portfel z 2026 r.</span>
          </button>
        </div>
      )}
    </div>
  );
}
