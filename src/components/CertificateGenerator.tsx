"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download, Share2, Check, Sparkles, UserCheck } from "lucide-react";
import { CANONICAL_URL, sanitizeSigner } from "@/lib/challengeCodec";
import { trackGameShareCard } from "@/lib/analytics";

export interface CertificateData {
  personaTitle: string;
  personaId: string;
  isFeminine?: boolean;
  savedPct: number;
  archetypeTitle: string;
  archetypeSubtitle: string;
  zloty1924Equivalent: number;
  goldGrams: number;
  modernPlnGoldValue: number;
  intuitionErrorFactor: number | null;
  subscribedShares: number;
  percentileBeat: number;
  shoesHoursNov1923: number;
  rentHoursNov1923: number;
  runId?: string;
  initialShareUrl?: string | null;
  guessedJan1924BreadMkp?: number;
  chosePkoTrap?: boolean;
}

function drawGuillocheBorder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pad: number
) {
  ctx.save();
  ctx.strokeStyle = "rgba(212, 160, 84, 0.48)";
  ctx.lineWidth = 3;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  ctx.strokeStyle = "rgba(240, 200, 120, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad + 14, pad + 14, w - (pad + 14) * 2, h - (pad + 14) * 2);

  // Hypotrochoid guilloche rosette watermark in center
  ctx.translate(w / 2, h * 0.48);
  ctx.strokeStyle = "rgba(212, 160, 84, 0.08)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  const R = w * 0.28;
  const r = w * 0.095;
  const d = w * 0.16;
  for (let i = 0; i <= 900; i++) {
    const t = (i / 900) * Math.PI * 2 * 19;
    const x = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
    const y = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

export default function CertificateGenerator({ data }: { data: CertificateData }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [aspect, setAspect] = useState<"4:5" | "9:16">("4:5");
  const [signerName, setSignerName] = useState<string>("");
  const [customSigned, setCustomSigned] = useState<{
    signer: string;
    url: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const cleanSigner = sanitizeSigner(signerName) ?? "";

  // Re-sign HMAC challenge token via deduplicated runId when valid signerName is entered
  useEffect(() => {
    if (!cleanSigner || !data.runId) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch("/milionerzy-1923/api/stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          runId: data.runId,
          personaId: data.personaId,
          savedPurchasingPowerPct: Math.round(data.savedPct),
          guessedJan1924BreadMkp: data.guessedJan1924BreadMkp ?? 60_000,
          chosePkoTrap: Boolean(data.chosePkoTrap),
          subscribedShares: data.subscribedShares,
          zloty1924Equivalent: Math.round(data.zloty1924Equivalent),
          archetype: data.archetypeTitle,
          signerName: cleanSigner,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (res && typeof res.shareUrl === "string") {
            setCustomSigned({ signer: cleanSigner, url: res.shareUrl });
          }
        })
        .catch(() => {});
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    cleanSigner,
    data.runId,
    data.personaId,
    data.savedPct,
    data.guessedJan1924BreadMkp,
    data.chosePkoTrap,
    data.subscribedShares,
    data.zloty1924Equivalent,
    data.archetypeTitle,
  ]);

  const shareUrl =
    (cleanSigner && customSigned?.signer === cleanSigner ? customSigned.url : null) ||
    data.initialShareUrl ||
    CANONICAL_URL;

  const drawCertificate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 1080;
    const h = aspect === "4:5" ? 1350 : 1920;
    canvas.width = w;
    canvas.height = h;

    // Deep archival obsidian-mahogany background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0d0a08");
    bg.addColorStop(0.5, "#15100c");
    bg.addColorStop(1, "#090706");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Warm radial glow
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.34, 40, w * 0.5, h * 0.34, w * 0.65);
    glow.addColorStop(0, "rgba(212, 160, 84, 0.16)");
    glow.addColorStop(1, "rgba(212, 160, 84, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    drawGuillocheBorder(ctx, w, h, 44);

    const topOffset = aspect === "9:16" ? 145 : 104;

    // Header Kicker
    ctx.fillStyle = "#d4a054";
    ctx.font = "600 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "ŚWIADEK DZIEJÓW · ARCHIWUM SKARBOWE RP · WARSZAWA 28 IV 1924",
      w / 2,
      topOffset,
      w - 160
    );

    // Main Ornamental Title
    ctx.fillStyle = "#f3ede2";
    ctx.font = "700 56px Georgia, serif";
    ctx.fillText("ŚWIADECTWO PRZETRWANIA", w / 2, topOffset + 74, w - 160);

    ctx.fillStyle = "#c2b7a6";
    ctx.font = "400 25px sans-serif";
    const holderLine = cleanSigner
      ? `Okaziciel: ${cleanSigner} · Rola: ${data.personaTitle}`
      : `Rola: ${data.personaTitle}`;
    ctx.fillText(holderLine, w / 2, topOffset + 122, w - 180);

    // Divider line
    ctx.strokeStyle = "rgba(212, 160, 84, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(140, topOffset + 156);
    ctx.lineTo(w - 140, topOffset + 156);
    ctx.stroke();

    // Giant Survival Metric
    const centerBlockY = aspect === "9:16" ? topOffset + 310 : topOffset + 264;
    ctx.fillStyle = "#f0c878";
    ctx.font = "700 142px Georgia, serif";
    ctx.fillText(`${Math.round(data.savedPct)}%`, w / 2, centerBlockY, w - 200);

    ctx.fillStyle = "#f3ede2";
    ctx.font = "600 28px sans-serif";
    ctx.fillText(
      "OCALONEJ SIŁY NABYWCZEJ W HIPERINFLACJI 35 715%",
      w / 2,
      centerBlockY + 52,
      w - 180
    );

    ctx.fillStyle = "#4ecdc4";
    ctx.font = "600 23px monospace";
    ctx.fillText(
      `Wynik lepszy niż u ${data.percentileBeat}% badanych mieszkańców Warszawy`,
      w / 2,
      centerBlockY + 92,
      w - 180
    );

    // Archetype Badge Box
    const boxY = centerBlockY + (aspect === "9:16" ? 150 : 124);
    ctx.fillStyle = "rgba(212, 160, 84, 0.09)";
    ctx.strokeStyle = "rgba(212, 160, 84, 0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(110, boxY, w - 220, 166, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#d4a054";
    ctx.font = "600 19px monospace";
    ctx.fillText("NADANY ARCHETYP HISTORYCZNY", w / 2, boxY + 44, w - 270);

    ctx.fillStyle = "#f3ede2";
    ctx.font = "700 38px Georgia, serif";
    ctx.fillText(`„${data.archetypeTitle}”`, w / 2, boxY + 98, w - 260);

    ctx.fillStyle = "#c2b7a6";
    ctx.font = "400 22px sans-serif";
    ctx.fillText(data.archetypeSubtitle, w / 2, boxY + 140, w - 260);

    // 3 Hard Historical Numbers Grid
    const gridY = boxY + (aspect === "9:16" ? 220 : 194);
    const colW = (w - 220) / 3;
    const goldStr = data.goldGrams.toFixed(1).replace(".", ",");
    const intuitionStr =
      data.intuitionErrorFactor === null
        ? "Pominięto"
        : data.intuitionErrorFactor <= 1.35
        ? "Trafienie!"
        : `${data.intuitionErrorFactor.toFixed(1).replace(".", ",")}×`;

    const stats = [
      {
        label: "WYMIANA 1 800 000 : 1",
        val: `${data.zloty1924Equivalent} zł`,
        sub: "w parytecie złotym 1924",
      },
      {
        label: "PARYTET ZŁOTA (9/31 g)",
        val: `${goldStr} g`,
        sub: `Au (~${data.modernPlnGoldValue.toLocaleString("pl-PL")} PLN dziś)`,
      },
      {
        label: "SZOK INTUICJI (GUS)",
        val: intuitionStr,
        sub: "rozrzut wobec cen I 1924",
      },
    ];

    stats.forEach((st, idx) => {
      const cx = 110 + colW * idx + colW / 2;
      const cardInnerMaxW = colW - 36;
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(110 + colW * idx + 8, gridY, colW - 16, 170, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#c2b7a6";
      ctx.font = "600 15px monospace";
      ctx.fillText(st.label, cx, gridY + 40, cardInnerMaxW);

      ctx.fillStyle = "#f0c878";
      ctx.font = "700 42px Georgia, serif";
      ctx.fillText(st.val, cx, gridY + 98, cardInnerMaxW);

      ctx.fillStyle = "#e2dad0";
      ctx.font = "400 17px sans-serif";
      ctx.fillText(st.sub, cx, gridY + 138, cardInnerMaxW);
    });

    // Viral 1923 Work-Time Paradox Strip
    const paradoxY = gridY + (aspect === "9:16" ? 225 : 204);
    ctx.fillStyle = "#d4a054";
    ctx.font = "600 20px monospace";
    ctx.fillText(
      `PARADOKS XI 1923: 1 para butów = ${data.shoesHoursNov1923} godz. pracy · 1 mies. czynszu = ${data.rentHoursNov1923} godz. pracy!`,
      w / 2,
      paradoxY,
      w - 180
    );

    // Crimson Wax Seal of Świadek Dziejów
    const sealY = h - (aspect === "9:16" ? 235 : 168);
    ctx.fillStyle = "#7f1d1d";
    ctx.beginPath();
    ctx.arc(w / 2, sealY - 46, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f0c878";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#f0c878";
    ctx.font = "700 22px Georgia, serif";
    ctx.fillText("SD", w / 2, sealY - 39);

    // Footer Challenge
    ctx.fillStyle = "#f3ede2";
    ctx.font = "600 24px Georgia, serif";
    ctx.fillText(
      "„Poświadczam własnym zegarkiem — byłem przy tym.” — Świadek Dziejów",
      w / 2,
      sealY + 24,
      w - 160
    );

    ctx.fillStyle = "#d4a054";
    ctx.font = "700 23px monospace";
    ctx.fillText("Sprawdź siebie: swiadek-dziejow.pl/milionerzy-1923", w / 2, sealY + 64, w - 160);
  }, [aspect, cleanSigner, data]);

  useEffect(() => {
    drawCertificate();
  }, [drawCertificate]);

  const handleDownload = () => {
    trackGameShareCard();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `swiadectwo-1924-${data.personaId}-${aspect.replace(":", "x")}.png`;
    a.click();
  };

  const handleShare = async () => {
    trackGameShareCard();
    const verb = data.isFeminine ? "ocaliłam" : "ocaliłem";
    const goldStr = data.goldGrams.toFixed(1).replace(".", ",");
    const shareText = `W symulacji „Milionerzy bez Chleba (1923–1924)” jako ${data.personaTitle} ${verb} ${Math.round(
      data.savedPct
    )}% siły nabywczej (${data.zloty1924Equivalent} zł w parytecie złota Grabskiego = ${goldStr} g Au). Czy przetrwasz tydzień, w którym dolar skoczył do 10,1 mln marek?`;

    const canvas = canvasRef.current;
    if (canvas && typeof navigator !== "undefined" && navigator.share) {
      try {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), "image/png")
        );
        if (blob) {
          const file = new File([blob], "swiadectwo-1924.png", { type: "image/png" });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: "Milionerzy bez Chleba: Gorączka 1923–1924",
              text: shareText,
              url: shareUrl,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({
          title: "Milionerzy bez Chleba: Gorączka 1923–1924",
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy if user cancels or WebView blocks share
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="archival-frame rounded-2xl bg-[#120e0b]/95 p-5 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-mono tracking-[0.25em] uppercase text-[#d4a054] flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Artefakt do udostępnienia · Bank Polski SA (28 IV 1924)</span>
          </p>
          <h3
            className="text-2xl md:text-3xl font-bold text-[#f3ede2] mt-1"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Twoje Imienne Świadectwo Skarbowe
          </h3>
        </div>

        <div className="inline-flex rounded-lg border border-white/10 bg-black/40 p-1 self-start">
          <button
            type="button"
            onClick={() => setAspect("4:5")}
            className={`min-h-[44px] px-3.5 py-2 rounded-md text-xs font-mono transition cursor-pointer ${
              aspect === "4:5"
                ? "bg-[#d4a054] text-black font-bold"
                : "text-[#c2b7a6] hover:text-white"
            }`}
          >
            4:5 (FB / X / Wykop)
          </button>
          <button
            type="button"
            onClick={() => setAspect("9:16")}
            className={`min-h-[44px] px-3.5 py-2 rounded-md text-xs font-mono transition cursor-pointer ${
              aspect === "9:16"
                ? "bg-[#d4a054] text-black font-bold"
                : "text-[#c2b7a6] hover:text-white"
            }`}
          >
            9:16 (IG Stories / TikTok)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 flex justify-center">
          <canvas
            ref={canvasRef}
            className="w-full max-w-[380px] h-auto rounded-xl border border-[#d4a054]/30 shadow-2xl"
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Optional Name / Nickname Signer Input */}
          <div className="rounded-xl border border-[#d4a054]/30 bg-[#0b0907] p-3.5">
            <label
              htmlFor="certificate-signer-input"
              className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#d4a054] mb-1.5"
            >
              <UserCheck className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Podpisz Świadectwo (opcjonalnie imię lub pseudonim):</span>
            </label>
            <input
              id="certificate-signer-input"
              type="text"
              maxLength={28}
              value={signerName}
              onChange={(e) => setSignerName(e.target.value)}
              placeholder="np. Jan z Woli / Anna"
              className="w-full min-h-[44px] rounded-lg border border-white/15 bg-[#15110d] px-3 py-2 text-sm text-[#f3ede2] placeholder:text-[#8f8476] focus:border-[#f0c878] focus:outline-none"
            />
          </div>

          <p className="text-sm text-[#d6cec2] leading-relaxed">
            Karta generuje się bezpośrednio w przeglądarce w oparciu o Twój przebieg jesieni 1923 r.
            oraz ustawowy parytet wymiany Władysława Grabskiego (
            <span className="font-mono text-[#f0c878]">1 zł = 1 800 000 mkp = 9/31 g złota</span>
            ).
          </p>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="min-h-[48px] flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-5 py-3.5 text-sm font-bold text-[#090706] shadow-lg hover:brightness-110 transition cursor-pointer"
            >
              <Download className="w-4 h-4 flex-shrink-0" />
              <span>Pobierz Świadectwo PNG ({aspect})</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="min-h-[48px] flex items-center justify-center gap-2.5 rounded-xl border border-[#d4a054]/50 bg-[#d4a054]/10 px-5 py-3.5 text-sm font-semibold text-[#f0c878] hover:bg-[#d4a054]/20 transition cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-[#4ecdc4] flex-shrink-0" />
              ) : (
                <Share2 className="w-4 h-4 flex-shrink-0" />
              )}
              <span>
                {copied
                  ? "Skopiowano wyzwanie i link do schowka!"
                  : "Wyślij znajomemu wyzwanie (Link + Wynik)"}
              </span>
            </button>
          </div>

          <div className="rounded-lg border border-white/10 bg-black/40 p-3">
            <p className="text-[10.5px] font-mono uppercase tracking-wider text-[#c2b7a6] mb-1">
              Twój podpisany kryptograficznie link wyzwania (OpenGraph):
            </p>
            <p className="text-xs font-mono text-[#4ecdc4] break-all select-all">{shareUrl}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
