"use client";

import React, { useEffect, useRef, useState } from "react";
import { soundEngine } from "@/engine/soundEngine";

interface CafeBillWidgetProps {
  active?: boolean;
  onSurchargeSting?: (surchargeLevel: number) => void;
}

/**
 * Tactile 1923 Warsaw Café "Mała Ziemiańska" receipt where the waiter crosses out
 * the price with a purple indelible pencil if you hesitate!
 */
export default function CafeBillWidget({
  active = true,
  onSurchargeSting,
}: CafeBillWidgetProps) {
  const [surchargeCount, setSurchargeCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(4);
  const stingCallbackRef = useRef(onSurchargeSting);

  useEffect(() => {
    stingCallbackRef.current = onSurchargeSting;
  }, [onSurchargeSting]);

  useEffect(() => {
    if (!active || surchargeCount >= 2) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          soundEngine.stampSurcharge();
          setSurchargeCount((c) => {
            const next = Math.min(2, c + 1);
            if (next !== c) {
              stingCallbackRef.current?.(next);
            }
            return next;
          });
          return 5;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [active, surchargeCount]);

  const baseCoffee = 32_000;
  const basePastry = 18_000;
  const baseTotal = baseCoffee + basePastry; // 50,000 mkp
  const firstJump = 67_500;
  const secondJump = 88_000;

  return (
    <div className="relative mx-auto w-full max-w-sm rounded-lg border border-amber-900/40 bg-[#efe4ce] p-4 text-[#1e1812] shadow-[0_18px_40px_rgba(0,0,0,0.65)] rotate-[-0.5deg]">
      <div className="border-b border-[#1e1812]/25 pb-2 text-center">
        <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#5c4b37]">
          Kawiarnia „Mała Ziemiańska” · ul. Mazowiecka 12
        </p>
        <p className="text-sm font-bold tracking-wide" style={{ fontFamily: "var(--font-serif)" }}>
          RACHUNEK KELNERSKI NR 148
        </p>
      </div>

      <div className="my-3 space-y-1.5 font-mono text-xs">
        <div className="flex justify-between">
          <span>1× Pół czarnej z cukrem</span>
          <span>{baseCoffee.toLocaleString("pl-PL")} mkp</span>
        </div>
        <div className="flex justify-between">
          <span>1× Ciastko napoleońskie</span>
          <span>{basePastry.toLocaleString("pl-PL")} mkp</span>
        </div>

        <div className="border-t border-dashed border-[#1e1812]/30 pt-2 flex justify-between items-center font-bold text-sm">
          <span>RAZEM DO ZAPŁATY:</span>
          <span
            className={
              surchargeCount > 0 ? "line-through text-[#594c3d] decoration-purple-700 decoration-2" : ""
            }
          >
            {baseTotal.toLocaleString("pl-PL")} mkp
          </span>
        </div>

        {surchargeCount >= 1 && (
          <div className="flex justify-between items-center font-bold text-sm text-purple-900 animate-fadeIn">
            <span>Korekta giełdowa 13:15 (+35%):</span>
            <span
              className={
                surchargeCount >= 2 ? "line-through text-[#4a2b52] decoration-red-700 decoration-2" : ""
              }
            >
              {firstJump.toLocaleString("pl-PL")} mkp
            </span>
          </div>
        )}

        {surchargeCount >= 2 && (
          <div className="mt-1 rounded border-2 border-red-800/80 bg-red-900/10 px-2 py-1 flex justify-between items-center font-extrabold text-red-900 rotate-[1deg] animate-fadeIn">
            <span>KURS POPOŁUDNIOWY (+76%):</span>
            <span>{secondJump.toLocaleString("pl-PL")} mkp!</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#1e1812]/20 pt-2 text-[10.5px] font-mono text-[#5c4b37]">
        <span>
          {surchargeCount < 2
            ? `Goniec z giełdy za: ${secondsLeft} s...`
            : "Ołówek kopiowy uszczuplił Twój portfel!"}
        </span>
        <button
          type="button"
          onClick={() => {
            soundEngine.stampSurcharge();
            setSurchargeCount((c) => {
              const next = c >= 2 ? 0 : c + 1;
              if (next > 0 && active) {
                stingCallbackRef.current?.(next);
              }
              return next;
            });
            setSecondsLeft(4);
          }}
          className="min-h-[44px] px-2.5 underline font-semibold text-purple-900 hover:text-black cursor-pointer"
        >
          {surchargeCount >= 2 ? "Zresetuj rachunek" : "Podbij kurs teraz"}
        </button>
      </div>
    </div>
  );
}
