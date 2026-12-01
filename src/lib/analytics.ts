"use client";

/**
 * Mumro Analytics conversion helper for Milionerzy bez Chleba 1923–1924.
 * Sends cookie-free GET keepalive beacons to Mumro collect.gif (`et=conversion`).
 * Never throws, never blocks UI or navigation, and sends zero PII.
 */

const MUMRO_PROJECT_ID = "wa_DRu7oiXMoXiW117JsnANN4fb";
const MUMRO_COLLECT_ENDPOINT = "https://app.mumro.io/api/website-analytics/collect.gif";

export type MilionerzyAnalyticsGoal =
  | "milionerzy_start"
  | "milionerzy_complete"
  | "game_share_card"
  | "outbound_youtube_click"
  | "eco_cross_nav";

declare global {
  interface Window {
    __SWIADEK_E2E_ANALYTICS_TEST__?: boolean;
  }
}

function isAutomatedOrLocal(): boolean {
  if (typeof window === "undefined") return true;
  if (window.__SWIADEK_E2E_ANALYTICS_TEST__ === true) return false;
  if (typeof navigator !== "undefined" && navigator.webdriver) return true;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1";
}

const firedOnceGoals = new Set<string>();

export function trackMumroConversion(
  goal: MilionerzyAnalyticsGoal,
  options?: {
    oncePerSession?: boolean;
    dedupeKey?: string;
    value?: number;
  }
): void {
  if (typeof window === "undefined") return;
  const key = options?.dedupeKey ?? goal;
  if (options?.oncePerSession && firedOnceGoals.has(key)) return;
  if (options?.oncePerSession) firedOnceGoals.add(key);

  if (isAutomatedOrLocal()) return;

  try {
    const params = new URLSearchParams({
      p: MUMRO_PROJECT_ID,
      et: "conversion",
      goal,
      u: `${window.location.origin}${window.location.pathname}`,
      t: String(Date.now()),
    });
    if (typeof options?.value === "number" && Number.isFinite(options.value)) {
      params.set("v", String(Math.round(options.value)));
    }
    const url = `${MUMRO_COLLECT_ENDPOINT}?${params.toString()}`;

    if (typeof window.fetch === "function") {
      window
        .fetch(url, {
          method: "GET",
          mode: "no-cors",
          keepalive: true,
          credentials: "omit",
        })
        .catch(() => {
          // ignore network blockers
        });
      return;
    }

    const img = new Image(1, 1);
    img.src = url;
  } catch {
    // Analytics must never interrupt UX
  }
}

export function trackMilionerzyStart(): void {
  trackMumroConversion("milionerzy_start", { oncePerSession: true });
}

export function trackMilionerzyComplete(savedPct?: number): void {
  trackMumroConversion("milionerzy_complete", {
    oncePerSession: true,
    value: savedPct,
  });
}

export function trackGameShareCard(): void {
  trackMumroConversion("game_share_card");
}

export function trackOutboundYouTubeClick(videoIdOrChannel?: string): void {
  trackMumroConversion("outbound_youtube_click", {
    dedupeKey: videoIdOrChannel ? `yt:${videoIdOrChannel}` : undefined,
  });
}

export function trackEcoCrossNav(destination?: string): void {
  trackMumroConversion("eco_cross_nav", {
    dedupeKey: destination ? `eco:${destination}` : undefined,
  });
}
