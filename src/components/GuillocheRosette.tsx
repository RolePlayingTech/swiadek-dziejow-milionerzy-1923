"use client";

import React, { useMemo } from "react";

interface GuillocheRosetteProps {
  className?: string;
  stroke?: string;
  size?: number;
}

/**
 * Mathematical hypotrochoid engraving pattern inspired by 1923 PKKP & 1924 Bank Polski banknotes.
 */
export default function GuillocheRosette({
  className = "",
  stroke = "rgba(212, 160, 84, 0.22)",
  size = 220,
}: GuillocheRosetteProps) {
  const pathData = useMemo(() => {
    const R = 82;
    const r = 29;
    const d = 48;
    const points: string[] = [];
    const totalSteps = 720;
    const maxT = Math.PI * 2 * 29;

    for (let i = 0; i <= totalSteps; i++) {
      const t = (i / totalSteps) * maxT;
      const x = 110 + (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
      const y = 110 + (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
      points.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`);
    }
    return points.join(" ") + " Z";
  }, []);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d={pathData} stroke={stroke} strokeWidth="0.75" />
      <circle cx="110" cy="110" r="96" stroke={stroke} strokeWidth="0.6" strokeDasharray="3 3" />
      <circle cx="110" cy="110" r="42" stroke={stroke} strokeWidth="0.6" />
    </svg>
  );
}
