"use client";

import React, { useEffect, useRef } from "react";
import { soundEngine } from "@/engine/soundEngine";

export interface ChronometerProps {
  /** Beats per minute: 60 = calm, 140-240 = hyperinflation fever, 0 = frozen */
  bpm: number;
  /** Mode changes visual aura */
  mode: "calm" | "fever" | "frozen" | "silver";
  /** Label shown inside the subdial */
  dateLabel: string;
  /** Optional interactive crown click handler */
  onCrownAction?: () => void;
  crownLabel?: string;
  crownPulse?: boolean;
  size?: number;
  enableAudioTicks?: boolean;
}

export default function ChronometerCanvas({
  bpm,
  mode,
  dateLabel,
  onCrownAction,
  crownLabel,
  crownPulse = false,
  size = 230,
  enableAudioTicks = false,
}: ChronometerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    angle: 0,
    balancePhase: 0,
    lastTickBucket: -1,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let isRunning = false;
    let lastTime = performance.now();

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const shouldAnimate = () =>
      bpm > 0 &&
      mode !== "frozen" &&
      !prefersReducedMotion &&
      (typeof document === "undefined" || !document.hidden);

    const drawFrame = (now: number, advancePhysics: boolean) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2 + 8;
      const r = size * 0.41;

      if (advancePhysics && bpm > 0 && mode !== "frozen") {
        const beatsPerSec = bpm / 60;
        stateRef.current.angle += dt * beatsPerSec * (Math.PI / 15);
        stateRef.current.balancePhase += dt * beatsPerSec * Math.PI * 2;

        if (enableAudioTicks) {
          const tickBucket = Math.floor(stateRef.current.balancePhase / Math.PI);
          if (tickBucket !== stateRef.current.lastTickBucket) {
            stateRef.current.lastTickBucket = tickBucket;
            const fever = Math.max(0, Math.min(1, (bpm - 60) / 180));
            soundEngine.tick(fever);
          }
        }
      }

      // Outer ambient aura
      const auraGrad = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.22);
      if (mode === "fever") {
        auraGrad.addColorStop(0, "rgba(217, 78, 52, 0.22)");
        auraGrad.addColorStop(1, "rgba(217, 78, 52, 0)");
      } else if (mode === "frozen") {
        auraGrad.addColorStop(0, "rgba(78, 205, 196, 0.22)");
        auraGrad.addColorStop(1, "rgba(78, 205, 196, 0)");
      } else if (mode === "silver") {
        auraGrad.addColorStop(0, "rgba(216, 226, 236, 0.25)");
        auraGrad.addColorStop(1, "rgba(216, 226, 236, 0)");
      } else {
        auraGrad.addColorStop(0, "rgba(212, 160, 84, 0.18)");
        auraGrad.addColorStop(1, "rgba(212, 160, 84, 0)");
      }
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.22, 0, Math.PI * 2);
      ctx.fill();

      // Top bow ring (pocket watch loop)
      ctx.strokeStyle = mode === "silver" ? "#d8e2ec" : "#c89646";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy - r - 12, 11, Math.PI * 0.85, Math.PI * 0.15, false);
      ctx.stroke();

      // Knurled crown stem at 12 o'clock
      const crownW = 22;
      const crownH = 11;
      const crownX = cx - crownW / 2;
      const crownY = cy - r - 13;
      const crownGrad = ctx.createLinearGradient(crownX, crownY, crownX + crownW, crownY);
      crownGrad.addColorStop(0, "#6e4f22");
      crownGrad.addColorStop(0.5, mode === "silver" ? "#f1f5f9" : "#f0c878");
      crownGrad.addColorStop(1, "#6e4f22");
      ctx.fillStyle = crownGrad;
      ctx.beginPath();
      ctx.roundRect(crownX, crownY, crownW, crownH, 3);
      ctx.fill();

      ctx.strokeStyle = "rgba(15, 10, 6, 0.55)";
      ctx.lineWidth = 1;
      for (let gx = crownX + 3; gx < crownX + crownW - 2; gx += 3) {
        ctx.beginPath();
        ctx.moveTo(gx, crownY + 1);
        ctx.lineTo(gx, crownY + crownH - 1);
        ctx.stroke();
      }

      // Outer Metallic Bezel
      const bezelGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      if (mode === "silver") {
        bezelGrad.addColorStop(0, "#9aa8b8");
        bezelGrad.addColorStop(0.35, "#f8fafc");
        bezelGrad.addColorStop(0.7, "#808e9e");
        bezelGrad.addColorStop(1, "#cbd5e1");
      } else {
        bezelGrad.addColorStop(0, "#7c5826");
        bezelGrad.addColorStop(0.35, "#f0c878");
        bezelGrad.addColorStop(0.7, "#6b491c");
        bezelGrad.addColorStop(1, "#d4a054");
      }
      ctx.fillStyle = bezelGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Inner Obsidian Enamel Dial
      const dialR = r * 0.89;
      const dialGrad = ctx.createRadialGradient(cx, cy - dialR * 0.2, 4, cx, cy, dialR);
      dialGrad.addColorStop(0, "#1d1814");
      dialGrad.addColorStop(0.75, "#0e0b09");
      dialGrad.addColorStop(1, "#060504");
      ctx.fillStyle = dialGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, dialR, 0, Math.PI * 2);
      ctx.fill();

      // Minute railroad track & 12 hour markers
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const isHour = i % 5 === 0;
        const rIn = dialR * (isHour ? 0.81 : 0.87);
        const rOut = dialR * 0.93;
        ctx.strokeStyle = isHour
          ? mode === "fever"
            ? "#f0a068"
            : "#e5c178"
          : "rgba(212, 160, 84, 0.32)";
        ctx.lineWidth = isHour ? 2 : 0.9;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
        ctx.stroke();
      }

      // Exposed Skeleton Escapement Window at 6 o'clock (Balance Wheel)
      const escX = cx;
      const escY = cy + dialR * 0.42;
      const escR = dialR * 0.26;

      ctx.fillStyle = "#070605";
      ctx.beginPath();
      ctx.arc(escX, escY, escR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(212, 160, 84, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const swing = Math.sin(stateRef.current.balancePhase) * 0.85;
      ctx.save();
      ctx.translate(escX, escY);
      ctx.rotate(swing);
      ctx.strokeStyle = mode === "fever" ? "#ff7854" : "#f0c878";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, escR * 0.76, 0, Math.PI * 2);
      ctx.stroke();
      for (let s = 0; s < 3; s++) {
        const sa = (s * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(sa) * escR * 0.76, Math.sin(sa) * escR * 0.76);
        ctx.stroke();
      }
      ctx.fillStyle = "#e11d48";
      ctx.beginPath();
      ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw Hour, Minute & Second hands UNDER the recessed enamel cartouche plaque
      // so rotating hands never obscure "ŚWIADEK DZIEJÓW" or dateLabel ("GORĄCZKA · KROK 1/4")!
      const hourAngle = stateRef.current.angle * 0.15 - Math.PI / 3;
      const minAngle = stateRef.current.angle - Math.PI / 6;

      ctx.strokeStyle = mode === "silver" ? "#e2e8f0" : "#e6be74";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(
        cx + Math.cos(hourAngle) * dialR * 0.48,
        cy + Math.sin(hourAngle) * dialR * 0.48
      );
      ctx.stroke();

      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(
        cx + Math.cos(minAngle) * dialR * 0.72,
        cy + Math.sin(minAngle) * dialR * 0.72
      );
      ctx.stroke();

      const secAngle = stateRef.current.angle * 6 - Math.PI / 2;
      ctx.strokeStyle =
        mode === "fever"
          ? "#ef4444"
          : mode === "frozen"
          ? "#4ecdc4"
          : mode === "silver"
          ? "#f8fafc"
          : "#d4a054";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(
        cx - Math.cos(secAngle) * dialR * 0.16,
        cy - Math.sin(secAngle) * dialR * 0.16
      );
      ctx.lineTo(
        cx + Math.cos(secAngle) * dialR * 0.8,
        cy + Math.sin(secAngle) * dialR * 0.8
      );
      ctx.stroke();

      // Center cap pin
      ctx.fillStyle = "#f0c878";
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Enamel Nameplate Cartouche ABOVE hands (100% legible at any hand angle!)
      const plaqueW = dialR * 1.34;
      const plaqueH = dialR * 0.38;
      const plaqueX = cx - plaqueW / 2;
      const plaqueY = cy - dialR * 0.5;
      ctx.fillStyle = "rgba(11, 9, 7, 0.9)";
      ctx.strokeStyle =
        mode === "fever"
          ? "rgba(255, 122, 89, 0.45)"
          : mode === "frozen"
          ? "rgba(78, 205, 196, 0.45)"
          : "rgba(212, 160, 84, 0.42)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(plaqueX, plaqueY, plaqueW, plaqueH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(240, 200, 120, 0.92)";
      ctx.font = `600 ${Math.max(8, Math.round(size * 0.039))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("ŚWIADEK DZIEJÓW", cx, plaqueY + plaqueH * 0.41, plaqueW - 10);

      ctx.fillStyle =
        mode === "fever"
          ? "#ff8a6c"
          : mode === "frozen"
          ? "#7ee8e0"
          : mode === "silver"
          ? "#e2e8f0"
          : "#dfd6c7";
      ctx.font = `700 ${Math.max(9, Math.round(size * 0.044))}px monospace`;
      ctx.fillText(dateLabel, cx, plaqueY + plaqueH * 0.81, plaqueW - 10);

      ctx.restore();
    };

    const tickLoop = (now: number) => {
      if (!shouldAnimate()) {
        isRunning = false;
        drawFrame(now, false);
        return;
      }
      drawFrame(now, true);
      rafId = requestAnimationFrame(tickLoop);
    };

    const syncLoopState = () => {
      if (shouldAnimate()) {
        if (!isRunning) {
          isRunning = true;
          lastTime = performance.now();
          rafId = requestAnimationFrame(tickLoop);
        }
      } else {
        if (isRunning) {
          cancelAnimationFrame(rafId);
          isRunning = false;
        }
        drawFrame(performance.now(), false);
      }
    };

    syncLoopState();
    document.addEventListener("visibilitychange", syncLoopState);
    return () => {
      document.removeEventListener("visibilitychange", syncLoopState);
      cancelAnimationFrame(rafId);
      isRunning = false;
    };
  }, [bpm, mode, dateLabel, size, enableAudioTicks]);

  return (
    <div className="relative inline-flex flex-col items-center select-none">
      {onCrownAction && crownLabel && (
        <button
          type="button"
          onClick={onCrownAction}
          className={`group relative z-10 mb-1.5 inline-flex items-center gap-2 min-h-[44px] rounded-full border px-4 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase transition-all cursor-pointer ${
            crownPulse
              ? "border-[#f0c878] bg-[#d4a054]/20 text-[#f0c878] shadow-[0_0_24px_rgba(212,160,84,0.45)] animate-pulse"
              : "border-white/15 bg-white/5 text-[#d4a054] hover:border-[#f0c878]/60 hover:bg-[#d4a054]/15"
          }`}
        >
          <span className="inline-block h-2 w-2 rounded-full bg-current" aria-hidden="true" />
          <span>{crownLabel}</span>
        </button>
      )}
      <canvas
        ref={canvasRef}
        onClick={onCrownAction}
        style={{ width: `${size}px`, height: `${size}px` }}
        className={onCrownAction ? "cursor-pointer" : ""}
        role="img"
        aria-label={`Chronometr Świadka Dziejów — ${dateLabel}, tempo ${bpm} uderzeń na minutę`}
      />
      <div className="mt-1 flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase text-[#b5aa99]">
        <span>
          {mode === "frozen"
            ? "CZAS ZATRZYMANY · 0 BPM"
            : mode === "silver"
            ? `RYTM KRUSZCU · ${bpm} BPM`
            : `TĘTNO RYNKU · ${bpm} BPM`}
        </span>
      </div>
    </div>
  );
}
