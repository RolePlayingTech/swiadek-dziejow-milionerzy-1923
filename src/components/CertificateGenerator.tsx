"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download, Share2, Check, Sparkles } from "lucide-react";

export interface CertificateData {
  personaTitle: string;
  personaId: string;
  savedPct: number;
  archetypeTitle: string;
  archetypeSubtitle: string;
  zloty1924Equivalent: number;
  goldGrams: number;
  modernPlnGoldValue: number;
  intuitionErrorFactor: number;
  subscribedShares: number;
  percentileBeat: number;
}

function drawGuillocheBorder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pad: number
) {
  ctx.save();
  ctx.strokeStyle = "rgba(212, 160, 84, 0.45)";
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
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/milionerzy-1923?p=${encodeURIComponent(
          data.personaId
        )}&s=${Math.round(data.savedPct)}&zl=${Math.round(
          data.zloty1924Equivalent
        )}&a=${encodeURIComponent(data.archetypeTitle)}`
      : "https://swiadek-dziejow.pl/milionerzy-1923";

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

    const topOffset = aspect === "9:16" ? 150 : 108;

    // Header Kicker
    ctx.fillStyle = "#d4a054";
    ctx.font = "600 23px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ŚWIADEK DZIEJÓW · ARCHIWUM SKARBOWE RP · WARSZAWA 28 IV 1924", w / 2, topOffset);

    // Main Ornamental Title
    ctx.fillStyle = "#f3ede2";
    ctx.font = "700 58px Georgia, serif";
    ctx.fillText("ŚWIADECTWO PRZETRWANIA", w / 2, topOffset + 78);

    ctx.fillStyle = "#b5aa99";
    ctx.font = "400 26px sans-serif";
    ctx.fillText(`Rola: ${data.personaTitle}`, w / 2, topOffset + 128);

    // Divider line
    ctx.strokeStyle = "rgba(212, 160, 84, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(140, topOffset + 166);
    ctx.lineTo(w - 140, topOffset + 166);
    ctx.stroke();

    // Giant Survival Metric
    const centerBlockY = aspect === "9:16" ? topOffset + 320 : topOffset + 275;
    ctx.fillStyle = "#f0c878";
    ctx.font = "700 148px Georgia, serif";
    ctx.fillText(`${Math.round(data.savedPct)}%`, w / 2, centerBlockY);

    ctx.fillStyle = "#f3ede2";
    ctx.font = "600 30px sans-serif";
    ctx.fillText(
      "OCALONEJ SIŁY NABYWCZEJ W HIPERINFLACJI 35 715%",
      w / 2,
      centerBlockY + 56
    );

    ctx.fillStyle = "#4ecdc4";
    ctx.font = "600 24px monospace";
    ctx.fillText(
      `Wynik lepszy niż u ${data.percentileBeat}% badanych mieszkańców Warszawy`,
      w / 2,
      centerBlockY + 98
    );

    // Archetype Badge Box
    const boxY = centerBlockY + (aspect === "9:16" ? 165 : 138);
    ctx.fillStyle = "rgba(212, 160, 84, 0.09)";
    ctx.strokeStyle = "rgba(212, 160, 84, 0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(110, boxY, w - 220, 170, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#d4a054";
    ctx.font = "600 20px monospace";
    ctx.fillText("NADANY ARCHETYP HISTORYCZNY", w / 2, boxY + 46);

    ctx.fillStyle = "#f3ede2";
    ctx.font = "700 42px Georgia, serif";
    ctx.fillText(`„${data.archetypeTitle}”`, w / 2, boxY + 102);

    ctx.fillStyle = "#b5aa99";
    ctx.font = "400 23px sans-serif";
    ctx.fillText(data.archetypeSubtitle, w / 2, boxY + 144);

    // 3 Hard Historical Numbers Grid
    const gridY = boxY + (aspect === "9:16" ? 235 : 208);
    const colW = (w - 220) / 3;
    const stats = [
      {
        label: "WYMIANA 1 800 000 : 1",
        val: `${data.zloty1924Equivalent} zł`,
        sub: "w srebrze Grabskiego (1924)",
      },
      {
        label: "PARYTET KRUSZCU",
        val: `${data.goldGrams.toFixed(1)} g`,
        sub: `czystego złota (~${data.modernPlnGoldValue.toLocaleString("pl-PL")} PLN dziś)`,
      },
      {
        label: "SZOK INTUICJI (GUS)",
        val:
          data.intuitionErrorFactor <= 1.35
            ? "Trafienie!"
            : `${data.intuitionErrorFactor.toFixed(1)}×`,
        sub: "rozrzut wobec skoku cen 1923",
      },
    ];

    stats.forEach((st, idx) => {
      const cx = 110 + colW * idx + colW / 2;
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(110 + colW * idx + 8, gridY, colW - 16, 175, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#b5aa99";
      ctx.font = "600 16px monospace";
      ctx.fillText(st.label, cx, gridY + 42);

      ctx.fillStyle = "#f0c878";
      ctx.font = "700 44px Georgia, serif";
      ctx.fillText(st.val, cx, gridY + 102);

      ctx.fillStyle = "#d6cec2";
      ctx.font = "400 18px sans-serif";
      ctx.fillText(st.sub, cx, gridY + 142);
    });

    // Crimson Wax Seal of Świadek Dziejów
    const sealY = h - (aspect === "9:16" ? 255 : 185);
    ctx.fillStyle = "#7f1d1d";
    ctx.beginPath();
    ctx.arc(w / 2, sealY - 48, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f0c878";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#f0c878";
    ctx.font = "700 22px Georgia, serif";
    ctx.fillText("Ś·D", w / 2, sealY - 40);

    // Footer Challenge
    ctx.fillStyle = "#f3ede2";
    ctx.font = "600 25px Georgia, serif";
    ctx.fillText(
      "„Poświadczam własnym zegarkiem — byłem przy tym.” — Świadek Dziejów",
      w / 2,
      sealY + 26
    );

    ctx.fillStyle = "#d4a054";
    ctx.font = "700 24px monospace";
    ctx.fillText("Sprawdź siebie: swiadek-dziejow.pl/milionerzy-1923", w / 2, sealY + 68);
  }, [aspect, data]);

  useEffect(() => {
    drawCertificate();
  }, [drawCertificate]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `swiadectwo-1924-${data.personaId}-${aspect.replace(":", "x")}.png`;
    a.click();
  };

  const handleShare = async () => {
    const shareText = `W symulacji „Milionerzy bez Chleba (1923–1924)” jako ${data.personaTitle} ocaliłem ${Math.round(
      data.savedPct
    )}% siły nabywczej (${data.zloty1924Equivalent} srebrnych złotych Grabskiego = ${data.goldGrams.toFixed(
      1
    )} g złota). Czy przetrwasz tydzień, w którym dolar kosztował 9,3 mln marek?`;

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
            <Sparkles className="w-3.5 h-3.5" />
            Artefakt do udostępnienia · Bank Polski SA (28 IV 1924)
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
            className={`px-3 py-1.5 rounded-md text-xs font-mono transition cursor-pointer ${
              aspect === "4:5"
                ? "bg-[#d4a054] text-black font-bold"
                : "text-[#b5aa99] hover:text-white"
            }`}
          >
            4:5 (FB / X / Wykop)
          </button>
          <button
            type="button"
            onClick={() => setAspect("9:16")}
            className={`px-3 py-1.5 rounded-md text-xs font-mono transition cursor-pointer ${
              aspect === "9:16"
                ? "bg-[#d4a054] text-black font-bold"
                : "text-[#b5aa99] hover:text-white"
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
          <p className="text-sm text-[#d6cec2] leading-relaxed">
            Karta została wygenerowana bezpośrednio w Twojej przeglądarce w oparciu o Twój przebieg
            jesieni 1923 r. oraz parytet wymiany Władysława Grabskiego (
            <span className="font-mono text-[#f0c878]">1 zł = 1 800 000 mkp = 0,2903 g złota</span>
            ).
          </p>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#d4a054] to-[#f0c878] px-5 py-3.5 text-sm font-bold text-[#090706] shadow-lg hover:brightness-110 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Pobierz Świadectwo PNG ({aspect})</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-2.5 rounded-xl border border-[#d4a054]/50 bg-[#d4a054]/10 px-5 py-3.5 text-sm font-semibold text-[#f0c878] hover:bg-[#d4a054]/20 transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#4ecdc4]" /> : <Share2 className="w-4 h-4" />}
              <span>
                {copied
                  ? "Skopiowano wyzwanie i link do schowka!"
                  : "Wyślij znajomemu wyzwanie (Link + Wynik)"}
              </span>
            </button>
          </div>

          <div className="rounded-lg border border-white/10 bg-black/40 p-3">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#b5aa99] mb-1">
              Twój link wyzwania z dynamicznym podglądem OpenGraph:
            </p>
            <p className="text-xs font-mono text-[#4ecdc4] break-all select-all">{shareUrl}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
