"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  decodeChallengeForClient,
  isAllowedPersona,
} from "@/lib/challengeCodec";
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
  Compass,
  ExternalLink,
  Flame,
  Landmark,
  MapPin,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  Wrench,
  Youtube,
} from "lucide-react";
import {
  trackEcoCrossNav,
  trackMilionerzyComplete,
  trackMilionerzyStart,
  trackOutboundYouTubeClick,
} from "@/lib/analytics";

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
  { id: "intro", shortLabel: "Gabinet", stepNum: "01" },
  { id: "youdraw", shortLabel: "Intuicja", stepNum: "02" },
  { id: "street", shortLabel: "Ulica 1923", stepNum: "03" },
  { id: "freeze", shortLabel: "19 XII", stepNum: "04" },
  { id: "grabski", shortLabel: "Reforma", stepNum: "05" },
  { id: "finale", shortLabel: "Lustro 2026", stepNum: "06" },
];

const SESSION_STORAGE_KEY = "swiadek:milionerzy1923:v1";

interface PersistedMilionerzySession {
  v: 1;
  stage: StageId;
  personaId: PersonaId;
  muted: boolean;
  curveRevealed: boolean;
  hasCompletedCurve: boolean;
  guessedJan1924BreadMkp: number;
  intuitionErrorFactor: number;
  dilemmaIndex: number;
  selectedOptionIds: Record<string, string>;
  roleDeltasByDilemma: Record<string, number>;
  purchasingPowerPct: number;
  chosePkoTrap: boolean;
  isTimeFrozen: boolean;
  cabinetChoice: "sovereign" | "league" | null;
  activatedLevers: Record<string, boolean>;
  subscribedShares: number;
}

const DILEMMA_SCENES: Record<string, { src: string; label: string }> = {
  "october-payday-gate": {
    src: "/milionerzy-1923/scenes/scene-warsaw-bread-1923.webp",
    label: "Rekonstrukcja wizualna: Świadek Dziejów przed warszawską piekarnią jesienią 1923 r.",
  },
  "mala-ziemianska-and-loan": {
    src: "/milionerzy-1923/scenes/scene-ziemianska-1923.webp",
    label: "Rekonstrukcja wizualna: Świadek Dziejów w kawiarni „Mała Ziemiańska” przy ul. Mazowieckiej 12.",
  },
  "bloody-tuesday-november-strike": {
    src: "/milionerzy-1923/scenes/scene-railway-strike-1923.webp",
    label: "Rekonstrukcja wizualna: Świadek Dziejów na peronie zmilitaryzowanej kolei w listopadzie 1923 r.",
  },
  "december-10m-note-and-turning-point": {
    src: "/milionerzy-1923/scenes/scene-desk-chronometer.webp",
    label: "Rekonstrukcja wizualna: Gabinet Świadka Dziejów z chronometrem i plikami marek PKKP.",
  },
};

function IncomingChallengeSync({
  onSelectPersona,
}: {
  onSelectPersona: (p: PersonaId) => void;
}) {
  const searchParams = useSearchParams();
  const parsedChallenge = useMemo(
    () => decodeChallengeForClient(searchParams),
    [searchParams]
  );
  const directPersonaParam = searchParams.get("p");
  const targetPersona = parsedChallenge?.p ?? (isAllowedPersona(directPersonaParam) ? directPersonaParam : null);
  const appliedRef = useRef(false);

  useEffect(() => {
    if (appliedRef.current) return;
    if (targetPersona) {
      appliedRef.current = true;
      onSelectPersona(targetPersona);
    }
  }, [targetPersona, onSelectPersona]);

  if (!parsedChallenge) return null;

  return (
    <div className="bg-gradient-to-r from-[#261a0b] via-[#1c140b] to-[#261a0b] border-b border-[#f0c878]/35 px-4 py-2 text-center text-xs sm:text-sm">
      <span className="inline-flex flex-wrap items-center justify-center gap-1.5 text-[#f3ede2]">
        <Award className="w-4 h-4 text-[#f0c878] flex-shrink-0" />
        <span>
          Wyzwanie historyczne:{" "}
          <strong>{parsedChallenge.n ?? "Twój znajomy"}</strong>
          {` (jako ${parsedChallenge.roleLabel})`} zachował(a){" "}
          <strong className="font-mono text-[#f0c878]">{parsedChallenge.s}% siły nabywczej</strong>
          {parsedChallenge.zl > 0 ? ` (${parsedChallenge.zl} zł w parytecie złota 1924)` : ""}
          {` · „${parsedChallenge.archetypeTitle}”`}. Sprawdź, czy pobijesz ten wynik!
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
  const [hasCompletedCurve, setHasCompletedCurve] = useState<boolean>(false);
  const [guessedJan1924BreadMkp, setGuessedJan1924BreadMkp] = useState<number>(60_000);
  const [intuitionErrorFactor, setIntuitionErrorFactor] = useState<number>(11.9);

  // Stage 2: Street dilemmas state
  const [dilemmaIndex, setDilemmaIndex] = useState<number>(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, StreetDilemmaOption>>({});
  const [roleDeltasByDilemma, setRoleDeltasByDilemma] = useState<Record<string, number>>({});
  const [purchasingPowerPct, setPurchasingPowerPct] = useState<number>(100);
  const [hesitationLossOnStep, setHesitationLossOnStep] = useState<number>(0);
  const [cafeStingLoss, setCafeStingLoss] = useState<number>(0);
  const [chosePkoTrap, setChosePkoTrap] = useState<boolean>(false);

  // Stage 3: Time freeze & Sovereign vs League of Nations cabinet choice
  const [isTimeFrozen, setIsTimeFrozen] = useState<boolean>(false);
  const [cabinetChoice, setCabinetChoice] = useState<"sovereign" | "league" | null>(null);

  // Stage 4: Grabski levers & Bank Polski shares
  const [activatedLevers, setActivatedLevers] = useState<Record<string, boolean>>({});
  const [subscribedShares, setSubscribedShares] = useState<number>(2);
  const guillotineRef = useRef<HTMLDivElement | null>(null);

  // Stage 5: Community ledger telemetry
  const [communityStats, setCommunityStats] = useState<CommunityStatsResponse | null>(null);
  const [activeRunId, setActiveRunId] = useState<string>("");
  const [signedShareUrl, setSignedShareUrl] = useState<string | null>(null);
  const hasSubmittedRunRef = useRef<boolean>(false);
  const runIdRef = useRef<string>("");
  const [resumeStage, setResumeStage] = useState<StageId | null>(null);
  const [hydratedSession, setHydratedSession] = useState<boolean>(false);

  const currentPersona = useMemo(
    () => PERSONAS_1923.find((p) => p.id === personaId) ?? PERSONAS_1923[0],
    [personaId]
  );

  const completedAllDilemmas =
    Object.keys(selectedOptions).length === STREET_DILEMMAS_1923.length;

  // Hydrate saved session progress from sessionStorage (shows "Wznów grę / Zacznij od nowa" banner on Intro)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<PersistedMilionerzySession>;
        const validStages: StageId[] = ["intro", "youdraw", "street", "freeze", "grabski", "finale"];
        if (
          saved &&
          saved.v === 1 &&
          saved.stage &&
          validStages.includes(saved.stage) &&
          saved.stage !== "intro"
        ) {
          if (saved.personaId && isAllowedPersona(saved.personaId)) {
            setPersonaId(saved.personaId);
          }
          if (typeof saved.muted === "boolean") {
            setMuted(saved.muted);
            soundEngine.setMuted(saved.muted);
          }
          if (typeof saved.curveRevealed === "boolean") setCurveRevealed(saved.curveRevealed);
          if (typeof saved.hasCompletedCurve === "boolean") setHasCompletedCurve(saved.hasCompletedCurve);
          if (typeof saved.guessedJan1924BreadMkp === "number")
            setGuessedJan1924BreadMkp(saved.guessedJan1924BreadMkp);
          if (typeof saved.intuitionErrorFactor === "number")
            setIntuitionErrorFactor(saved.intuitionErrorFactor);
          if (typeof saved.dilemmaIndex === "number")
            setDilemmaIndex(Math.max(0, Math.min(STREET_DILEMMAS_1923.length - 1, saved.dilemmaIndex)));
          if (saved.selectedOptionIds && typeof saved.selectedOptionIds === "object") {
            const restored: Record<string, StreetDilemmaOption> = {};
            for (const d of STREET_DILEMMAS_1923) {
              const optId = saved.selectedOptionIds[d.id];
              const match = d.options.find((o) => o.id === optId);
              if (match) restored[d.id] = match;
            }
            setSelectedOptions(restored);
          }
          if (saved.roleDeltasByDilemma && typeof saved.roleDeltasByDilemma === "object") {
            setRoleDeltasByDilemma(saved.roleDeltasByDilemma);
          }
          if (typeof saved.purchasingPowerPct === "number") {
            setPurchasingPowerPct(Math.max(6, Math.min(160, saved.purchasingPowerPct)));
          }
          setChosePkoTrap(Boolean(saved.chosePkoTrap));
          setIsTimeFrozen(Boolean(saved.isTimeFrozen));
          if (saved.cabinetChoice === "sovereign" || saved.cabinetChoice === "league") {
            setCabinetChoice(saved.cabinetChoice);
          }
          if (saved.activatedLevers && typeof saved.activatedLevers === "object") {
            setActivatedLevers(saved.activatedLevers);
          }
          if (typeof saved.subscribedShares === "number") {
            setSubscribedShares(Math.max(1, Math.min(10, saved.subscribedShares)));
          }
          setResumeStage(saved.stage);
        }
      }
    } catch {
      // ignore sessionStorage restrictions
    }
    setHydratedSession(true);
  }, []);

  // Persist active progress to sessionStorage whenever beyond intro
  useEffect(() => {
    if (!hydratedSession || typeof window === "undefined") return;
    if (stage === "intro") return;
    try {
      const selectedOptionIds: Record<string, string> = {};
      for (const [k, v] of Object.entries(selectedOptions)) {
        selectedOptionIds[k] = v.id;
      }
      const payload: PersistedMilionerzySession = {
        v: 1,
        stage,
        personaId,
        muted,
        curveRevealed,
        hasCompletedCurve,
        guessedJan1924BreadMkp,
        intuitionErrorFactor,
        dilemmaIndex,
        selectedOptionIds,
        roleDeltasByDilemma,
        purchasingPowerPct,
        chosePkoTrap,
        isTimeFrozen,
        cabinetChoice,
        activatedLevers,
        subscribedShares,
      };
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota
    }
  }, [
    hydratedSession,
    stage,
    personaId,
    muted,
    curveRevealed,
    hasCompletedCurve,
    guessedJan1924BreadMkp,
    intuitionErrorFactor,
    dilemmaIndex,
    selectedOptions,
    roleDeltasByDilemma,
    purchasingPowerPct,
    chosePkoTrap,
    isTimeFrozen,
    cabinetChoice,
    activatedLevers,
    subscribedShares,
  ]);

  // Fetch initial community stats
  useEffect(() => {
    fetch("/milionerzy-1923/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setCommunityStats(data as CommunityStatsResponse);
      })
      .catch(() => {});
  }, []);

  // Scroll smoothly to top on stage transition + fire Mumro start/complete conversions
  const goToStage = useCallback(
    (next: StageId, voiceTrack?: string) => {
      setStage(next);
      if (next !== "intro") {
        setResumeStage(null);
        trackMilionerzyStart();
      }
      if (next === "finale") {
        trackMilionerzyComplete(purchasingPowerPct);
      }
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      if (voiceTrack) {
        soundEngine.playVoiceover(voiceTrack);
      } else {
        soundEngine.stopVoiceover();
      }
    },
    [purchasingPowerPct]
  );

  // Hesitation purchasing-power melt during active Street Dilemma
  // Paused when calmReadingMode is on, modal is open, or step is already answered!
  const currentDilemma = STREET_DILEMMAS_1923[dilemmaIndex] ?? STREET_DILEMMAS_1923[0];
  const currentChosenOption = selectedOptions[currentDilemma.id] ?? null;

  useEffect(() => {
    setHesitationLossOnStep(0);
    setCafeStingLoss(0);
  }, [dilemmaIndex, stage]);

  useEffect(() => {
    if (stage !== "street" || calmReadingMode || sourcesOpen || currentChosenOption) return;
    const timer = setInterval(() => {
      setHesitationLossOnStep((prev) => {
        if (prev >= 4) return prev;
        setPurchasingPowerPct((pp) => Math.max(8, pp - 1));
        return prev + 1;
      });
    }, currentPersona.hesitationIntervalMs);
    return () => clearInterval(timer);
  }, [stage, calmReadingMode, sourcesOpen, currentChosenOption, currentPersona.hesitationIntervalMs]);

  const handleCafeSurchargeSting = useCallback(() => {
    if (calmReadingMode || sourcesOpen || currentChosenOption) return;
    setCafeStingLoss((prev) => {
      if (prev >= 2) return prev;
      setPurchasingPowerPct((pp) => Math.max(8, pp - 1));
      return prev + 1;
    });
  }, [calmReadingMode, sourcesOpen, currentChosenOption]);

  // Submit completed run ONLY when the player genuinely played all 4 dilemmas!
  useEffect(() => {
    if (stage !== "finale" || !completedAllDilemmas || hasSubmittedRunRef.current) return;
    hasSubmittedRunRef.current = true;
    if (!runIdRef.current) {
      runIdRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `run_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    }
    const currentRunId = runIdRef.current;
    setActiveRunId(currentRunId);

    const arch = resolveSurvivalArchetype(purchasingPowerPct);
    const zlotyBase = currentPersona.payJun1924Zloty * (purchasingPowerPct / 100);
    const savedMillions = Math.max(
      22,
      Math.round((zlotyBase * REFORM_PARITY_1924.mkpPerZloty) / 1_000_000)
    );
    const zlotyEq = Math.max(
      12,
      Math.round((savedMillions * 1_000_000) / REFORM_PARITY_1924.mkpPerZloty)
    );

    fetch("/milionerzy-1923/api/stats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        runId: currentRunId,
        personaId,
        savedPurchasingPowerPct: Math.round(purchasingPowerPct),
        guessedJan1924BreadMkp,
        chosePkoTrap,
        subscribedShares,
        zloty1924Equivalent: zlotyEq,
        archetype: arch.title,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res && typeof res.shareUrl === "string") {
          setSignedShareUrl(res.shareUrl);
        }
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
  }, [
    stage,
    completedAllDilemmas,
    personaId,
    currentPersona.payJun1924Zloty,
    purchasingPowerPct,
    guessedJan1924BreadMkp,
    chosePkoTrap,
    subscribedShares,
  ]);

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

    // Apply role-specific historical modifier
    const roleModifierPct =
      opt.purchasingPowerDeltaPct < 0
        ? currentPersona.cashTrapExtraPenaltyPct
        : currentPersona.realAssetBonusPct;

    setPurchasingPowerPct((prev) => {
      const afterBase = Math.round(prev * opt.purchasingPowerMultiplier);
      return Math.max(6, Math.min(160, afterBase + roleModifierPct));
    });

    setRoleDeltasByDilemma((prev) => ({
      ...prev,
      [currentDilemma.id]: roleModifierPct,
    }));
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
      setCabinetChoice(null);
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
        setTimeout(() => {
          guillotineRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 280);
      }
      return next;
    });
  };

  const handleResetSimulation = () => {
    soundEngine.windCrown();
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    setResumeStage(null);
    setCurveRevealed(false);
    setHasCompletedCurve(false);
    setGuessedJan1924BreadMkp(60_000);
    setIntuitionErrorFactor(11.9);
    setDilemmaIndex(0);
    setSelectedOptions({});
    setRoleDeltasByDilemma({});
    setPurchasingPowerPct(100);
    setChosePkoTrap(false);
    setIsTimeFrozen(false);
    setCabinetChoice(null);
    setActivatedLevers({});
    setSubscribedShares(2);
    hasSubmittedRunRef.current = false;
    runIdRef.current = "";
    setActiveRunId("");
    setSignedShareUrl(null);
    goToStage("intro", "/milionerzy-1923/audio/swiadek-01-intro.mp3");
  };

  const stabilizationPct = useMemo(() => {
    return GRABSKI_LEVERS_1924.reduce(
      (acc, l) => acc + (activatedLevers[l.id] ? l.stabilizationWeightPct : 0),
      0
    );
  }, [activatedLevers]);

  const allLeversActive = stabilizationPct >= 100;

  const savedMkpApril1924Millions = useMemo(() => {
    const zlotyBase = currentPersona.payJun1924Zloty * (purchasingPowerPct / 100);
    return Math.max(22, Math.round((zlotyBase * REFORM_PARITY_1924.mkpPerZloty) / 1_000_000));
  }, [currentPersona, purchasingPowerPct]);

  const convertedZloty1924 = useMemo(() => {
    return Math.max(
      12,
      Math.round((savedMkpApril1924Millions * 1_000_000) / REFORM_PARITY_1924.mkpPerZloty)
    );
  }, [savedMkpApril1924Millions]);

  const goldGrams1924 = useMemo(
    () => Number((convertedZloty1924 * REFORM_PARITY_1924.pureGoldGramsPerZlotyExact).toFixed(1)),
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

  const shoesHoursNov1923 = useMemo(() => {
    const item = currentPersona.workTimeBasket.find((b) => b.itemId === "shoesPair");
    return item ? Math.round(item.nov1923.totalMinutes / 60) : 99;
  }, [currentPersona]);

  const rentHoursNov1923 = useMemo(() => {
    const item = currentPersona.workTimeBasket.find((b) => b.itemId === "rent1room");
    return item ? Math.max(2, Math.round(item.nov1923.totalMinutes / 60)) : 3;
  }, [currentPersona]);

  const percentileBeat = useMemo(() => {
    if (
      communityStats &&
      Array.isArray(communityStats.savedBuckets) &&
      communityStats.totalRuns >= 3
    ) {
      const scaled = Math.min(99, Math.round((purchasingPowerPct / 135) * 100));
      const myBucket = Math.min(9, Math.max(0, Math.floor(scaled / 10)));
      let lowerCount = 0;
      for (let i = 0; i < myBucket; i++) {
        lowerCount += communityStats.savedBuckets[i] ?? 0;
      }
      lowerCount += (communityStats.savedBuckets[myBucket] ?? 0) * 0.5;
      return Math.max(8, Math.min(98, Math.round((lowerCount / communityStats.totalRuns) * 100)));
    }
    return Math.max(12, Math.min(97, Math.round(purchasingPowerPct * 0.72)));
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
  const showStockTicker = stage === "street" || stage === "grabski" || stage === "finale";

  return (
    <div className="min-h-screen flex flex-col bg-[#08070a] text-[#f3ede2]">
      {/* Incoming social challenge banner + ?p= persona preselection */}
      <Suspense fallback={null}>
        <IncomingChallengeSync onSelectPersona={setPersonaId} />
      </Suspense>

      {/* Compact Sticky Top HUD (Single-row on Desktop 1440px, ultra-compact 2-row on Mobile 390px) */}
      <header className="sticky top-0 z-40 border-b border-[#d4a054]/25 bg-[#08070a]/92 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-3 sm:px-5 py-1.5 sm:py-2 flex items-center justify-between gap-2 flex-nowrap">
          {/* Brand + Back to Portal */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <a
              href="https://swiadek-dziejow.pl"
              onClick={() => trackEcoCrossNav("portal-home")}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-mono text-[#d4a054] hover:border-[#f0c878]/50 hover:text-[#f0c878] transition flex-shrink-0"
              title="Wróć do strony głównej Świadek Dziejów"
            >
              <ArrowLeft className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center h-6 w-6 rounded bg-[#d4a054]/20 border border-[#d4a054]/55 font-serif font-bold text-[10px] tracking-wider text-[#f0c878]"
              >
                SD
              </span>
              <span className="sr-only md:not-sr-only md:inline">Świadek Dziejów</span>
            </a>

            <h1
              className="truncate text-xs sm:text-sm font-bold tracking-wide text-[#f3ede2]"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Milionerzy bez Chleba{" "}
              <span className="hidden sm:inline text-[#d4a054] font-mono text-[11px] font-normal">
                1923–1924
              </span>
            </h1>
          </div>

          {/* Desktop Stage Navigation Pills */}
          <nav
            aria-label="Etapy doświadczenia"
            className="hidden lg:flex items-center gap-1 rounded-xl border border-white/10 bg-[#120e0b] p-1 flex-shrink-0"
          >
            {STAGE_ORDER.map((st) => {
              const active = stage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => goToStage(st.id)}
                  className={`min-h-[44px] rounded-lg px-3 py-1.5 text-[11px] font-mono transition cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-[#d4a054] text-[#090706] font-bold"
                      : "text-[#c2b7a6] hover:text-white"
                  }`}
                >
                  <span className={`mr-1 ${active ? "text-[#090706]" : "text-[#d4a054]"}`}>
                    {st.stepNum}
                  </span>
                  {st.shortLabel}
                </button>
              );
            })}
          </nav>

          {/* Right HUD Actions */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => {
                setSourcesTab("mity");
                setSourcesOpen(true);
              }}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-[#d4a054]/45 bg-[#d4a054]/10 px-3 py-1.5 text-[11px] font-mono text-[#f0c878] hover:bg-[#d4a054]/20 transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Skąd to wiemy?</span>
              <span className="sm:hidden">Źródła</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.init();
                setEnableWatchTicks((t) => !t);
              }}
              className={`hidden sm:inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-mono transition cursor-pointer ${
                enableWatchTicks && !muted
                  ? "border-[#4ecdc4]/50 bg-[#4ecdc4]/15 text-[#7ee8e0]"
                  : "border-white/10 bg-white/5 text-[#c2b7a6] hover:text-white"
              }`}
              title="Włącz lub wyłącz mechaniczne tykanie wychwytu chronometru"
            >
              <Clock className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              <span className="sr-only xl:not-sr-only xl:inline">Tykanie</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-mono transition cursor-pointer ${
                muted
                  ? "border-red-500/40 bg-red-950/30 text-red-300"
                  : "border-white/15 bg-white/5 text-[#f3ede2] hover:border-[#d4a054]/50"
              }`}
            >
              {muted ? (
                <VolumeX className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#f0c878] flex-shrink-0" aria-hidden="true" />
              )}
              <span className="sr-only xl:not-sr-only xl:inline">
                {muted ? "Włącz dźwięk" : "Wycisz dźwięk"}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile compact stage progress strip with right-edge scroll fade hint */}
        <div className="lg:hidden relative">
          <div className="flex items-center gap-1.5 overflow-x-auto px-3 pb-1.5 pr-8 text-[11px] font-mono">
            {STAGE_ORDER.map((st) => {
              const active = stage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => goToStage(st.id)}
                  className={`min-h-[44px] flex-shrink-0 rounded-lg px-3 py-1.5 transition cursor-pointer ${
                    active
                      ? "bg-[#d4a054] text-[#090706] font-bold"
                      : "bg-white/5 text-[#c2b7a6]"
                  }`}
                >
                  {st.stepNum} {st.shortLabel}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#08070a] to-transparent"
          />
        </div>

        {/* Stage-gated Warsaw Stock Exchange Teletype Strip (Zero spoilers before YouDrawIt!) */}
        {showStockTicker && (
          <div className="hidden sm:block overflow-hidden border-t border-white/5 bg-[#0d0a08] py-1 text-[10px] font-mono text-[#b5aa99]">
            <div className="ticker-animate gap-8 px-4">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center gap-8 whitespace-nowrap">
                  <span>
                    CEDUŁA GIEŁDY PIENIĘŻNEJ W WARSZAWIE (DANE GUS) · XI 1918:{" "}
                    <strong className="text-[#e2dad0]">1 USD = 8 mkp</strong>
                  </span>
                  <span>
                    V 1923: <strong className="text-[#e2dad0]">1 USD = 52 875 mkp</strong>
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
                    <strong className="text-red-400">1 USD = 10 125 000 mkp</strong>
                  </span>
                  <span>
                    28 IV 1924 REFORMA GRABSKIEGO:{" "}
                    <strong className="text-[#4ecdc4]">
                      1 ZŁ = 1 800 000 MKP = 9/31 g Au · 1 USD = 5,18 ZŁ
                    </strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main
        className={`flex-1 mx-auto w-full max-w-6xl px-3.5 sm:px-6 ${
          stage === "youdraw"
            ? "py-2.5 sm:py-8 space-y-3 sm:space-y-7"
            : "py-5 sm:py-9 space-y-7"
        }`}
      >
        {/* Session Resume / Start Over Banner */}
        {stage === "intro" && resumeStage && (
          <section
            aria-label="Zapisany postęp rozgrywki"
            className="archival-frame rounded-2xl border border-[#4ecdc4]/40 bg-gradient-to-r from-[#0e1918] via-[#12100d] to-[#17120e] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#4ecdc4] font-semibold">
                Zapisany postęp w tej sesji
              </p>
              <p className="text-xs sm:text-sm text-[#f3ede2]">
                Rola: <strong className="text-[#f0c878]">{currentPersona.title}</strong> · Etap:{" "}
                <strong>
                  {STAGE_ORDER.find((s) => s.id === resumeStage)?.shortLabel ?? resumeStage}
                </strong>{" "}
                · Ocalona siła nabywcza:{" "}
                <strong className="font-mono text-[#4ecdc4]">{purchasingPowerPct}%</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => goToStage(resumeStage)}
                className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#090706] shadow-lg hover:brightness-110 transition cursor-pointer"
              >
                <span>Wznów grę</span>
                <ArrowRight className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleResetSimulation}
                className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-mono text-[#e2dad0] hover:border-[#f0c878] hover:text-white transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                <span>Zacznij od nowa</span>
              </button>
            </div>
          </section>
        )}

        {/* =====================================================================
            ACT 0: INTRO — GABINET ŚWIADKA DZIEJÓW & WYBÓR TOŻSAMOŚCI 1923
           ===================================================================== */}
        {stage === "intro" && (
          <div className="space-y-7">
            {/* Hero Archival Card (Spoiler-free before YouDrawIt & unified with Role Selector!) */}
            <section className="archival-frame relative overflow-hidden rounded-3xl bg-[#110d0a]">
              <div className="absolute inset-0">
                <img
                  src="/milionerzy-1923/scenes/scene-desk-chronometer.webp"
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

              <div className="relative z-10 p-5 sm:p-9 lg:p-11 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-xl sm:rounded-full border border-[#d4a054]/45 bg-[#d4a054]/10 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.2em] text-[#f0c878]">
                    <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Interaktywne Śledztwo i Symulacja · Warszawa 1923–1924</span>
                  </div>

                  <h2
                    className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.06] text-[#f3ede2]"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    Milionerzy <span className="text-[#f0c878]">bez Chleba</span>
                  </h2>

                  <p className="text-sm sm:text-lg text-[#e2dad0] leading-relaxed max-w-2xl">
                    Jesienią 1923 roku każdy warszawiak nosił w kieszeni{" "}
                    <strong className="text-[#f0c878]">miliony marek polskich</strong> — a mimo to
                    kelner w „Małej Ziemiańskiej” podbijał rachunek w trakcie picia kawy, a
                    książeczka PKO zamieniała dorobek życia w pył. Cofnij mój mosiężny chronometr o
                    sto trzy lata: sprawdź intuicję na tabelach GUS, przetrwaj gorączkę{" "}
                    <strong className="font-mono text-red-400">35 715%</strong> i przeprowadź
                    suwerenną reformę Złotego z 1924 roku.
                  </p>

                  {/* 3 Compact Spoiler-Free Proof Metrics (3-col even on mobile!) */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1">
                    <div className="rounded-xl border border-white/10 bg-black/50 p-2.5 sm:p-3">
                      <p className="text-[9.5px] sm:text-[10px] font-mono uppercase tracking-wider text-[#c2b7a6]">
                        Gorączka 1923
                      </p>
                      <p className="text-sm sm:text-lg font-mono font-bold text-red-400 mt-0.5">
                        35 715%
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-[#b5aa99] leading-tight">
                        wzrost kosztów życia w rok
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-black/50 p-2.5 sm:p-3">
                      <p className="text-[9.5px] sm:text-[10px] font-mono uppercase tracking-wider text-[#c2b7a6]">
                        Najwyższy nominał
                      </p>
                      <p className="text-sm sm:text-lg font-mono font-bold text-[#f0c878] mt-0.5">
                        10 mln mkp
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-[#b5aa99] leading-tight">
                        w obiegu PKKP (XI 1923)
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-black/50 p-2.5 sm:p-3">
                      <p className="text-[9.5px] sm:text-[10px] font-mono uppercase tracking-wider text-[#c2b7a6]">
                        Cięcie 28 IV 1924
                      </p>
                      <p className="text-sm sm:text-lg font-mono font-bold text-[#4ecdc4] mt-0.5">
                        1,8 mln : 1
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-[#b5aa99] leading-tight">
                        1 zł = 9/31 g złota
                      </p>
                    </div>
                  </div>

                  {/* Quick Above-the-Fold Role Picker + Primary CTA */}
                  <div className="pt-2 space-y-2.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#d4a054]">
                      Twoja rola startowa (wybierz poniżej po szczegóły stawek GUS):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PERSONAS_1923.map((p) => {
                        const active = p.id === personaId;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              soundEngine.windCrown();
                              setPersonaId(p.id);
                            }}
                            className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-mono transition cursor-pointer ${
                              active
                                ? "border-[#f0c878] bg-[#d4a054]/25 text-[#f0c878] font-bold shadow"
                                : "border-white/15 bg-black/45 text-[#d6cec2] hover:border-[#d4a054]/50"
                            }`}
                          >
                            {p.title}
                          </button>
                        );
                      })}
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
                      size={215}
                      enableAudioTicks={enableWatchTicks && !muted}
                      crownLabel={`Nakręć Chronometr → Start`}
                      crownPulse
                      onCrownAction={() => {
                        soundEngine.windCrown();
                        setCurveRevealed(false);
                        goToStage("youdraw");
                      }}
                    />
                    <p className="mt-3 text-center text-xs text-[#c2b7a6] max-w-[250px]">
                      Aktywna rola: <strong className="text-[#f0c878]">{currentPersona.title}</strong>.
                      Dotknij koronki zegarka, aby wejść w rok 1923.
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
              sourceCitation="PKKP emisja 10 000 000 mkp z 20 XI 1923 r. (literacka hiperbola narratora — wg tabel GUS w XII 1923 r. 10 mln mkp kupowało 39 kg chleba, a w I 1924 r. 14 kg, lecz ani jednej pary nowych butów skórzanych za 29,3 mln mkp)"
              onOpenSources={() => {
                setSourcesTab("dokumenty");
                setSourcesOpen(true);
              }}
            />

            {/* Choose 1 of 4 Authentic 1923 Personas (Detailed Cards with Gameplay Traits) */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#d4a054]">
                    Karty Mieszkańców Warszawy (Październik 1923)
                  </span>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#f3ede2] mt-1"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    Każdy zawód inaczej odczuwał pożar pieniądza
                  </h2>
                </div>
                <span className="text-xs font-mono text-[#c2b7a6]">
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
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase flex-shrink-0 ${
                              selected
                                ? "bg-[#f0c878] text-[#090706] font-bold"
                                : "border border-white/15 text-[#c2b7a6]"
                            }`}
                          >
                            {selected ? "Aktywna" : "Wybierz"}
                          </span>
                        </div>

                        <p className="flex items-start gap-1.5 text-xs text-[#c2b7a6] mt-2 font-mono">
                          <MapPin
                            className="w-3.5 h-3.5 text-[#d4a054] flex-shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{p.workplaceAndDistrict}</span>
                        </p>
                        <p className="text-xs sm:text-sm text-[#e2dad0] mt-2.5 leading-relaxed">
                          {p.historicalDescription}
                        </p>

                        <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-[#4ecdc4]/25 bg-[#0b1414] px-3 py-2 text-[11px] font-mono text-[#7ee8e0]">
                          <Wrench
                            className="w-3.5 h-3.5 text-[#4ecdc4] flex-shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>Cecha w grze: {p.gameplayTraitBadge}</span>
                        </div>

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
                          VI 1924: <strong>{p.payJun1924Zloty} zł</strong> w parytecie złota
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
                    <p className="text-xs text-[#c2b7a6]">
                      W grudniu 1923 r. za ten najwyższy banknot w dziejach RP nie dało się kupić w
                      Warszawie nawet jednej pary skórzanych butów (29,3 mln mkp)!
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
                  className="min-h-[52px] w-full lg:w-auto flex-shrink-0 inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-7 py-4 text-sm sm:text-base font-bold text-[#090706] shadow-xl hover:brightness-110 transition cursor-pointer"
                >
                  <span>Rozpocznij jako {currentPersona.title}</span>
                  <ArrowRight className="w-5 h-5 flex-shrink-0" />
                </button>
              </div>
            </section>
          </div>
        )}

        {/* =====================================================================
            ACT 1: YOU DRAW IT — TEST INTUICJI + OŚ 1918–1924 GUS (PO ODSŁONIĘCIU)
           ===================================================================== */}
        {stage === "youdraw" && (
          <div className="space-y-3 sm:space-y-7">
            <SwiadekCompanionBar
              contextLabel="Krok 1 · Zderzenie Intuicji z Tabelami GUS"
              epistemicType="rekonstrukcja"
              compactOnMobile={!curveRevealed}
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
                setHasCompletedCurve(true);
                setGuessedJan1924BreadMkp(guess);
                setIntuitionErrorFactor(errFactor);
                soundEngine.windCrown();
                goToStage("street", "/milionerzy-1923/audio/swiadek-03-ulica.mp3");
              }}
            />

            {/* Interactive 1918–1924 Full GUS Scrubber — unlocked ONLY after revealing the curve! */}
            {curveRevealed && (
              <section className="archival-frame rounded-2xl bg-[#120e0b]/95 p-5 sm:p-7 space-y-5 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#d4a054]">
                      Odblokowano Suwak Archiwalny GUS · Listopad 1918 – Maj 1924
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
                  className="w-full min-h-[44px] h-11 rounded-lg appearance-none bg-[#231b13] accent-[#f0c878] cursor-ew-resize border border-[#d4a054]/30 px-2"
                />

                <div className="flex justify-between text-[11px] font-mono text-[#c2b7a6] overflow-x-auto gap-1.5 pb-1">
                  {INFLATION_TIMELINE.map((pt, idx) => (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setTimelineIdx(idx)}
                      className={`min-h-[44px] px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer ${
                        idx === timelineIdx
                          ? "bg-[#d4a054]/25 text-[#f0c878] font-bold"
                          : "hover:text-white"
                      }`}
                    >
                      {pt.shortLabel}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                    <p className="text-[10.5px] font-mono text-[#c2b7a6]">1 USD (Giełda)</p>
                    <p className="text-sm sm:text-base font-mono font-bold text-[#f0c878] mt-1">
                      {activeTimelinePoint.postReformZloty
                        ? `${activeTimelinePoint.postReformZloty.usdRateZl.toFixed(2).replace(".", ",")} zł`
                        : `${activeTimelinePoint.usdRateMkp.toLocaleString("pl-PL")} mkp`}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                    <p className="text-[10.5px] font-mono text-[#c2b7a6]">Chleb żytni 1 kg</p>
                    <p className="text-sm sm:text-base font-mono font-bold text-[#f3ede2] mt-1">
                      {activeTimelinePoint.postReformZloty
                        ? `${activeTimelinePoint.postReformZloty.breadKgZl.toFixed(2).replace(".", ",")} zł`
                        : `${activeTimelinePoint.breadKgMkp.toLocaleString("pl-PL")} mkp`}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                    <p className="text-[10.5px] font-mono text-[#c2b7a6]">Masło 1 kg</p>
                    <p className="text-sm sm:text-base font-mono font-bold text-[#f3ede2] mt-1">
                      {activeTimelinePoint.postReformZloty
                        ? `${activeTimelinePoint.postReformZloty.butterKgZl.toFixed(2).replace(".", ",")} zł`
                        : `${activeTimelinePoint.butterKgMkp.toLocaleString("pl-PL")} mkp`}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                    <p className="text-[10.5px] font-mono text-[#c2b7a6]">Węgiel 100 kg</p>
                    <p className="text-sm sm:text-base font-mono font-bold text-[#f3ede2] mt-1">
                      {activeTimelinePoint.postReformZloty
                        ? `${activeTimelinePoint.postReformZloty.coal100kgZl.toFixed(2).replace(".", ",")} zł`
                        : `${activeTimelinePoint.coal100kgMkp.toLocaleString("pl-PL")} mkp`}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                    <p className="text-[10.5px] font-mono text-[#c2b7a6]">Buty skórzane</p>
                    <p className="text-sm sm:text-base font-mono font-bold text-[#f3ede2] mt-1">
                      {activeTimelinePoint.postReformZloty
                        ? `${activeTimelinePoint.postReformZloty.shoesPairZl.toFixed(0)} zł`
                        : `${activeTimelinePoint.shoesPairMkp.toLocaleString("pl-PL")} mkp`}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-3">
                    <p className="text-[10.5px] font-mono text-[#c2b7a6]">Zmiana m/m</p>
                    <p
                      className={`text-sm sm:text-base font-mono font-bold mt-1 ${
                        activeTimelinePoint.monthlyInflationPct < 0 ? "text-[#4ecdc4]" : "text-red-400"
                      }`}
                    >
                      {activeTimelinePoint.monthlyInflationPct > 0 ? "+" : ""}
                      {String(activeTimelinePoint.monthlyInflationPct).replace(".", ",")}%
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#d4a054]/20 bg-[#0b0907] p-4 text-xs sm:text-sm text-[#e2dad0] space-y-1.5">
                  <p>{activeTimelinePoint.historicalNote}</p>
                  <p className="text-[11px] font-mono text-[#b5aa99]">
                    Metryka GUS: {activeTimelinePoint.primarySource}
                  </p>
                </div>
              </section>
            )}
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
                      <Flame className="w-4 h-4 flex-shrink-0" />
                      <span>
                        Akt I · Ulica Warszawy · Decyzja {dilemmaIndex + 1} z {STREET_DILEMMAS_1923.length}
                      </span>
                    </span>

                    <button
                      type="button"
                      onClick={() => setCalmReadingMode((c) => !c)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-[11px] font-mono text-[#c2b7a6] hover:text-white cursor-pointer"
                    >
                      {calmReadingMode ? (
                        <>
                          <PlayCircle className="w-3.5 h-3.5 text-[#4ecdc4] flex-shrink-0" />
                          <span>Tryb spokojnej lektury (aktywny)</span>
                        </>
                      ) : (
                        <>
                          <PauseCircle className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                          <span>Zatrzymaj topnienie gotówki</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Purchasing Power Meter */}
                  <div>
                    <div className="flex items-end justify-between gap-2 mb-1.5">
                      <span className="text-xs sm:text-sm text-[#e2dad0]">
                        Rola: <strong className="text-[#f0c878]">{currentPersona.title}</strong> ·
                        Realna siła nabywcza portfela:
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

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#c2b7a6]">
                      <span>
                        Kurs dnia:{" "}
                        <strong className="text-[#f3ede2]">
                          1 USD = {currentDilemma.usdContextMkp.toLocaleString("pl-PL")} mkp
                        </strong>{" "}
                        · 1 kg chleba:{" "}
                        <strong className="text-[#f3ede2]">
                          {currentDilemma.breadContextMkp.toLocaleString("pl-PL")} mkp
                        </strong>
                      </span>
                      {(hesitationLossOnStep > 0 || cafeStingLoss > 0) && !currentChosenOption && (
                        <span className="text-red-400">
                          {cafeStingLoss > 0
                            ? `Ołówek kelnera i wahanie stopiły -${hesitationLossOnStep + cafeStingLoss}%!`
                            : `Wahanie na ulicy stopiło gotówkę o -${hesitationLossOnStep}%!`}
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
                    <span className="text-[#c2b7a6]">{currentDilemma.locationLabel}</span>
                  </div>

                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#f3ede2]"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {currentDilemma.title}
                  </h2>

                  <p className="text-sm sm:text-base text-[#e2dad0] leading-relaxed">
                    {currentDilemma.historicalLead}
                  </p>

                  {/* Bespoke Role Insider Hint */}
                  {currentPersona.roleHintsByDilemma[currentDilemma.id] && (
                    <div className="rounded-xl border border-[#d4a054]/35 bg-[#19130c] p-3.5 text-xs text-[#f0c878] leading-relaxed flex items-start gap-2.5">
                      <Compass className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#d4a054]" />
                      <span>{currentPersona.roleHintsByDilemma[currentDilemma.id]}</span>
                    </div>
                  )}

                  {/* If Dilemma 2: Interactive Mała Ziemiańska Café Receipt! */}
                  {currentDilemma.usesCafeBillWidget && (
                    <div className="pt-1">
                      <CafeBillWidget
                        active={!currentChosenOption && !calmReadingMode && !sourcesOpen}
                        onSurchargeSting={handleCafeSurchargeSting}
                      />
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
                        <figcaption className="p-2.5 text-[11px] text-[#c2b7a6] leading-snug">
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
                      <figcaption className="p-2.5 text-[11px] text-[#c2b7a6] leading-snug">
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
                    const appliedRoleMod = roleDeltasByDilemma[currentDilemma.id] ?? 0;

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
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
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
                              {opt.purchasingPowerDeltaPct}%
                              {isPicked && appliedRoleMod !== 0
                                ? ` (${appliedRoleMod > 0 ? `+${appliedRoleMod}%` : `${appliedRoleMod}%`} rola)`
                                : ""}
                            </span>
                          )}
                        </div>

                        <p className="text-sm sm:text-base font-bold text-[#f3ede2]">{opt.label}</p>
                        <p className="text-xs text-[#c2b7a6] mt-1.5 leading-relaxed">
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
                        <p className="mt-3 flex items-start gap-2 border-t border-white/10 pt-2.5 text-[11px] font-mono text-[#b5aa99] leading-relaxed">
                          <BookOpen
                            className="w-3.5 h-3.5 text-[#d4a054] flex-shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{currentChosenOption.howDoWeKnowFootnote}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextDilemma}
                        className="min-h-[52px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-6 py-4 text-sm sm:text-base font-bold text-[#090706] shadow-xl hover:brightness-110 transition cursor-pointer"
                      >
                        <span>
                          {dilemmaIndex < STREET_DILEMMAS_1923.length - 1
                            ? `Przejdź do kolejnego tygodnia (${dilemmaIndex + 2}/${STREET_DILEMMAS_1923.length})`
                            : "19 Grudnia 1923: Wejdź w przesilenie państwowe"}
                        </span>
                        <ArrowRight className="w-5 h-5 flex-shrink-0" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* =====================================================================
            ACT 3: CROWN-PRESS TIME FREEZE & GEOPOLITICAL DILEMMA — 19 XII 1923
           ===================================================================== */}
        {stage === "freeze" && (
          <div className="space-y-7">
            <SwiadekCompanionBar
              contextLabel="Przesilenie Państwowe · 19 Grudnia 1923"
              epistemicType="rekonstrukcja"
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
                    size={235}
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
                      ↑ Dotknij tarczy lub koronki chronometru powyżej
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
                        Dylemat suwerenności na progu 1924 roku
                      </h2>
                      <p className="text-xs sm:text-sm text-[#c2b7a6] leading-relaxed">
                        Na ulicy zachowano dotąd{" "}
                        <strong className="font-mono text-[#f0c878]">{purchasingPowerPct}%</strong>{" "}
                        siły nabywczej Twojego portfela. Lecz żaden obywatel nie uratuje się sam,
                        dopóki Skarb Państwa łata ponad 60% budżetu dodrukiem w PKKP (pętla
                        Olivery-Tanziego).
                      </p>
                    </div>
                  </div>

                  {!isTimeFrozen ? (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleFreezeWatch}
                        className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4ecdc4] to-teal-300 px-6 py-3.5 text-sm font-bold text-[#071010] shadow-xl hover:brightness-110 transition cursor-pointer"
                      >
                        <Clock className="w-4 h-4 flex-shrink-0" />
                        <span>Zatrzymaj zegarek i otwórz tajne memorandum dla Premiera</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4 animate-fadeIn">
                      <p className="text-xs font-mono uppercase tracking-wider text-[#f0c878]">
                        Wybierz kierunek strategiczny rządu RP (grudzień 1923):
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.teletypeBurst(false);
                            setCabinetChoice("league");
                          }}
                          className={`rounded-xl border p-4 transition cursor-pointer ${
                            cabinetChoice === "league"
                              ? "border-amber-400 bg-amber-950/25"
                              : "border-white/15 bg-black/45 hover:border-amber-400/50"
                          }`}
                        >
                          <p className="font-mono text-[11px] uppercase text-amber-300 font-semibold">
                            Wariant A · Droga Austrii i Węgier
                          </p>
                          <p className="text-sm font-bold text-[#f3ede2] mt-1">
                            Pożyczka Komitetu Finansowego Ligi Narodów
                          </p>
                          <p className="text-xs text-[#c2b7a6] mt-1.5 leading-relaxed">
                            Szybki dopływ dewiz z Londynu, ale w zamian zagraniczny Komisarz
                            Generalny przejmuje nadzór nad polskim budżetem, cłami i kolejami.
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.teletypeBurst(true);
                            setCabinetChoice("sovereign");
                          }}
                          className={`rounded-xl border p-4 transition cursor-pointer ${
                            cabinetChoice === "sovereign"
                              ? "border-[#4ecdc4] bg-[#0d1918]"
                              : "border-white/15 bg-black/45 hover:border-[#4ecdc4]/50"
                          }`}
                        >
                          <p className="font-mono text-[11px] uppercase text-[#4ecdc4] font-semibold">
                            Wariant B · Suwerenny plan Grabskiego
                          </p>
                          <p className="text-sm font-bold text-[#f3ede2] mt-1">
                            Pełnomocnictwa Sejmu i reforma własnymi siłami
                          </p>
                          <p className="text-xs text-[#c2b7a6] mt-1.5 leading-relaxed">
                            Bez zagranicznych komisarzy: nadzwyczajny podatek majątkowy od elit i
                            obywatelska subskrypcja akcji prywatnego Banku Polskiego SA.
                          </p>
                        </button>
                      </div>

                      {cabinetChoice && (
                        <div className="rounded-xl border border-[#d4a054]/35 bg-[#16110c] p-4 space-y-3 animate-fadeIn">
                          <p className="text-xs sm:text-sm text-[#f3ede2] leading-relaxed">
                            {cabinetChoice === "league" ? (
                              <>
                                <strong className="text-amber-300">
                                  Dlaczego Grabski odrzucił ten wariant?
                                </strong>{" "}
                                W Komitecie Finansowym Ligi Narodów dominowały wpływy brytyjskie
                                (Montagu Norman z Bank of England współpracujący z Hjalmarem
                                Schachtem). Uzależnienie polskiego skarbu groziło wymuszeniem
                                koncesji terytorialnych i celnych wobec Niemiec na Górnym Śląsku i w
                                Gdańsku. Polska wybrała drogę własną!
                              </>
                            ) : (
                              <>
                                <strong className="text-[#4ecdc4]">
                                  Historyczny wybór Władysława Grabskiego!
                                </strong>{" "}
                                11 stycznia 1924 r. Sejm uchwalił ustawę o naprawie Skarbu Państwa i
                                reformie walutowej (Dz.U. poz. 28), dając rządowi 6 miesięcy na
                                zatrzymanie hiperinflacji bez zewnętrznego komisariatu.
                              </>
                            )}
                          </p>

                          <button
                            type="button"
                            onClick={() => goToStage("grabski")}
                            className="min-h-[50px] inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-7 py-3.5 text-sm sm:text-base font-bold text-[#090706] shadow-xl hover:brightness-110 transition cursor-pointer"
                          >
                            <Landmark className="w-5 h-5 flex-shrink-0" />
                            <span>Wejdź do Gabinetu Reformy (Styczeń – Kwiecień 1924)</span>
                            <ArrowRight className="w-5 h-5 flex-shrink-0" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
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
                  <p className="text-xs sm:text-sm text-[#c2b7a6] leading-relaxed">
                    Sama wymiana banknotów nic by nie dała — bez przecięcia deficytu nowy Złoty
                    spłonąłby w miesiąc. Zatwierdź kolejno trzy historyczne dekrety z wiosny 1924
                    roku i sprawdź zarówno ich spektakularny efekt, jak i realny koszt społeczny.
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

                {/* Clean Bank Polski 1924 Scene */}
                <div className="lg:col-span-5">
                  <div className="relative h-48 sm:h-52 w-full overflow-hidden rounded-2xl border border-[#d4a054]/30">
                    <img
                      src="/milionerzy-1923/scenes/scene-bank-polski-1924.webp"
                      alt="Świadek Dziejów podczas subskrypcji akcji Banku Polskiego SA wiosną 1924 roku"
                      className="h-full w-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090706] via-[#090706]/35 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <span className="text-[9.5px] font-mono uppercase tracking-wider text-[#f0c878] bg-black/75 px-2 py-0.5 rounded">
                        Wiosna 1924 · Subskrypcja Narodowa
                      </span>
                      <p className="text-xs text-[#f3ede2] font-semibold mt-1">
                        1 000 000 akcji Banku Polskiego SA po 100 zł w złocie i dewizach
                      </p>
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
                          <span className="rounded-md sm:rounded-full border border-[#d4a054]/40 bg-[#d4a054]/10 px-3 py-0.5 text-[11px] font-mono text-[#f0c878]">
                            {lever.dateLabel}
                          </span>
                          <a
                            href={lever.eliPdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 min-h-[44px] px-2 text-[11px] font-mono text-[#4ecdc4] hover:underline"
                          >
                            <span>{lever.legalActCitation} (oryginalny PDF Sejmu)</span>
                            <ExternalLink className="w-3 h-3 flex-shrink-0" />
                          </a>
                        </div>

                        <h3
                          className="text-xl sm:text-2xl font-bold text-[#f3ede2]"
                          style={{ fontFamily: "var(--font-serif)" }}
                        >
                          {lever.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#c2b7a6]">{lever.problemBefore}</p>

                        <div className="rounded-xl border border-white/10 bg-black/35 p-3.5 text-xs sm:text-sm text-[#e5dccf]">
                          <strong className="text-[#f0c878]">Ruch Grabskiego:</strong>{" "}
                          {lever.grabskiAction}
                        </div>

                        {isEngaged && (
                          <div className="space-y-3 pt-1 animate-fadeIn">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                                  <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
                                  <span>Koszt społeczny i gospodarczy</span>
                                </p>
                                <p className="text-[#e2dad0] leading-relaxed">
                                  {lever.socialCostNote}
                                </p>
                              </div>
                            </div>

                            <p
                              className="rounded-xl border border-[#d4a054]/25 bg-black/40 p-3 text-xs sm:text-sm italic text-[#f0c878]"
                              style={{ fontFamily: "var(--font-serif)" }}
                            >
                              Świadek Dziejów: „{lever.swiadekCommentary}”
                            </p>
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
                            <div className="flex items-center justify-between font-mono font-bold text-[#f0c878] mb-1.5">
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
                              className="w-full min-h-[44px] h-11 rounded-lg appearance-none bg-[#231b13] accent-[#f0c878] cursor-ew-resize px-2"
                            />
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleToggleGrabskiLever(lever.id)}
                          disabled={isEngaged}
                          className={`min-h-[50px] w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-4 text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition ${
                            isEngaged
                              ? "border border-[#4ecdc4]/50 bg-[#4ecdc4]/20 text-[#7ee8e0]"
                              : "bg-gradient-to-r from-[#d4a054] to-[#f0c878] text-[#090706] shadow-lg hover:brightness-110 cursor-pointer"
                          }`}
                        >
                          {isEngaged ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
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
              <div ref={guillotineRef} id="guillotine-climax" className="space-y-6 animate-fadeIn scroll-mt-24">
                <SwiadekCompanionBar
                  contextLabel="28 Kwietnia 1924 · Narodziny Złotego"
                  epistemicType="rekonstrukcja"
                  audioSrc="/milionerzy-1923/audio/swiadek-05-zloty-climax.mp3"
                  quote="Dwudziesty ósmy kwietnia 1924 roku. Milion osiemset tysięcy marek idzie pod nóż za jednego nowego złotego, równego frankowi szwajcarskiemu. Naród sam wykupił akcje Banku Polskiego własnym złotem i srebrem."
                  sourceCitation="Dz.U. 1924 nr 34 poz. 351 (1 zł = 1 800 000 mkp = 9/31 g złota; kapitał akcyjny BP SA wpłacano w złocie i walutach obcych wg Dz.U. poz. 75)"
                />

                <MintGuillotineClimax
                  savedMkpMillions={savedMkpApril1924Millions}
                  banknote1923Image={ARCHIVAL_ASSETS.banknot10mln.src}
                  zloty1924RewersImage={ARCHIVAL_ASSETS.moneta2zlote.rewersSrc}
                  zloty1924AwersImage={ARCHIVAL_ASSETS.moneta2zlote.awersSrc}
                  zloty1924NoteImage={ARCHIVAL_ASSETS.banknot1zloty.src}
                  isFeminine={Boolean(currentPersona.isFeminine)}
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
                  className="min-h-[44px] self-start inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-mono text-[#f0c878] hover:border-[#f0c878] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Rozegraj inną rolą z 1923 r.</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm text-[#e2dad0] leading-relaxed">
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
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>1925: Wojna celna i „inflacja bilonowa”</span>
                  </p>
                  <p>
                    Katastrofalny nieurodzaj 1924 r., niemiecko-polska wojna celna z czerwca 1925 r.
                    oraz nadmierna emisja bilonu i biletów zdawkowych przez Skarb zachwiały kursem
                    złotego (do ok. 8,9 zł za USD) i zmusiły Władysława Grabskiego do dymisji w
                    listopadzie 1925 r., zanim koniunktura ustabilizowała walutę na nowym parytecie w
                    1927 r.
                  </p>
                </div>

                <div className="rounded-xl border border-[#d4a054]/25 bg-[#0b0907] p-4 space-y-1.5">
                  <p className="font-mono text-xs uppercase text-[#f0c878] font-bold">
                    1989–1995: Druga lekcja Polaków
                  </p>
                  <p>
                    Sześćdziesiąt pięć lat później Polacy znów stali się „milionerami bez pokrycia”
                    przy średniorocznej inflacji GUS <strong>251,1% w 1989 r.</strong> (
                    <strong>639,6%</strong> grudzień do grudnia!) oraz{" "}
                    <strong>585,8% w 1990 r.</strong>, zakończonej denominacją z 1 stycznia 1995 r. (
                    <strong>10 000 PLZ = 1 PLN</strong>) — łagodniejszą aż 180 razy od cięcia
                    Grabskiego!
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
                      <Users className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Żywa Księga Subskrybentów · Dane zbiorcze czytelników na żywo</span>
                    </span>
                    <h3
                      className="text-xl sm:text-2xl font-bold text-[#f3ede2] mt-1"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      Jak dzisiejsi Polacy poradzili sobie z jesienią 1923 roku?
                    </h3>
                  </div>
                  {!completedAllDilemmas && (
                    <span className="text-[11px] font-mono text-[#d4a054]">
                      Tryb podglądu (ukończ 4 decyzje Ulicy 1923, aby dopisać swój wynik do księgi)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-4">
                    <p className="text-[10.5px] font-mono uppercase text-[#c2b7a6]">
                      Ukończone przebiegi
                    </p>
                    <p className="text-2xl sm:text-3xl font-mono font-bold text-[#f3ede2] mt-1">
                      {communityStats.totalRuns.toLocaleString("pl-PL")}
                    </p>
                    <p className="text-[11px] text-[#b5aa99] mt-0.5">pełnych symulacji</p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-4">
                    <p className="text-[10.5px] font-mono uppercase text-[#c2b7a6]">
                      Zadeklarowane akcje BP SA
                    </p>
                    <p className="text-2xl sm:text-3xl font-mono font-bold text-[#f0c878] mt-1">
                      {communityStats.totalBankPolskiShares.toLocaleString("pl-PL")}
                    </p>
                    <p className="text-[11px] text-[#b5aa99] mt-0.5">
                      ={(communityStats.totalBankPolskiShares * 100).toLocaleString("pl-PL")} zł w złocie 1924
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-4">
                    <p className="text-[10.5px] font-mono uppercase text-[#c2b7a6]">
                      Średnia ocalona siła
                    </p>
                    <p className="text-2xl sm:text-3xl font-mono font-bold text-[#4ecdc4] mt-1">
                      {communityStats.avgSavedPct ?? purchasingPowerPct}%
                    </p>
                    <p className="text-[11px] text-[#b5aa99] mt-0.5">
                      Twój wynik: <strong>{purchasingPowerPct}%</strong>
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0b0907] p-4">
                    <p className="text-[10.5px] font-mono uppercase text-[#c2b7a6]">
                      Ofiary książeczki PKO
                    </p>
                    <p className="text-2xl sm:text-3xl font-mono font-bold text-red-400 mt-1">
                      {communityStats.pkoTrapRatePct ?? (chosePkoTrap ? 100 : 0)}%
                    </p>
                    <p className="text-[11px] text-[#b5aa99] mt-0.5">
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
                isFeminine: Boolean(currentPersona.isFeminine),
                savedPct: purchasingPowerPct,
                archetypeTitle: survivalArchetype.title,
                archetypeSubtitle: survivalArchetype.subtitle,
                zloty1924Equivalent: convertedZloty1924,
                goldGrams: goldGrams1924,
                modernPlnGoldValue: modernGoldPlnEquivalent,
                intuitionErrorFactor: hasCompletedCurve ? intuitionErrorFactor : null,
                subscribedShares,
                percentileBeat,
                shoesHoursNov1923,
                rentHoursNov1923,
                runId: activeRunId || undefined,
                initialShareUrl: signedShareUrl,
                guessedJan1924BreadMkp,
                chosePkoTrap,
              }}
            />

            {/* Interactive 1923 vs 1924 vs 2026 Personal Wallet & Work-Time Mirror */}
            <WalletMirror2026 initialPersonaId={personaId} />

            {/* YouTube Documentaries & Ecosystem Companion Cards (Stage 06 Finale) */}
            <section
              aria-labelledby="finale-synergy-heading"
              className="archival-frame rounded-2xl bg-[#120e0b]/95 p-5 sm:p-8 space-y-5"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.22em] text-[#f0c878]">
                  <Youtube className="w-3.5 h-3.5 text-red-400 flex-shrink-0" aria-hidden="true" />
                  <span>Kontynuuj śledztwo w ekosystemie Świadek Dziejów</span>
                </span>
                <h2
                  id="finale-synergy-heading"
                  className="text-2xl sm:text-3xl font-bold text-[#f3ede2] mt-1"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  Filmy dokumentalne o losach złotego i odbudowie Rzeczypospolitej
                </h2>
                <p className="text-xs sm:text-sm text-[#c2b7a6] mt-1 max-w-3xl">
                  Zobacz, jak złoto zebrane przez obywateli w 1924 r. ewakuowano we wrześniu 1939 r.,
                  jak Polacy przeszli przez hiperinflację przełomu 1989/1990 i jak rodziła się
                  skarbowość niepodległej Polski po 1918 roku.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <a
                  href="https://www.youtube.com/watch?v=1q1moyxiDPg"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackOutboundYouTubeClick("1q1moyxiDPg")}
                  className="group min-h-[64px] rounded-2xl border border-red-500/35 bg-gradient-to-br from-[#1d1010] to-[#0d0a08] p-4 sm:p-5 flex items-start justify-between gap-4 hover:border-[#f0c878] transition"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-red-300 font-semibold">
                      <Youtube className="w-3.5 h-3.5 text-red-400 flex-shrink-0" aria-hidden="true" />
                      <span>Film na YouTube · @swiadek_dziejow</span>
                    </span>
                    <h3
                      className="text-base sm:text-lg font-bold text-[#f3ede2] group-hover:text-[#f0c878] transition"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      Polska lat 90. — transformacja, hiperinflacja i denominacja 10 000 : 1
                    </h3>
                    <p className="text-xs text-[#c2b7a6] leading-relaxed">
                      Jak wyglądało drugie w XX wieku starcie Polaków z pożarem pieniądza i wymiana
                      starych milionów na nowe złote w 1995 roku.
                    </p>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 text-[#f0c878] flex-shrink-0 mt-1"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href="https://www.youtube.com/watch?v=anmdb9GJ-8M"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackOutboundYouTubeClick("anmdb9GJ-8M")}
                  className="group min-h-[64px] rounded-2xl border border-red-500/35 bg-gradient-to-br from-[#1b130d] to-[#0d0a08] p-4 sm:p-5 flex items-start justify-between gap-4 hover:border-[#f0c878] transition"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-[#f0c878] font-semibold">
                      <Youtube className="w-3.5 h-3.5 text-red-400 flex-shrink-0" aria-hidden="true" />
                      <span>Film na YouTube · @swiadek_dziejow</span>
                    </span>
                    <h3
                      className="text-base sm:text-lg font-bold text-[#f3ede2] group-hover:text-[#f0c878] transition"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      Złoto Banku Polskiego 1939 — dramatyczna ewakuacja kruszcu II RP
                    </h3>
                    <p className="text-xs text-[#c2b7a6] leading-relaxed">
                      Dalsze losy rezerw kruszcowych instytucji powołanej przez Władysława Grabskiego
                      wiosną 1924 roku — od Warszawy przez Rumunię i Bejrut aż do Sahary.
                    </p>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 text-[#f0c878] flex-shrink-0 mt-1"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href="https://swiadek-dziejow.pl/artykuly-historyczne/11-listopada-1918-dlaczego-niepodleglosc-nie-narodzila-sie-w-jeden-dzien"
                  onClick={() => trackEcoCrossNav("article-11-listopada-1918")}
                  className="group min-h-[64px] rounded-2xl border border-[#4ecdc4]/30 bg-[#0b0e10] p-4 sm:p-5 flex items-start justify-between gap-4 hover:border-[#7ee8e0] transition"
                >
                  <div className="space-y-1.5">
                    <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#4ecdc4] font-semibold">
                      Esej źródłowy · Czytelnia Świadka Dziejów
                    </span>
                    <h3
                      className="text-base sm:text-lg font-bold text-[#f3ede2] group-hover:text-[#7ee8e0] transition"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      11 listopada 1918 — dlaczego niepodległość nie narodziła się w jeden dzień
                    </h3>
                    <p className="text-xs text-[#c2b7a6] leading-relaxed">
                      Pięć walut zaborczych, brak granic i geneza długu emisyjnego PKKP, który
                      doprowadził do jesiennego przesilenia 1923 roku.
                    </p>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-[#4ecdc4] flex-shrink-0 mt-1"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href="https://swiadek-dziejow.pl/historia-polski/niepodleglosc/"
                  onClick={() => trackEcoCrossNav("hp-niepodleglosc")}
                  className="group min-h-[64px] rounded-2xl border border-[#d4a054]/35 bg-[#100d0a] p-4 sm:p-5 flex items-start justify-between gap-4 hover:border-[#f0c878] transition"
                >
                  <div className="space-y-1.5">
                    <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#d4a054] font-semibold">
                      Interaktywna Oś Czasu · Historia Polski
                    </span>
                    <h3
                      className="text-base sm:text-lg font-bold text-[#f3ede2] group-hover:text-[#f0c878] transition"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      Odzyskanie niepodległości i budowa II Rzeczypospolitej
                    </h3>
                    <p className="text-xs text-[#c2b7a6] leading-relaxed">
                      Przejdź do pełnego rozdziału o odbudowie państwa, unifikacji gospodarczej i
                      reformach ustrojowych lat 1918–1926.
                    </p>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-[#f0c878] flex-shrink-0 mt-1"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </section>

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
      <footer className="border-t border-white/10 bg-[#060507] py-8 px-4 sm:px-6 text-xs text-[#c2b7a6]">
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

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-mono text-[11px]">
            <a
              href="https://swiadek-dziejow.pl"
              onClick={() => trackEcoCrossNav("footer-home")}
              className="min-h-[44px] inline-flex items-center px-2 hover:text-[#f0c878] transition"
            >
              Strona główna
            </a>
            <a
              href="https://swiadek-dziejow.pl/historia-polski/"
              onClick={() => trackEcoCrossNav("footer-historia-polski")}
              className="min-h-[44px] inline-flex items-center px-2 hover:text-[#f0c878] transition"
            >
              Oś Historii Polski
            </a>
            <a
              href="https://swiadek-dziejow.pl/historia-technologii"
              onClick={() => trackEcoCrossNav("footer-historia-technologii")}
              className="min-h-[44px] inline-flex items-center px-2 hover:text-[#f0c878] transition"
            >
              Drzewo Technologii
            </a>
            <a
              href="https://atlas.swiadek-dziejow.pl/?event=polish-independence"
              onClick={() => trackEcoCrossNav("footer-atlas")}
              className="min-h-[44px] inline-flex items-center px-2 hover:text-[#f0c878] transition"
            >
              Atlas 3D
            </a>
            <a
              href="https://swiadek-dziejow.pl/wielki-trebusz"
              onClick={() => trackEcoCrossNav("footer-wielki-trebusz")}
              className="min-h-[44px] inline-flex items-center px-2 hover:text-[#f0c878] transition"
            >
              Wielki Trebusz 3D
            </a>
            <a
              href="https://swiadek-dziejow.pl/warsztat-historyczny"
              onClick={() => trackEcoCrossNav("footer-warsztat")}
              className="min-h-[44px] inline-flex items-center px-2 hover:text-[#f0c878] transition"
            >
              Warsztat Historyczny
            </a>
            <a
              href="https://swiadek-dziejow.pl/artykuly-historyczne"
              onClick={() => trackEcoCrossNav("footer-artykuly")}
              className="min-h-[44px] inline-flex items-center px-2 hover:text-[#f0c878] transition"
            >
              Artykuły
            </a>
            <a
              href="https://www.youtube.com/@swiadek_dziejow"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackOutboundYouTubeClick("@swiadek_dziejow")}
              className="min-h-[44px] inline-flex items-center px-2 text-[#d4a054] hover:text-[#f0c878] transition"
            >
              YouTube Świadek Dziejów ↗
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
