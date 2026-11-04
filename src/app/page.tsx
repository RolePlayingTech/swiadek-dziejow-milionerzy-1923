"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ARCHIVAL_ASSETS,
  GRABSKI_LEVERS_1924,
  INFLATION_TIMELINE,
  PERSONAS_1923,
  PersonaId,
  REFORM_PARITY_1924,
  STREET_DILEMMAS_1923,
  StreetDilemmaOption,
  YOU_DRAW_CURVE_POINTS,
  resolveSurvivalArchetype,
} from "@/data/warsaw1923Data";
import { soundEngine } from "@/engine/soundEngine";
import ChronometerCanvas from "@/components/ChronometerCanvas";
import GuillocheRosette from "@/components/GuillocheRosette";
import SwiadekCompanionBar from "@/components/SwiadekCompanionBar";
import YouDrawCurveStage from "@/components/YouDrawCurveStage";
import CafeBillWidget from "@/components/CafeBillWidget";
import MintGuillotineClimax from "@/components/MintGuillotineClimax";
import CertificateGenerator from "@/components/CertificateGenerator";
import WalletMirror2026 from "@/components/WalletMirror2026";
import SourcesAndMythsDrawer, {
  SourcesAndMythsContent,
} from "@/components/SourcesAndMythsDrawer";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Landmark,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";

type StageId = "intro" | "youdraw" | "street" | "freeze" | "grabski" | "finale";

interface CommunityStatsResponse {
  totalRuns: number;
  totalBankPolskiShares: number;
  avgSavedPct: number | null;
  avgGuessedBreadMkp: number | null;
  pkoTrapRatePct: number | null;
  personaCounts: Record<string, number>;
  savedBuckets: number[];
}

const STAGE_ORDER: { id: StageId; shortLabel: string; stepNum: string }[] = [
  { id: "intro", shortLabel: "Gabinet 1923", stepNum: "01" },
  { id: "youdraw", shortLabel: "Test Intuicji", stepNum: "02" },
  { id: "street", shortLabel: "Ulica 1923", stepNum: "03" },
  { id: "freeze", shortLabel: "19 XII 1923", stepNum: "04" },
  { id: "grabski", shortLabel: "Reforma 1924", stepNum: "05" },
  { id: "finale", shortLabel: "Lustro 2026", stepNum: "06" },
];

const DILEMMA_SCENES: Record<string, { src: string; label: string }> = {
  "october-payday-gate": {
    src: "/milionerzy-1923/scenes/scene-warsaw-bread-1923.jpg",
    label: "Rekonstrukcja wizualna: Świadek Dziejów przed warszawską piekarnią jesienią 1923 r.",
  },
  "mala-ziemianska-and-loan": {
    src: "/milionerzy-1923/scenes/scene-ziemianska-1923.jpg",
    label: "Rekonstrukcja wizualna: Świadek Dziejów w kawiarni „Mała Ziemiańska” przy ul. Mazowieckiej 12.",
  },
  "bloody-tuesday-november-strike": {
    src: "/milionerzy-1923/scenes/scene-railway-strike-1923.jpg",
    label: "Rekonstrukcja wizualna: Świadek Dziejów na peronie zmilitaryzowanej kolei w listopadzie 1923 r.",
  },
  "december-10m-note-and-turning-point": {
    src: "/milionerzy-1923/scenes/scene-desk-chronometer.jpg",
    label: "Rekonstrukcja wizualna: Gabinet Świadka Dziejów z chronometrem i plikami marek PKKP.",
  },
};

function IncomingChallengeBanner() {
  const searchParams = useSearchParams();
  const challengedSaved = searchParams.get("s");
  const challengedZloty = searchParams.get("zl");
  const challengedArch = searchParams.get("a");

  if (!challengedSaved) return null;

  const safeSaved = Math.max(0, Math.min(130, Number(challengedSaved) || 0));
  const safeZl = Math.max(0, Math.min(50000, Number(challengedZloty) || 0));

  return (
    <div className="bg-gradient-to-r from-[#261a0b] via-[#1c140b] to-[#261a0b] border-b border-[#f0c878]/35 px-4 py-2.5 text-center text-xs sm:text-sm">
      <span className="inline-flex flex-wrap items-center justify-center gap-2 text-[#f3ede2]">
        <Award className="w-4 h-4 text-[#f0c878]" />
        <span>
          Wyzwanie historyczne: Twój znajomy ocalił{" "}
          <strong className="font-mono text-[#f0c878]">{safeSaved}% siły nabywczej</strong>
          {safeZl > 0 ? ` (${safeZl} srebrnych złotych z 1924 r.)` : ""}
          {challengedArch ? ` jako „${challengedArch.slice(0, 48)}”` : ""}. Sprawdź, czy pobijesz ten
          wynik!
        </span>
      </span>
    </div>
  );
}

export default function Milionerzy1923Experience() {
  const [stage, setStage] = useState<StageId>("intro");
  const [personaId, setPersonaId] = useState<PersonaId>("slusarz");
  const [muted, setMuted] = useState<boolean>(false);
  const [enableWatchTicks, setEnableWatchTicks] = useState<boolean>(false);
  const [calmReadingMode, setCalmReadingMode] = useState<boolean>(false);

  // Sources & Myths modal state
  const [sourcesOpen, setSourcesOpen] = useState<boolean>(false);
  const [sourcesTab, setSourcesTab] = useState<"mity" | "dokumenty" | "licencje">("mity");

  // Interactive 1918–1924 Timeline Scrubber index
  const [timelineIdx, setTimelineIdx] = useState<number>(7); // XI 1923 default

  // Stage 1: Intuition curve result
  const [curveRevealed, setCurveRevealed] = useState<boolean>(false);
  const [guessedJan1924BreadMkp, setGuessedJan1924BreadMkp] = useState<number>(60_000);
  const [intuitionErrorFactor, setIntuitionErrorFactor] = useState<number>(11.9);

  // Stage 2: Street dilemmas state
  const [dilemmaIndex, setDilemmaIndex] = useState<number>(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, StreetDilemmaOption>>({});
  const [purchasingPowerPct, setPurchasingPowerPct] = useState<number>(100);
  const [hesitationLossOnStep, setHesitationLossOnStep] = useState<number>(0);
  const [chosePkoTrap, setChosePkoTrap] = useState<boolean>(false);

  // Stage 3: Time freeze state
  const [isTimeFrozen, setIsTimeFrozen] = useState<boolean>(false);

  // Stage 4: Grabski levers & Bank Polski shares
  const [activatedLevers, setActivatedLevers] = useState<Record<string, boolean>>({});
  const [subscribedShares, setSubscribedShares] = useState<number>(2);

  // Stage 5: Community ledger telemetry
  const [communityStats, setCommunityStats] = useState<CommunityStatsResponse | null>(null);
  const hasSubmittedRunRef = useRef<boolean>(false);

  const currentPersona = useMemo(
    () => PERSONAS_1923.find((p) => p.id === personaId) ?? PERSONAS_1923[0],
    [personaId]
  );

  // Fetch initial community stats
  useEffect(() => {
    fetch("/milionerzy-1923/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setCommunityStats(data as CommunityStatsResponse);
      })
      .catch(() => {});
  }, []);

  // Scroll smoothly to top on stage transition
  const goToStage = useCallback((next: StageId, voiceTrack?: string) => {
    setStage(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (voiceTrack) {
      soundEngine.playVoiceover(voiceTrack);
    } else {
      soundEngine.stopVoiceover();
    }
  }, []);

  // Hesitation purchasing-power melt during active Street Dilemma (unless calmReadingMode or already answered)
  const currentDilemma = STREET_DILEMMAS_1923[dilemmaIndex] ?? STREET_DILEMMAS_1923[0];
  const currentChosenOption = selectedOptions[currentDilemma.id] ?? null;

  useEffect(() => {
    setHesitationLossOnStep(0);
  }, [dilemmaIndex, stage]);

  useEffect(() => {
    if (stage !== "street" || calmReadingMode || currentChosenOption) return;
    const timer = setInterval(() => {
      setHesitationLossOnStep((prev) => {
        if (prev >= 4) return prev;
        setPurchasingPowerPct((pp) => Math.max(8, pp - 1));
        return prev + 1;
      });
    }, 6500);
    return () => clearInterval(timer);
  }, [stage, calmReadingMode, currentChosenOption]);

  // Submit completed run once upon entering Finale
  useEffect(() => {
    if (stage !== "finale" || hasSubmittedRunRef.current) return;
    hasSubmittedRunRef.current = true;
    const arch = resolveSurvivalArchetype(purchasingPowerPct);

    fetch("/milionerzy-1923/api/stats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        personaId,
        savedPurchasingPowerPct: Math.round(purchasingPowerPct),
        guessedJan1924BreadMkp,
        chosePkoTrap,
        subscribedShares,
        archetype: arch.title,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res && typeof res.totalRuns === "number") {
          setCommunityStats((prev) => ({
            totalRuns: res.totalRuns,
            totalBankPolskiShares: res.totalBankPolskiShares,
            avgSavedPct: res.avgSavedPct,
            avgGuessedBreadMkp: prev?.avgGuessedBreadMkp ?? guessedJan1924BreadMkp,
            pkoTrapRatePct: prev?.pkoTrapRatePct ?? (chosePkoTrap ? 100 : 0),
            personaCounts: prev?.personaCounts ?? { [personaId]: 1 },
            savedBuckets: res.savedBuckets ?? prev?.savedBuckets ?? [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          }));
        }
      })
      .catch(() => {});
  }, [stage, personaId, purchasingPowerPct, guessedJan1924BreadMkp, chosePkoTrap, subscribedShares]);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.windCrown();
    }
  };

  const handleChooseOption = (opt: StreetDilemmaOption) => {
    if (currentChosenOption) return;
    soundEngine.teletypeBurst(opt.purchasingPowerMultiplier >= 1);
    if (opt.isPkoTrap) {
      setChosePkoTrap(true);
    }
    setPurchasingPowerPct((prev) =>
      Math.max(8, Math.min(128, Math.round(prev * opt.purchasingPowerMultiplier)))
    );
    setSelectedOptions((prev) => ({
      ...prev,
      [currentDilemma.id]: opt,
    }));
  };

  const handleNextDilemma = () => {
    if (dilemmaIndex < STREET_DILEMMAS_1923.length - 1) {
      soundEngine.windCrown();
      setDilemmaIndex((i) => i + 1);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      setIsTimeFrozen(false);
      goToStage("freeze", "/milionerzy-1923/audio/swiadek-04-stop-time.mp3");
    }
  };

  const handleFreezeWatch = () => {
    soundEngine.freezeTime();
    setIsTimeFrozen(true);
  };

  const handleToggleGrabskiLever = (id: string) => {
    soundEngine.heavyLever();
    setActivatedLevers((prev) => {
      const next = { ...prev, [id]: true };
      const allThree = GRABSKI_LEVERS_1924.every((l) => next[l.id]);
      if (allThree && !GRABSKI_LEVERS_1924.every((l) => prev[l.id])) {
        soundEngine.playVoiceover("/milionerzy-1923/audio/swiadek-05-zloty-climax.mp3");
      }
      return next;
    });
  };

  const handleResetSimulation = () => {
    soundEngine.windCrown();
    setDilemmaIndex(0);
    setSelectedOptions({});
    setPurchasingPowerPct(100);
    setChosePkoTrap(false);
    setIsTimeFrozen(false);
    setActivatedLevers({});
    hasSubmittedRunRef.current = false;
    goToStage("intro", "/milionerzy-1923/audio/swiadek-01-intro.mp3");
  };

  const stabilizationPct = useMemo(() => {
    return GRABSKI_LEVERS_1924.reduce(
      (acc, l) => acc + (activatedLevers[l.id] ? l.stabilizationWeightPct : 0),
      0
    );
  }, [activatedLevers]);

  const allLeversActive = stabilizationPct >= 100;

  // Compute April 1924 conversion values aligned with real post-stabilization purchasing power:
  // 100% preserved monthly salary corresponds to persona.payJun1924Zloty (e.g., 220 zł = 396M mkp at 1,800,000 : 1)
  const savedMkpApril1924Millions = useMemo(() => {
    const zlotyBase = currentPersona.payJun1924Zloty * (purchasingPowerPct / 100);
    return Math.max(22, Math.round((zlotyBase * REFORM_PARITY_1924.mkpPerZloty) / 1_000_000));
  }, [currentPersona, purchasingPowerPct]);

  const convertedZloty1924 = useMemo(() => {
    return Math.max(12, Math.round((savedMkpApril1924Millions * 1_000_000) / REFORM_PARITY_1924.mkpPerZloty));
  }, [savedMkpApril1924Millions]);

  const goldGrams1924 = useMemo(
    () => Number((convertedZloty1924 * REFORM_PARITY_1924.pureGoldGramsPerZloty).toFixed(1)),
    [convertedZloty1924]
  );

  const modernGoldPlnEquivalent = useMemo(
    () => Math.round(goldGrams1924 * REFORM_PARITY_1924.goldGramPln2026Approx),
    [goldGrams1924]
  );

  const survivalArchetype = useMemo(
    () => resolveSurvivalArchetype(purchasingPowerPct),
    [purchasingPowerPct]
  );

  const percentileBeat = useMemo(() => {
    if (
      communityStats &&
      Array.isArray(communityStats.savedBuckets) &&
      communityStats.totalRuns >= 3
    ) {
      const myBucket = Math.min(9, Math.max(0, Math.floor(Math.min(99, purchasingPowerPct) / 10)));
      let lowerCount = 0;
      for (let i = 0; i < myBucket; i++) {
        lowerCount += communityStats.savedBuckets[i] ?? 0;
      }
      lowerCount += (communityStats.savedBuckets[myBucket] ?? 0) * 0.5;
      return Math.max(8, Math.min(98, Math.round((lowerCount / communityStats.totalRuns) * 100)));
    }
    return Math.max(12, Math.min(96, Math.round(purchasingPowerPct * 0.84)));
  }, [communityStats, purchasingPowerPct]);

  // Dynamic Chronometer parameters per stage
  const watchStatus = useMemo(() => {
    if (stage === "intro") {
      return { bpm: 68, mode: "calm" as const, label: "X 1923 · WARSZAWA" };
    }
    if (stage === "youdraw") {
      return { bpm: 96, mode: "calm" as const, label: "V 1923 → I 1924" };
    }
    if (stage === "street") {
      const bpms = [136, 168, 204, 232];
      return {
        bpm: bpms[dilemmaIndex] ?? 180,
        mode: "fever" as const,
        label: `GORĄCZKA · KROK ${dilemmaIndex + 1}/4`,
      };
    }
    if (stage === "freeze") {
      return isTimeFrozen
        ? { bpm: 0, mode: "frozen" as const, label: "19 XII 1923 · STOP" }
        : { bpm: 238, mode: "fever" as const, label: "19 XII 1923 · ALARM" };
    }
    if (stage === "grabski") {
      if (allLeversActive) {
        return { bpm: 60, mode: "silver" as const, label: "28 IV 1924 · 1 ZŁ" };
      }
      return {
        bpm: Math.max(64, 150 - stabilizationPct),
        mode: stabilizationPct >= 60 ? ("calm" as const) : ("fever" as const),
        label: `STABILIZACJA ${stabilizationPct}%`,
      };
    }
    return { bpm: 60, mode: "silver" as const, label: "1924 ⇄ 2026" };
  }, [stage, dilemmaIndex, isTimeFrozen, allLeversActive, stabilizationPct]);

  const activeTimelinePoint = INFLATION_TIMELINE[timelineIdx] ?? INFLATION_TIMELINE[7];

  return (
    <div className="min-h-screen flex flex-col bg-[#08070a] text-[#f3ede2]">
      {/* Incoming social challenge banner */}
      <Suspense fallback={null}>
        <IncomingChallengeBanner />
      </Suspense>

      {/* Sticky Top HUD */}
      <header className="sticky top-0 z-40 border-b border-[#d4a054]/25 bg-[#08070a]/92 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          {/* Brand + Back to Portal */}
          <div className="flex items-center gap-3">
            <a
              href="https://swiadek-dziejow.pl"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-mono text-[#d4a054] hover:border-[#f0c878]/50 hover:text-[#f0c878] transition"
              title="Wróć do strony głównej Świadek Dziejów"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Świadek Dziejów</span>
            </a>

            <div>
              <p className="text-xs sm:text-sm font-bold tracking-wide text-[#f3ede2]" style={{ fontFamily: "var(--font-serif)" }}>
                Milionerzy bez Chleba{" "}
                <span className="text-[#d4a054] font-mono text-[11px] font-normal">1923–1924</span>
              </p>
            </div>
          </div>

          {/* Stage Navigation Pills */}
          <nav
            aria-label="Etapy doświadczenia"
            className="hidden xl:flex items-center gap-1 rounded-xl border border-white/10 bg-[#120e0b] p-1"
          >
            {STAGE_ORDER.map((st) => {
              const active = stage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => goToStage(st.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-mono transition cursor-pointer ${
                    active
                      ? "bg-[#d4a054] text-[#090706] font-bold"
                      : "text-[#b5aa99] hover:text-white"
                  }`}
                >
                  <span className="opacity-65 mr-1">{st.stepNum}</span>
                  {st.shortLabel}
                </button>
              );
            })}
          </nav>

          {/* Right HUD Actions: Sources + Watch Tick + Mute */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setSourcesTab("mity");
                setSourcesOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4a054]/40 bg-[#d4a054]/10 px-2.5 sm:px-3 py-1.5 text-[11px] font-mono text-[#f0c878] hover:bg-[#d4a054]/20 transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Skąd to wiemy?</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.init();
                setEnableWatchTicks((t) => !t);
              }}
              className={`hidden sm:inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-mono transition cursor-pointer ${
                enableWatchTicks && !muted
                  ? "border-[#4ecdc4]/50 bg-[#4ecdc4]/15 text-[#7ee8e0]"
                  : "border-white/10 bg-white/5 text-[#9b9081] hover:text-white"
              }`}
              title="Włącz lub wyłącz mechaniczne tykanie wychwytu chronometru"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Tykanie</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-mono transition cursor-pointer ${
                muted
                  ? "border-red-500/40 bg-red-950/30 text-red-300"
                  : "border-white/15 bg-white/5 text-[#f3ede2] hover:border-[#d4a054]/50"
              }`}
              aria-label={muted ? "Włącz dźwięk i głos" : "Wycisz dźwięk i głos"}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#f0c878]" />}
              <span className="hidden md:inline">{muted ? "Wyciszono" : "Głos i SFX"}</span>
            </button>
          </div>
        </div>

        {/* Mobile compact stage progress strip */}
        <div className="xl:hidden flex items-center gap-1 overflow-x-auto px-3 pb-2 text-[10px] font-mono">
          {STAGE_ORDER.map((st) => {
            const active = stage === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => goToStage(st.id)}
                className={`flex-shrink-0 rounded-md px-2 py-1 transition cursor-pointer ${
                  active
                    ? "bg-[#d4a054] text-[#090706] font-bold"
                    : "bg-white/5 text-[#9b9081]"
                }`}
              >
                {st.stepNum} {st.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Authentic 1923–1924 Warsaw Stock Exchange Teletype Strip */}
        <div className="overflow-hidden border-t border-white/5 bg-[#0d0a08] py-1 text-[10px] font-mono text-[#9b9081]">
          <div className="ticker-animate gap-8 px-4">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-8 whitespace-nowrap">
                <span>
                  CEDUŁA GIEŁDY PIENIĘŻNEJ W WARSZAWIE (DANE GUS) · XI 1918:{" "}
                  <strong className="text-[#d6cec2]">1 USD = 8 mkp</strong>
                </span>
                <span>
                  V 1923: <strong className="text-[#d6cec2]">1 USD = 52 875 mkp</strong> (chleb 3 128 mkp)
                </span>
                <span>
                  X 1923: <strong className="text-amber-300">1 USD = 1 612 000 mkp</strong> (+187,5% m/m!)
                </span>
                <span>
                  XI 1923: <strong className="text-orange-400">1 USD = 3 535 000 mkp</strong> (strajk powszechny)
                </span>
                <span>
                  31 XII 1923: <strong className="text-red-400">1 USD = 6 375 000 mkp</strong> (banknot 10 mln mkp)
                </span>
                <span>
                  8 I 1924 SZCZYT URZĘDOWY:{" "}
                  <strong className="text-red-400">1 USD = 10 125 000 mkp</strong> (chleb 716 000 mkp)
                </span>
                <span>
                  28 IV 1924 REFORMA GRABSKIEGO:{" "}
                  <strong className="text-[#4ecdc4]">1 ZŁ = 1 800 000 MKP = 0,2903 g Au · 1 USD = 5,18 ZŁ</strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-8">
        {/* =====================================================================
            ACT 0: INTRO — GABINET ŚWIADKA DZIEJÓW & WYBÓR TOŻSAMOŚCI 1923
           ===================================================================== */}
        {stage === "intro" && (
          <div className="space-y-8">
            {/* Hero Archival Card */}
            <section className="archival-frame relative overflow-hidden rounded-3xl bg-[#110d0a]">
              {/* Background Scene Image with dark cinematic gradient */}
              <div className="absolute inset-0">
                <img
                  src="/milionerzy-1923/scenes/scene-desk-chronometer.jpg"
                  alt="Świadek Dziejów nad mosiężnym chronometrem i banknotami marek polskich z 1923 roku"
                  className="h-full w-full object-cover object-center opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#090706] via-[#0d0a08]/90 to-[#090706]/75" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090706] via-transparent to-[#090706]/60" />
              </div>

              <GuillocheRosette
                size={340}
                className="pointer-events-none absolute -right-20 -bottom-20 opacity-40"
              />

              <div className="relative z-10 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#d4a054]/45 bg-[#d4a054]/10 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.22em] text-[#f0c878]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Interaktywne Śledztwo i Symulacja · Warszawa 1923–1924</span>
                  </div>

                  <h1
                    className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.06] text-[#f3ede2]"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    Milionerzy <span className="text-[#f0c878]">bez Chleba</span>
                  </h1>

                  <p className="text-base sm:text-lg text-[#d6cec2] leading-relaxed max-w-2xl">
                    Jesienią 1923 roku każdy warszawiak nosił w kieszeni{" "}
                    <strong className="text-[#f0c878]">miliony marek polskich</strong> — a mimo to
                    kelner w „Małej Ziemiańskiej” podbijał cenę zanim dopiłeś kawę, a książeczka PKO
                    zamieniała dorobek życia w pył. Cofnij mój mosiężny chronometr o sto dwa lata:
                    sprawdź swoją intuicję na prawdziwych tabelach GUS, przetrwaj cztery tygodnie
                    gorączki <strong className="font-mono text-red-400">35 715%</strong> i własnoręcznie
                    wykuj srebrnego Złotego z 1924 roku.
                  </p>

                  {/* 3 Quick Proof Badges */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div className="rounded-xl border border-white/10 bg-black/45 p-3">
                      <p className="text-[10px] font-mono uppercase tracking-wider text-[#b5aa99]">
                        Szczyt 8 I 1924 (GUS)
                      </p>
                      <p className="text-lg font-mono font-bold text-red-400 mt-0.5">
                        10 125 000 mkp
                      </p>
                      <p className="text-[11px] text-[#9b9081]">za 1 dolara USA w Warszawie</p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-black/45 p-3">
                      <p className="text-[10px] font-mono uppercase tracking-wider text-[#b5aa99]">
                        Skok 1 kg chleba
                      </p>
                      <p className="text-lg font-mono font-bold text-[#f0c878] mt-0.5">
                        3 128 → 716 000
                      </p>
                      <p className="text-[11px] text-[#9b9081]">marek w 8 miesięcy (V 23 – I 24)</p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-black/45 p-3">
                      <p className="text-[10px] font-mono uppercase tracking-wider text-[#b5aa99]">
                        Gilotyna 28 IV 1924
                      </p>
                      <p className="text-lg font-mono font-bold text-[#4ecdc4] mt-0.5">
                        1 800 000 : 1
                      </p>
                      <p className="text-[11px] text-[#9b9081]">1 złoty = 0,2903 g złota</p>
                    </div>
                  </div>
                </div>

                {/* Interactive Pocket Watch on Right */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center">
                  <div className="rounded-3xl border border-[#d4a054]/30 bg-[#0b0907]/85 p-5 sm:p-6 brass-glow flex flex-col items-center">
                    <ChronometerCanvas
                      bpm={watchStatus.bpm}
                      mode={watchStatus.mode}
                      dateLabel={watchStatus.label}
                      size={220}
                      enableAudioTicks={enableWatchTicks && !muted}
                      crownLabel="Nakręć Chronometr → Start"
                      crownPulse
                      onCrownAction={() => {
                        soundEngine.windCrown();
                        setCurveRevealed(false);
                        goToStage("youdraw");
                      }}
                    />
                    <p className="mt-3 text-center text-[11px] text-[#b5aa99] max-w-[240px]">
                      Kliknij koronkę zegarka lub wybierz poniżej swoją warszawską tożsamość z 1923 r.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Świadek Dziejów Voice + Epistemic Bar */}
            <SwiadekCompanionBar
              contextLabel="Gabinet Archiwalny · Wprowadzenie głosowe"
              epistemicType="rekonstrukcja"
              audioSrc="/milionerzy-1923/audio/swiadek-01-intro.mp3"
              quote="Trzymałem ten dziesięciomilionowy banknot na Marszałkowskiej jesienią 1923 roku. Rano był wart parę podzelowanych butów. Wieczorem — już tylko bochenek żytniego chleba. Dotknij koronki mojego zegarka. Cofamy czas."
              sourceCitation="PKKP emisja 10 000 000 mkp z 20 XI 1923 r.; notowania GUS Warszawa XI–XII 1923"
              onOpenSources={() => {
                setSourcesTab("dokumenty");
                setSourcesOpen(true);
              }}
            />

            {/* Choose 1 of 4 Authentic 1923 Personas */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#d4a054]">
                    Wybierz swoją rolę w Warszawie (Październik 1923)
                  </span>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#f3ede2] mt-1"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    Czyim portfelem spróbujesz przetrwać jesień 1923 roku?
                  </h2>
                </div>
                <span className="text-xs font-mono text-[#9b9081]">
                  Płace wg tabel GUS i Dziennika Ustaw 1923 r.
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PERSONAS_1923.map((p) => {
                  const selected = p.id === personaId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        soundEngine.windCrown();
                        setPersonaId(p.id);
                      }}
                      className={`text-left rounded-2xl border p-5 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                        selected
                          ? "border-[#f0c878] bg-gradient-to-br from-[#1d150d] to-[#110d0a] shadow-[0_0_35px_rgba(212,160,84,0.2)]"
                          : "border-white/10 bg-[#120e0b]/80 hover:border-[#d4a054]/45"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3
                              className="text-xl font-bold text-[#f3ede2]"
                              style={{ fontFamily: "var(--font-serif)" }}
                            >
                              {p.title}
                            </h3>
                            <p className="text-xs font-mono text-[#d4a054] mt-0.5">{p.subtitle}</p>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase ${
                              selected
                                ? "bg-[#f0c878] text-[#090706] font-bold"
                                : "border border-white/15 text-[#9b9081]"
                            }`}
                          >
                            {selected ? "Wybrano" : "Wybierz"}
                          </span>
                        </div>

                        <p className="text-xs text-[#9b9081] mt-2 font-mono">
                          📍 {p.workplaceAndDistrict}
                        </p>
                        <p className="text-xs sm:text-sm text-[#d6cec2] mt-2.5 leading-relaxed">
                          {p.historicalDescription}
                        </p>
                        {selected && (
                          <p
                            className="mt-2.5 rounded-lg border border-[#d4a054]/25 bg-black/35 p-2.5 text-xs italic text-[#e5dccf]"
                            style={{ fontFamily: "var(--font-serif)" }}
                          >
                            Świadek: „{p.swiadekIntroQuote}”
                          </p>
                        )}
                      </div>

                      <div className="border-t border-white/10 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-[#f0c878]">
                          XI 1923: <strong>{p.payNov1923Mkp.toLocaleString("pl-PL")} mkp</strong>/mies.
                        </span>
                        <span className="text-[#4ecdc4]">
                          VI 1924: <strong>{p.payJun1924Zloty} zł</strong> w kruszcu
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Start Journey CTA + Archival Numismatic Preview */}
              <div className="archival-frame rounded-2xl bg-[#120e0b] p-5 sm:p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <img
                    src={ARCHIVAL_ASSETS.banknot10mln.src}
                    alt={ARCHIVAL_ASSETS.banknot10mln.title}
                    className="h-16 sm:h-20 w-auto rounded border border-[#d4a054]/40 object-contain bg-black"
                  />
                  <div className="text-xs sm:text-sm space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#d4a054]">
                      Autentyczny eksponat z epoki · Domena Publiczna
                    </p>
                    <p className="font-semibold text-[#f3ede2]">
                      Banknot 10 000 000 marek polskich z 20 XI 1923 r.
                    </p>
                    <p className="text-xs text-[#b5aa99]">
                      W grudniu 1923 r. za ten pojedynczy banknot nie mogłeś kupić w Warszawie nawet
                      jednej pary skórzanych butów (29,3 mln mkp)!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.windCrown();
                    setCurveRevealed(false);
                    goToStage("youdraw");
                  }}
                  className="w-full lg:w-auto flex-shrink-0 inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-7 py-4 text-sm sm:text-base font-bold text-[#090706] shadow-xl hover:brightness-110 transition cursor-pointer"
                >
                  <span>Rozpocznij jako {currentPersona.title}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </section>
          </div>
        )}

        {/* =====================================================================
            ACT 1: YOU DRAW IT — TEST INTUICJI + OŚ 1918–1924 GUS
           ===================================================================== */}
        {stage === "youdraw" && (
          <div className="space-y-7">
            <SwiadekCompanionBar
              contextLabel="Krok 1 · Zderzenie Intuicji z Tabelami GUS"
              epistemicType="fakt"
              audioSrc={
                curveRevealed ? "/milionerzy-1923/audio/swiadek-02-youdraw.mp3" : undefined
              }
              quote={
                curveRevealed
                  ? "Widzisz tę czerwoną linię? W osiem miesięcy bochenek chleba zdrożał kilkaset razy, a dolar przebił dziewięć milionów marek. Dokładnie tak samo jak Ty pomylił się każdy, kto wiosną zostawił oszczędności życia na książeczce PKO."
                  : "Zanim wyjdziesz z wypłatą na bruk ulicy Chłodnej, sprawdźmy Twoje wyczucie. W maju 1923 roku bochenek żytniego chleba kosztował w Warszawie 3 128 marek. Jak myślisz — ile zapłacisz za ten sam chleb osiem miesięcy później, w styczniu 1924 roku?"
              }
              sourceCitation="Statystyka Pracy GUS 1923 s. 154; Wiadomości Statystyczne GUS 1924 nr 3 s. 2"
              onOpenSources={() => {
                setSourcesTab("mity");
                setSourcesOpen(true);
              }}
            />

            <YouDrawCurveStage
              points={YOU_DRAW_CURVE_POINTS}
              communityAvgGuess={communityStats?.avgGuessedBreadMkp ?? null}
              onRevealCurve={() => {
                setCurveRevealed(true);
                soundEngine.playVoiceover("/milionerzy-1923/audio/swiadek-02-youdraw.mp3");
              }}
              onComplete={(guess, errFactor) => {
                setGuessedJan1924BreadMkp(guess);
                setIntuitionErrorFactor(errFactor);
                soundEngine.windCrown();
                goToStage("street", "/milionerzy-1923/audio/swiadek-03-ulica.mp3");
              }}
            />

            {/* Interactive 1918–1924 Full GUS Scrubber */}
            <section className="archival-frame rounded-2xl bg-[#120e0b]/95 p-5 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#d4a054]">
                    Suwak Archiwalny GUS · Listopad 1918 – Maj 1924
                  </span>
                  <h3
                    className="text-xl sm:text-2xl font-bold text-[#f3ede2] mt-1"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    Prześwietl dowolny miesiąc: od 8 marek za dolara do reformy Złotego
                  </h3>
                </div>
                <span className="font-mono text-xs text-[#f0c878]">
                  Wybrany punkt: <strong>{activeTimelinePoint.monthLabel}</strong>
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={INFLATION_TIMELINE.length - 1}
                value={timelineIdx}
                onChange={(e) => {
                  soundEngine.tick(0.4);
                  setTimelineIdx(Number(e.target.value));
                }}
                aria-label="Oś czasu cen w Warszawie od listopada 1918 do maja 1924"
                className="w-full h-3 rounded-lg appearance-none bg-[#231b13] accent-[#f0c878] cursor-ew-resize border border-[#d4a054]/30"
              />

              <div className="flex justify-between text-[10px] font-mono text-[#9b9081] overflow-x-auto gap-2">
                {INFLATION_TIMELINE.map((pt, idx) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setTimelineIdx(idx)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${
                      idx === timelineIdx ? "bg-[#d4a054]/25 text-[#f0c878] font-bold" : "hover:text-white"
                    }`}
                  >
                    {pt.shortLabel}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                  <p className="text-[10px] font-mono text-[#9b9081]">1 USD (Giełda)</p>
                  <p className="text-sm sm:text-base font-mono font-bold text-[#f0c878] mt-1">
                    {activeTimelinePoint.postReformZloty
                      ? `${activeTimelinePoint.postReformZloty.usdRateZl} zł`
                      : `${activeTimelinePoint.usdRateMkp.toLocaleString("pl-PL")} mkp`}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                  <p className="text-[10px] font-mono text-[#9b9081]">Chleb żytni 1 kg</p>
                  <p className="text-sm sm:text-base font-mono font-bold text-[#f3ede2] mt-1">
                    {activeTimelinePoint.postReformZloty
                      ? `${activeTimelinePoint.postReformZloty.breadKgZl.toFixed(2)} zł`
                      : `${activeTimelinePoint.breadKgMkp.toLocaleString("pl-PL")} mkp`}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                  <p className="text-[10px] font-mono text-[#9b9081]">Masło 1 kg</p>
                  <p className="text-sm sm:text-base font-mono font-bold text-[#f3ede2] mt-1">
                    {activeTimelinePoint.postReformZloty
                      ? `${activeTimelinePoint.postReformZloty.butterKgZl.toFixed(2)} zł`
                      : `${activeTimelinePoint.butterKgMkp.toLocaleString("pl-PL")} mkp`}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                  <p className="text-[10px] font-mono text-[#9b9081]">Węgiel 100 kg</p>
                  <p className="text-sm sm:text-base font-mono font-bold text-[#f3ede2] mt-1">
                    {activeTimelinePoint.postReformZloty
                      ? `${activeTimelinePoint.postReformZloty.coal100kgZl.toFixed(2)} zł`
                      : `${activeTimelinePoint.coal100kgMkp.toLocaleString("pl-PL")} mkp`}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                  <p className="text-[10px] font-mono text-[#9b9081]">Buty skórzane</p>
                  <p className="text-sm sm:text-base font-mono font-bold text-[#f3ede2] mt-1">
                    {activeTimelinePoint.postReformZloty
                      ? `${activeTimelinePoint.postReformZloty.shoesPairZl.toFixed(0)} zł`
                      : `${activeTimelinePoint.shoesPairMkp.toLocaleString("pl-PL")} mkp`}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                  <p className="text-[10px] font-mono text-[#9b9081]">Zmiana m/m</p>
                  <p
                    className={`text-sm sm:text-base font-mono font-bold mt-1 ${
                      activeTimelinePoint.monthlyInflationPct < 0 ? "text-[#4ecdc4]" : "text-red-400"
                    }`}
                  >
                    {activeTimelinePoint.monthlyInflationPct > 0 ? "+" : ""}
                    {activeTimelinePoint.monthlyInflationPct}%
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#d4a054]/20 bg-[#0b0907] p-4 text-xs sm:text-sm text-[#d6cec2] space-y-1.5">
                <p>{activeTimelinePoint.historicalNote}</p>
                <p className="text-[11px] font-mono text-[#9b9081]">
                  Metryka GUS: {activeTimelinePoint.primarySource}
                </p>
              </div>
            </section>
          </div>
        )}

        {/* =====================================================================
            ACT 2: STREET DILEMMAS — GORĄCZKA ULICY (PAŹDZIERNIK – GRUDZIEŃ 1923)
           ===================================================================== */}
        {stage === "street" && (
          <div className="space-y-6">
            {/* Top Purchasing Power & Pocket Watch Dashboard */}
            <section className="archival-frame rounded-2xl bg-[#120e0b] p-4 sm:p-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-8 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.2em] text-red-400 font-semibold">
                      <Flame className="w-4 h-4" />
                      Akt I · Ulica Warszawy · Decyzja {dilemmaIndex + 1} z {STREET_DILEMMAS_1923.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setCalmReadingMode((c) => !c)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-mono text-[#b5aa99] hover:text-white cursor-pointer"
                    >
                      {calmReadingMode ? (
                        <>
                          <PlayCircle className="w-3.5 h-3.5 text-[#4ecdc4]" />
                          <span>Tryb spokojnej lektury (włączony)</span>
                        </>
                      ) : (
                        <>
                          <PauseCircle className="w-3.5 h-3.5 text-amber-300" />
                          <span>Zatrzymaj topnienie gotówki</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Purchasing Power Meter */}
                  <div>
                    <div className="flex items-end justify-between mb-1.5">
                      <span className="text-xs sm:text-sm text-[#d6cec2]">
                        Rola: <strong className="text-[#f0c878]">{currentPersona.title}</strong> ·
                        Realna siła nabywcza Twojego portfela:
                      </span>
                      <span
                        className={`font-mono text-2xl sm:text-3xl font-bold ${
                          purchasingPowerPct >= 90
                            ? "text-[#4ecdc4]"
                            : purchasingPowerPct >= 55
                            ? "text-[#f0c878]"
                            : "text-red-400"
                        }`}
                      >
                        {purchasingPowerPct}%
                      </span>
                    </div>

                    <div className="h-3.5 w-full rounded-full bg-white/10 overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          purchasingPowerPct >= 90
                            ? "bg-gradient-to-r from-teal-600 to-[#4ecdc4]"
                            : purchasingPowerPct >= 55
                            ? "bg-gradient-to-r from-[#a16e27] to-[#f0c878]"
                            : "bg-gradient-to-r from-red-800 to-red-400"
                        }`}
                        style={{ width: `${Math.min(100, Math.max(6, purchasingPowerPct))}%` }}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#9b9081]">
                      <span>
                        Kurs dnia: <strong className="text-[#f3ede2]">1 USD = {currentDilemma.usdContextMkp.toLocaleString("pl-PL")} mkp</strong> · 1 kg chleba:{" "}
                        <strong className="text-[#f3ede2]">{currentDilemma.breadContextMkp.toLocaleString("pl-PL")} mkp</strong>
                      </span>
                      {!calmReadingMode && !currentChosenOption && hesitationLossOnStep > 0 && (
                        <span className="text-red-400">
                          Wahanie na ulicy stopiło gotówkę o -{hesitationLossOnStep}%!
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Live Fever Watch */}
                <div className="lg:col-span-4 flex justify-center">
                  <ChronometerCanvas
                    bpm={watchStatus.bpm}
                    mode={watchStatus.mode}
                    dateLabel={watchStatus.label}
                    size={156}
                    enableAudioTicks={enableWatchTicks && !muted}
                  />
                </div>
              </div>
            </section>

            {dilemmaIndex === 0 && !currentChosenOption && (
              <SwiadekCompanionBar
                contextLabel="Gorączka Ulicy · Październik 1923"
                epistemicType="rekonstrukcja"
                audioSrc="/milionerzy-1923/audio/swiadek-03-ulica.mp3"
                quote="Warszawa żyła w gorączce. W dniu wypłaty żony czekały pod bramą fabryki, by biec z walizką papieru do piekarni, zanim sklepikarz przemaluje tablicę. A w Małej Ziemiańskiej kelner podbijał rachunek kopiowym ołówkiem, zanim dopiłeś kawę."
                onOpenSources={() => {
                  setSourcesTab("dokumenty");
                  setSourcesOpen(true);
                }}
              />
            )}

            {/* Main Dilemma Card */}
            <section className="archival-frame rounded-2xl bg-[#120e0b]/95 p-5 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Narrative & Visual Evidence */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#d4a054]">
                    <span>{currentDilemma.dateLabel}</span>
                    <span>·</span>
                    <span className="text-[#b5aa99]">{currentDilemma.locationLabel}</span>
                  </div>

                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#f3ede2]"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {currentDilemma.title}
                  </h2>

                  <p className="text-sm sm:text-base text-[#d6cec2] leading-relaxed">
                    {currentDilemma.historicalLead}
                  </p>

                  {/* If Dilemma 2: Interactive Mała Ziemiańska Café Receipt! */}
                  {currentDilemma.usesCafeBillWidget && (
                    <div className="pt-2">
                      <CafeBillWidget active={!currentChosenOption && !calmReadingMode} />
                    </div>
                  )}

                  {/* Paired Cinematic Scene + Authentic 1923 Archival Scan */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {DILEMMA_SCENES[currentDilemma.id] && (
                      <figure className="rounded-xl border border-white/10 bg-[#090706] overflow-hidden">
                        <div className="relative h-36 sm:h-40 w-full">
                          <img
                            src={DILEMMA_SCENES[currentDilemma.id].src}
                            alt={DILEMMA_SCENES[currentDilemma.id].label}
                            className="h-full w-full object-cover object-top"
                          />
                          <span className="absolute top-2 left-2 rounded bg-black/75 px-2 py-0.5 text-[9px] font-mono uppercase text-[#f0c878] border border-[#d4a054]/40">
                            Scena ze Świadkiem
                          </span>
                        </div>
                        <figcaption className="p-2.5 text-[11px] text-[#9b9081] leading-snug">
                          {DILEMMA_SCENES[currentDilemma.id].label}
                        </figcaption>
                      </figure>
                    )}

                    <figure className="rounded-xl border border-[#d4a054]/25 bg-[#090706] overflow-hidden">
                      <div className="relative h-36 sm:h-40 w-full bg-black flex items-center justify-center">
                        <img
                          src={currentDilemma.archivalImageSrc}
                          alt={currentDilemma.archivalImageCaption}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute top-2 left-2 rounded bg-black/80 px-2 py-0.5 text-[9px] font-mono uppercase text-[#4ecdc4] border border-[#4ecdc4]/40">
                          Oryginał z epoki
                        </span>
                      </div>
                      <figcaption className="p-2.5 text-[11px] text-[#b5aa99] leading-snug">
                        {currentDilemma.archivalImageCaption}
                      </figcaption>
                    </figure>
                  </div>
                </div>

                {/* 3 Historical Choices + Outcome */}
                <div className="lg:col-span-6 space-y-3.5">
                  <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#d4a054]">
                    Twoja decyzja w tej godzinie:
                  </p>

                  {currentDilemma.options.map((opt) => {
                    const isPicked = currentChosenOption?.id === opt.id;
                    const isDisabled = Boolean(currentChosenOption && !isPicked);

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(currentChosenOption)}
                        onClick={() => handleChooseOption(opt)}
                        className={`w-full text-left rounded-xl border p-4 transition-all ${
                          isPicked
                            ? opt.purchasingPowerDeltaPct >= 0
                              ? "border-[#4ecdc4] bg-[#4ecdc4]/10 shadow-lg"
                              : "border-red-400 bg-red-950/25 shadow-lg"
                            : isDisabled
                            ? "border-white/5 bg-white/[0.02] opacity-55"
                            : "border-white/15 bg-[#0b0907] hover:border-[#f0c878]/60 hover:bg-[#19130d] cursor-pointer"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-[#d4a054]">
                            {opt.shortTag}
                          </span>
                          {currentChosenOption && (
                            <span
                              className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                                opt.purchasingPowerDeltaPct >= 0
                                  ? "bg-[#4ecdc4]/20 text-[#7ee8e0]"
                                  : "bg-red-500/20 text-red-300"
                              }`}
                            >
                              {opt.purchasingPowerDeltaPct >= 0 ? "+" : ""}
                              {opt.purchasingPowerDeltaPct}% siły nabywczej
                            </span>
                          )}
                        </div>

                        <p className="text-sm sm:text-base font-bold text-[#f3ede2]">{opt.label}</p>
                        <p className="text-xs text-[#b5aa99] mt-1.5 leading-relaxed">
                          {opt.actionSummary}
                        </p>
                      </button>
                    );
                  })}

                  {/* Immediate Historical Consequence & Primary Source Footnote */}
                  {currentChosenOption && (
                    <div className="mt-4 space-y-4 animate-fadeIn">
                      <div
                        className={`rounded-xl border p-4 ${
                          currentChosenOption.purchasingPowerDeltaPct >= 0
                            ? "border-[#4ecdc4]/40 bg-[#0d1918]"
                            : "border-red-500/40 bg-[#1c0f0e]"
                        }`}
                      >
                        <p className="text-sm sm:text-base font-bold text-[#f3ede2]">
                          Skutek: {currentChosenOption.outcomeHeadline}
                        </p>
                        <p
                          className="text-xs sm:text-sm italic text-[#e5dccf] mt-2 leading-relaxed"
                          style={{ fontFamily: "var(--font-serif)" }}
                        >
                          Świadek Dziejów: „{currentChosenOption.swiadekCommentary}”
                        </p>
                        <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] font-mono text-[#9b9081] leading-relaxed">
                          📚 {currentChosenOption.howDoWeKnowFootnote}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextDilemma}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-6 py-4 text-sm sm:text-base font-bold text-[#090706] shadow-xl hover:brightness-110 transition cursor-pointer"
                      >
                        <span>
                          {dilemmaIndex < STREET_DILEMMAS_1923.length - 1
                            ? `Przejdź do kolejnego tygodnia (${dilemmaIndex + 2}/${STREET_DILEMMAS_1923.length})`
                            : "19 Grudnia 1923: Wejdź w przesilenie państwowe"}
                        </span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* =====================================================================
            ACT 3: CROWN-PRESS TIME FREEZE — 19 GRUDNIA 1923
           ===================================================================== */}
        {stage === "freeze" && (
          <div className="space-y-7">
            <SwiadekCompanionBar
              contextLabel="Przesilenie Państwowe · 19 Grudnia 1923"
              epistemicType="fakt"
              audioSrc="/milionerzy-1923/audio/swiadek-04-stop-time.mp3"
              quote="Dziewiętnasty grudnia 1923 roku. Zatrzymuję zegarek. Liga Narodów oferuje pożyczkę, ale żąda zagranicznych komisarzy nad polskim budżetem. Władysław Grabski mówi: nie. Wchodzisz do jego gabinetu."
              sourceCitation="Dz.U. 1924 nr 4 poz. 28; W. Grabski, Dwa lata pracy u podstaw państwowości naszej"
              onOpenSources={() => {
                setSourcesTab("dokumenty");
                setSourcesOpen(true);
              }}
            />

            <section className="archival-frame rounded-3xl bg-gradient-to-b from-[#14100d] via-[#0c0e12] to-[#090b0e] p-6 sm:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 flex flex-col items-center text-center">
                  <ChronometerCanvas
                    bpm={watchStatus.bpm}
                    mode={watchStatus.mode}
                    dateLabel={watchStatus.label}
                    size={240}
                    enableAudioTicks={enableWatchTicks && !muted}
                    crownLabel={
                      isTimeFrozen
                        ? "Sekunda zatrzymana (0 BPM)"
                        : "Wciśnij koronkę i zatrzymaj czas!"
                    }
                    crownPulse={!isTimeFrozen}
                    onCrownAction={handleFreezeWatch}
                  />
                  {!isTimeFrozen && (
                    <p className="mt-3 text-xs font-mono text-[#f0c878] animate-pulse">
                      ↑ Kliknij tarczę lub koronkę chronometru powyżej
                    </p>
                  )}
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <div className="flex items-start gap-4">
                    <img
                      src={ARCHIVAL_ASSETS.grabskiPortret.src}
                      alt={ARCHIVAL_ASSETS.grabskiPortret.title}
                      className="h-28 sm:h-36 w-auto rounded-xl border border-[#d4a054]/40 object-cover flex-shrink-0 shadow-xl"
                    />
                    <div className="space-y-2">
                      <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#4ecdc4]">
                        Gabinet Pozaparlamentarny · Grudzień 1923 – Styczeń 1924
                      </span>
                      <h2
                        className="text-2xl sm:text-4xl font-bold text-[#f3ede2]"
                        style={{ fontFamily: "var(--font-serif)" }}
                      >
                        Dlaczego Polska stanęła nad przepaścią?
                      </h2>
                      <p className="text-xs sm:text-sm text-[#b5aa99] leading-relaxed">
                        Z ulicznej perspektywy ocaliłeś dotąd{" "}
                        <strong className="font-mono text-[#f0c878]">{purchasingPowerPct}%</strong>{" "}
                        swojej siły nabywczej. Lecz żaden warszawiak nie mógł uratować się sam, dopóki
                        Skarb Państwa łatał ponad 60% budżetu dodrukiem w Polskiej Krajowej Kasie
                        Pożyczkowej.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                    <div className="rounded-xl border border-white/10 bg-black/45 p-4">
                      <p className="font-mono text-[11px] uppercase text-red-400 font-semibold">
                        Pętla Olivery-Tanziego
                      </p>
                      <p className="text-[#d6cec2] mt-1 leading-relaxed">
                        Podatki wymierzone w markach jesienią w chwili wpłaty do kasy skarbowej były
                        warte ułamek procenta — państwo drukowało więc jeszcze szybciej, goniąc własny
                        cień.
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#4ecdc4]/30 bg-[#0d1717] p-4">
                      <p className="font-mono text-[11px] uppercase text-[#4ecdc4] font-semibold">
                        Suwerenny wybór Grabskiego
                      </p>
                      <p className="text-[#d6cec2] mt-1 leading-relaxed">
                        Zamiast oddać polskie koleje i budżet pod polityczny komisariat Ligi Narodów,
                        Grabski zażądał od Sejmu pełnomocnictw i oparł reformę na własnych siłach
                        obywateli RP.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    {!isTimeFrozen ? (
                      <button
                        type="button"
                        onClick={handleFreezeWatch}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4ecdc4] to-teal-300 px-6 py-3.5 text-sm font-bold text-[#071010] shadow-xl hover:brightness-110 transition cursor-pointer"
                      >
                        <Clock className="w-4 h-4" />
                        <span>Zatrzymaj zegarek i otwórz teki Ministra Skarbu</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => goToStage("grabski")}
                        className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-7 py-4 text-sm sm:text-base font-bold text-[#090706] shadow-xl hover:brightness-110 transition cursor-pointer animate-fadeIn"
                      >
                        <Landmark className="w-5 h-5" />
                        <span>Wejdź do Gabinetu Reformy (Styczeń – Kwiecień 1924)</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* =====================================================================
            ACT 4: GRABSKI'S 3 LEVERS & 1,800,000 : 1 MINT GUILLOTINE CLIMAX
           ===================================================================== */}
        {stage === "grabski" && (
          <div className="space-y-8">
            {/* Header + Stabilization Gauge */}
            <section className="archival-frame rounded-2xl bg-[#120e0b] p-5 sm:p-7">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#d4a054]">
                    Akt II · Styczeń – Kwiecień 1924 · Architektura Reformy Walutowej
                  </span>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#f3ede2]"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    Uruchom 3 filary Władysława Grabskiego, aby otworzyć Bank Polski
                  </h2>
                  <p className="text-xs sm:text-sm text-[#b5aa99] leading-relaxed">
                    Sama wymiana banknotów nic by nie dała — bez przecięcia deficytu nowy Złoty spłonąłby
                    w miesiąc. Zatwierdź kolejno trzy historyczne dekrety z wiosny 1924 roku i sprawdź
                    zarówno ich spektakularny efekt, jak i realny koszt społeczny.
                  </p>

                  <div className="pt-1">
                    <div className="flex justify-between text-xs font-mono mb-1.5">
                      <span className="text-[#d4a054]">GOTOWOŚĆ SKARBU DO DENOMINACJI:</span>
                      <span className="font-bold text-[#4ecdc4]">{stabilizationPct}% / 100%</span>
                    </div>
                    <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#d4a054] via-[#4ecdc4] to-slate-200 transition-all duration-500"
                        style={{ width: `${stabilizationPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Scene Bank Polski 1924 (with object-top + clean bottom vignette) */}
                <div className="lg:col-span-5">
                  <div className="relative h-48 sm:h-52 w-full overflow-hidden rounded-2xl border border-[#d4a054]/30">
                    <img
                      src="/milionerzy-1923/scenes/scene-bank-polski-1924.jpg"
                      alt="Świadek Dziejów podczas subskrypcji akcji Banku Polskiego SA wiosną 1924 roku"
                      className="h-full w-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090706] via-[#090706]/35 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                      <div>
                        <span className="text-[9px] font-mono uppercase tracking-wider text-[#f0c878] bg-black/70 px-2 py-0.5 rounded">
                          Wiosna 1924 · Subskrypcja Narodowa
                        </span>
                        <p className="text-xs text-[#f3ede2] font-semibold mt-1">
                          1 000 000 akcji Banku Polskiego SA po 100 zł w złocie i dewizach
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 3 Interactive Decrees / Levers */}
            <div className="grid grid-cols-1 gap-5">
              {GRABSKI_LEVERS_1924.map((lever) => {
                const isEngaged = Boolean(activatedLevers[lever.id]);
                return (
                  <article
                    key={lever.id}
                    className={`archival-frame rounded-2xl p-5 sm:p-7 transition-all ${
                      isEngaged
                        ? "bg-gradient-to-r from-[#0e1918] via-[#121316] to-[#120e0b] border-[#4ecdc4]/45"
                        : "bg-[#120e0b]/95"
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                      <div className="space-y-3 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-[#d4a054]/40 bg-[#d4a054]/10 px-3 py-0.5 text-[11px] font-mono text-[#f0c878]">
                            {lever.dateLabel}
                          </span>
                          <a
                            href={lever.eliPdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-mono text-[#4ecdc4] hover:underline"
                          >
                            <span>{lever.legalActCitation} (oryginalny PDF Sejmu)</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>

                        <h3
                          className="text-xl sm:text-2xl font-bold text-[#f3ede2]"
                          style={{ fontFamily: "var(--font-serif)" }}
                        >
                          {lever.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#b5aa99]">{lever.problemBefore}</p>

                        <div className="rounded-xl border border-white/10 bg-black/35 p-3.5 text-xs sm:text-sm text-[#e5dccf]">
                          <strong className="text-[#f0c878]">Ruch Grabskiego:</strong>{" "}
                          {lever.grabskiAction}
                        </div>

                        {isEngaged && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 animate-fadeIn">
                            <div className="rounded-xl border border-[#4ecdc4]/30 bg-[#4ecdc4]/10 p-3.5 text-xs">
                              <p className="font-mono uppercase text-[#7ee8e0] font-bold mb-1">
                                ✓ Udokumentowany efekt (GUS 1924)
                              </p>
                              <p className="text-[#f3ede2] leading-relaxed">
                                {lever.measurableEffect}
                              </p>
                            </div>
                            <div className="rounded-xl border border-amber-400/30 bg-amber-950/20 p-3.5 text-xs">
                              <p className="font-mono uppercase text-amber-300 font-bold mb-1 flex items-center gap-1">
                                <ShieldAlert className="w-3.5 h-3.5" />
                                Koszt społeczny i gospodarczy
                              </p>
                              <p className="text-[#d6cec2] leading-relaxed">
                                {lever.socialCostNote}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="lg:w-64 flex flex-col justify-between gap-3 flex-shrink-0">
                        {lever.pillarNumber === 3 && (
                          <div className="rounded-xl border border-[#d4a054]/30 bg-[#0b0907] p-3 text-xs">
                            <label
                              htmlFor="shares-range"
                              className="block font-mono text-[10px] uppercase text-[#d4a054] mb-1"
                            >
                              Twoja deklaracja do księgi Banku Polskiego SA:
                            </label>
                            <div className="flex items-center justify-between font-mono font-bold text-[#f0c878] mb-1">
                              <span>{subscribedShares} akcji</span>
                              <span>({subscribedShares * 100} zł w złocie)</span>
                            </div>
                            <input
                              id="shares-range"
                              type="range"
                              min={1}
                              max={10}
                              value={subscribedShares}
                              onChange={(e) => setSubscribedShares(Number(e.target.value))}
                              className="w-full accent-[#f0c878] cursor-ew-resize"
                            />
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleToggleGrabskiLever(lever.id)}
                          disabled={isEngaged}
                          className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-4 text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition ${
                            isEngaged
                              ? "border border-[#4ecdc4]/50 bg-[#4ecdc4]/20 text-[#7ee8e0]"
                              : "bg-gradient-to-r from-[#d4a054] to-[#f0c878] text-[#090706] shadow-lg hover:brightness-110 cursor-pointer"
                          }`}
                        >
                          {isEngaged ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Dekret w mocy (+{lever.stabilizationWeightPct}%)</span>
                            </>
                          ) : (
                            <span>Złóż pieczęć · Filar {lever.pillarNumber}</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Climax Unlocked once all 3 Levers are active */}
            {allLeversActive && (
              <div className="space-y-6 animate-fadeIn">
                <SwiadekCompanionBar
                  contextLabel="28 Kwietnia 1924 · Narodziny Złotego"
                  epistemicType="fakt"
                  audioSrc="/milionerzy-1923/audio/swiadek-05-zloty-climax.mp3"
                  quote="Dwudziesty ósmy kwietnia 1924 roku. Milion osiemset tysięcy marek idzie pod nóż za jednego nowego złotego, równego frankowi szwajcarskiemu. Naród sam wykupił akcje Banku Polskiego własnym złotem i srebrem."
                  sourceCitation="Dz.U. 1924 nr 34 poz. 351 (1 zł = 1 800 000 mkp = 0,2903 g złota)"
                />

                <MintGuillotineClimax
                  savedMkpMillions={savedMkpApril1924Millions}
                  banknote1923Image={ARCHIVAL_ASSETS.banknot10mln.src}
                  zloty1924CoinImage={ARCHIVAL_ASSETS.moneta2zlote.src}
                  onMinted={() => {
                    goToStage("finale", "/milionerzy-1923/audio/swiadek-06-epilog.mp3");
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            ACT 5: FINALE — EPILOG, ŚWIADECTWO PNG, LUSTRO 2026 & ŹRÓDŁA
           ===================================================================== */}
        {stage === "finale" && (
          <div className="space-y-9">
            {/* Epilogue + Verdict */}
            <SwiadekCompanionBar
              contextLabel="Werdykt i Epilog Historyczny (1925 · 1989 · 2026)"
              epistemicType="rekonstrukcja"
              audioSrc="/milionerzy-1923/audio/swiadek-06-epilog.mp3"
              quote={`Grabski ocalił państwo przed chaosem, choć już rok później wojna celna z Niemcami wystawiła złotego na kolejną ciężką próbę. Historia pieniądza nie zna cudów na zawsze — zna tylko cenę zaufania, pracy i odwagi. Byłem przy tym. (${survivalArchetype.swiadekVerdict})`}
              sourceCitation="Rocznik Statystyki RP 1924–1926, GUS; Dz.U. 1924 poz. 351 i 441"
              onOpenSources={() => {
                setSourcesTab("mity");
                setSourcesOpen(true);
              }}
            />

            {/* Honest Historical Aftermath Box (1925 Tariff War & 1989–1995 Echo) */}
            <section className="archival-frame rounded-2xl bg-[#120e0b] p-5 sm:p-7 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#d4a054]">
                    Co wydarzyło się po 28 kwietnia 1924 roku? · Bez lukru i uproszczeń
                  </span>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#f3ede2] mt-1"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    Triumf instytucji, dramat 1925 roku i echo roku 1989
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handleResetSimulation}
                  className="self-start inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-mono text-[#f0c878] hover:border-[#f0c878] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Rozegraj inną rolą z 1923 r.</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm text-[#d6cec2] leading-relaxed">
                <div className="rounded-xl border border-white/10 bg-[#0b0907] p-4 space-y-1.5">
                  <p className="font-mono text-xs uppercase text-[#4ecdc4] font-bold">
                    1924: Natychmiastowy stop gorączki
                  </p>
                  <p>
                    Hiperinflacja zgasła z miesiąca na miesiąc. Niezależny od rządu{" "}
                    <strong>Bank Polski SA</strong> oraz <strong>Złoty</strong> stały się trwałym
                    fundamentem suwerenności gospodarczej II Rzeczypospolitej aż do września 1939 r.
                  </p>
                </div>

                <div className="rounded-xl border border-amber-400/25 bg-[#0b0907] p-4 space-y-1.5">
                  <p className="font-mono text-xs uppercase text-amber-300 font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    1925: Wojna celna i „inflacja bilonowa”
                  </p>
                  <p>
                    Katastrofalny nieurodzaj 1924 r., niemiecko-polska wojna celna z czerwca 1925 r. oraz
                    nadmierna emisja bilonu i biletów zdawkowych przez Skarb zachwiały kursem złotego (do
                    ok. 8,9 zł za USD) i zmusiły Władysława Grabskiego do dymisji w listopadzie 1925 r.,
                    zanim koniunktura ustabilizowała walutę na nowym parytecie w 1927 r.
                  </p>
                </div>

                <div className="rounded-xl border border-[#d4a054]/25 bg-[#0b0907] p-4 space-y-1.5">
                  <p className="font-mono text-xs uppercase text-[#f0c878] font-bold">
                    1989–1995: Druga lekcja Polaków
                  </p>
                  <p>
                    Sześćdziesiąt pięć lat później Polacy znów stali się „milionerami bez pokrycia” przy
                    inflacji <strong>639,6% w 1989 r.</strong> i <strong>585,8% w 1990 r.</strong>,
                    zakończonej denominacją z 1 stycznia 1995 r. (<strong>10 000 PLZ = 1 PLN</strong>) —
                    łagodniejszą aż 180 razy od cięcia Grabskiego!
                  </p>
                </div>
              </div>
            </section>

            {/* Live Server-Persisted Community Ledger */}
            {communityStats && (
              <section className="archival-frame rounded-2xl bg-[#120e0b]/95 p-5 sm:p-7">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#4ecdc4]">
                      <Users className="w-3.5 h-3.5" />
                      Żywa Księga Subskrybentów · Dane zbiorcze czytelników na żywo
                    </span>
                    <h3
                      className="text-xl sm:text-2xl font-bold text-[#f3ede2] mt-1"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      Jak dzisiejsi Polacy poradzili sobie z jesienią 1923 roku?
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-4">
                    <p className="text-[10px] font-mono uppercase text-[#9b9081]">
                      Zapisane przebiegi
                    </p>
                    <p className="text-2xl sm:text-3xl font-mono font-bold text-[#f3ede2] mt-1">
                      {communityStats.totalRuns.toLocaleString("pl-PL")}
                    </p>
                    <p className="text-[11px] text-[#9b9081] mt-0.5">uczestników symulacji</p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-4">
                    <p className="text-[10px] font-mono uppercase text-[#9b9081]">
                      Zadeklarowane akcje BP SA
                    </p>
                    <p className="text-2xl sm:text-3xl font-mono font-bold text-[#f0c878] mt-1">
                      {communityStats.totalBankPolskiShares.toLocaleString("pl-PL")}
                    </p>
                    <p className="text-[11px] text-[#9b9081] mt-0.5">
                      ={(communityStats.totalBankPolskiShares * 100).toLocaleString("pl-PL")} zł w złocie 1924
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-4">
                    <p className="text-[10px] font-mono uppercase text-[#9b9081]">
                      Średnia ocalona siła
                    </p>
                    <p className="text-2xl sm:text-3xl font-mono font-bold text-[#4ecdc4] mt-1">
                      {communityStats.avgSavedPct ?? purchasingPowerPct}%
                    </p>
                    <p className="text-[11px] text-[#9b9081] mt-0.5">
                      Twój wynik: <strong>{purchasingPowerPct}%</strong>
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-4">
                    <p className="text-[10px] font-mono uppercase text-[#9b9081]">
                      Ofiary książeczki PKO
                    </p>
                    <p className="text-2xl sm:text-3xl font-mono font-bold text-red-400 mt-1">
                      {communityStats.pkoTrapRatePct ?? (chosePkoTrap ? 100 : 0)}%
                    </p>
                    <p className="text-[11px] text-[#9b9081] mt-0.5">
                      graczy uległo iluzji nominalnej
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Shareable Treasury Certificate PNG Generator */}
            <CertificateGenerator
              data={{
                personaTitle: currentPersona.title,
                personaId: currentPersona.id,
                savedPct: purchasingPowerPct,
                archetypeTitle: survivalArchetype.title,
                archetypeSubtitle: survivalArchetype.subtitle,
                zloty1924Equivalent: convertedZloty1924,
                goldGrams: goldGrams1924,
                modernPlnGoldValue: modernGoldPlnEquivalent,
                intuitionErrorFactor,
                subscribedShares,
                percentileBeat,
              }}
            />

            {/* Interactive 1923 vs 1924 vs 2026 Personal Wallet & Work-Time Mirror */}
            <WalletMirror2026 initialPersonaId={personaId} />

            {/* Embedded Primary Sources, Myths & Archival Credits */}
            <section className="archival-frame rounded-2xl bg-[#120e0b]/95 p-5 sm:p-8 space-y-5">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#d4a054]">
                  Pełna Dokumentacja Badawcza · „Skąd to wiemy?”
                </span>
                <h3
                  className="text-2xl sm:text-3xl font-bold text-[#f3ede2] mt-1"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  Fakty kontra mity, skany ustaw z 1924 roku i licencje archiwalne
                </h3>
              </div>
              <SourcesAndMythsContent initialTab="mity" />
            </section>
          </div>
        )}
      </main>

      {/* Ecosystem Footer */}
      <footer className="border-t border-white/10 bg-[#060507] py-8 px-4 sm:px-6 text-xs text-[#9b9081]">
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-serif text-sm text-[#f3ede2] font-semibold">
              Świadek Dziejów — „Milionerzy bez Chleba: Gorączka 1923–1924”
            </p>
            <p>
              Dane historyczne: Główny Urząd Statystyczny RP (1923–1925) oraz Dziennik Ustaw RP
              (1923–1924).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
            <a href="https://swiadek-dziejow.pl" className="hover:text-[#f0c878] transition">
              Strona główna
            </a>
            <a
              href="https://swiadek-dziejow.pl/historia-polski/"
              className="hover:text-[#f0c878] transition"
            >
              Oś Historii Polski
            </a>
            <a
              href="https://swiadek-dziejow.pl/historia-technologii/"
              className="hover:text-[#f0c878] transition"
            >
              Drzewo Technologii
            </a>
            <a
              href="https://atlas.swiadek-dziejow.pl"
              className="hover:text-[#f0c878] transition"
            >
              Atlas 3D
            </a>
            <a
              href="https://swiadek-dziejow.pl/artykuly-historyczne"
              className="hover:text-[#f0c878] transition"
            >
              Artykuły
            </a>
            <a
              href="https://www.youtube.com/@SwiadekDziejow"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#d4a054] hover:text-[#f0c878] transition"
            >
              YouTube @SwiadekDziejow ↗
            </a>
          </div>
        </div>
      </footer>

      {/* Global Slide-over / Modal for "Skąd to wiemy?" */}
      <SourcesAndMythsDrawer
        open={sourcesOpen}
        onClose={() => setSourcesOpen(false)}
        initialTab={sourcesTab}
      />
    </div>
  );
}
