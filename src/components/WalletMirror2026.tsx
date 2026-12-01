"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BASKET_BENCHMARK_PRICES,
  BasketItemId,
  PERSONAS_1923,
  PersonaId,
  REFORM_PARITY_1924,
} from "@/data/warsaw1923Data";
import { soundEngine } from "@/engine/soundEngine";
import { Coins, Clock, Info, Scale } from "lucide-react";

interface WalletMirror2026Props {
  initialPersonaId?: PersonaId;
}

function formatDurationFromMinutes(totalMinutes: number): string {
  const safe = Math.max(1, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} godz.`;
  return `${h} godz. ${m} min`;
}

function fmtPlDecimal(val: number, digits = 2): string {
  return val.toFixed(digits).replace(".", ",");
}

export default function WalletMirror2026({
  initialPersonaId = "slusarz",
}: WalletMirror2026Props) {
  const [selectedPersonaId, setSelectedPersonaId] = useState<PersonaId>(initialPersonaId);

  useEffect(() => {
    setSelectedPersonaId(initialPersonaId);
  }, [initialPersonaId]);

  const selectedPersona = useMemo(
    () => PERSONAS_1923.find((p) => p.id === selectedPersonaId) ?? PERSONAS_1923[0],
    [selectedPersonaId]
  );

  const [userNetPln2026, setUserNetPln2026] = useState<number>(
    selectedPersona.payNov2026NetPln
  );

  useEffect(() => {
    setUserNetPln2026(selectedPersona.payNov2026NetPln);
  }, [selectedPersona]);

  const handleSelectPersona = (id: PersonaId) => {
    soundEngine.windCrown();
    setSelectedPersonaId(id);
  };

  const hourly2026Pln = userNetPln2026 / 168;
  const goldValueOne1924ZlotyPln =
    REFORM_PARITY_1924.pureGoldGramsPerZlotyExact *
    REFORM_PARITY_1924.goldGramPln2026Approx; // ~145,16 PLN (XI 2026 NBP)
  const salaryIn1924GoldZlotys = Math.round(userNetPln2026 / goldValueOne1924ZlotyPln);
  const breadPurchasingPowerRatio =
    BASKET_BENCHMARK_PRICES.bread1kg.nov2026Pln /
    BASKET_BENCHMARK_PRICES.bread1kg.jun1924Zloty; // ~31,67 PLN za 1 zł koszyka chlebowego 1924
  const salaryIn1924BreadZlotys = Math.round(userNetPln2026 / breadPurchasingPowerRatio);

  const comparisonRows = useMemo(() => {
    return selectedPersona.workTimeBasket.map((item) => {
      const ref = BASKET_BENCHMARK_PRICES[item.itemId as BasketItemId];
      const user2026Minutes = Math.max(
        1,
        Math.round((item.priceNov2026Pln / Math.max(1, hourly2026Pln)) * 60)
      );
      const maxMin = Math.max(
        item.nov1923.totalMinutes,
        item.jun1924.totalMinutes,
        user2026Minutes
      );
      return {
        ...item,
        sourceNote: ref.sourceNote,
        user2026Minutes,
        user2026Formatted: formatDurationFromMinutes(user2026Minutes),
        maxMin,
      };
    });
  }, [selectedPersona, hourly2026Pln]);

  return (
    <section className="archival-frame rounded-2xl bg-[#120e0b]/95 p-5 sm:p-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.24em] text-[#d4a054]">
            <Scale className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Lustro Siły Nabywczej · 1923 kontra 1924 kontra 2026</span>
          </span>
          <h3
            className="text-2xl sm:text-3xl font-bold text-[#f3ede2] mt-1.5"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Ile godzin życia kosztował chleb, buty, węgiel i dach nad głową?
          </h3>
          <p className="text-sm text-[#c2b7a6] mt-1.5 max-w-3xl leading-relaxed">
            Nominalne miliony marek mylą intuicję — jedyną uczciwą miarą między epokami jest{" "}
            <strong className="text-[#f3ede2]">czas ludzkiej pracy</strong>. Wybierz zawód z 1923 r.
            i ustaw dzisiejszą pensję netto („na rękę”), aby zobaczyć szokujące różnice i paradoks
            zamrożonych czynszów.
          </p>
        </div>

        {/* Persona Switcher */}
        <div className="flex flex-wrap gap-1.5">
          {PERSONAS_1923.map((p) => {
            const active = p.id === selectedPersonaId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPersona(p.id)}
                className={`min-h-[44px] rounded-lg border px-4 py-2 text-xs font-mono transition cursor-pointer ${
                  active
                    ? "border-[#f0c878] bg-[#d4a054]/20 text-[#f0c878] font-bold"
                    : "border-white/10 bg-white/5 text-[#c2b7a6] hover:text-white"
                }`}
              >
                {p.title.split(" ")[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive 2026 Salary Slider + Dual 1924 Złoty Converter */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6 rounded-xl border border-[#d4a054]/30 bg-[#0b0907] p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="net-pln-2026-slider"
                className="text-xs font-mono uppercase tracking-wider text-[#d4a054]"
              >
                Twoja pensja netto dziś (Listopad 2026 · 168 godz./mies.):
              </label>
              <span className="font-mono text-xl sm:text-2xl font-bold text-[#4ecdc4] whitespace-nowrap">
                {userNetPln2026.toLocaleString("pl-PL")} PLN
              </span>
            </div>

            <input
              id="net-pln-2026-slider"
              type="range"
              min={3500}
              max={25000}
              step={100}
              value={userNetPln2026}
              onChange={(e) => setUserNetPln2026(Number(e.target.value))}
              className="mt-3 w-full min-h-[44px] h-11 rounded-lg appearance-none bg-[#231b13] accent-[#4ecdc4] cursor-ew-resize border border-white/10 px-2"
            />
            <div className="mt-2 flex justify-between text-[11px] font-mono text-[#b5aa99]">
              <span>3 500 PLN</span>
              <span>Stawka: {fmtPlDecimal(hourly2026Pln, 2)} PLN / godz.</span>
              <span>25 000 PLN</span>
            </div>
          </div>

          <div className="mt-4 border-t border-white/10 pt-3 text-xs text-[#c2b7a6] space-y-1">
            <p>
              <strong className="text-[#f3ede2]">{selectedPersona.title}</strong> (XI 1923):{" "}
              <span className="font-mono text-[#f0c878]">
                {selectedPersona.payNov1923Mkp.toLocaleString("pl-PL")} mkp
              </span>{" "}
              ({selectedPersona.monthlyWorkHours1923} godz./mies.)
            </p>
            <p>
              Po reformie Grabskiego (VI 1924):{" "}
              <span className="font-mono text-slate-200">
                {selectedPersona.payJun1924Zloty} zł w parytecie złotym
              </span>{" "}
              ({fmtPlDecimal(selectedPersona.hourlyJun1924Zloty, 2)} zł / godz.)
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-amber-400/25 bg-gradient-to-br from-[#19130c] to-[#0d0a08] p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#f0c878]">
              <Coins className="w-4 h-4 flex-shrink-0" />
              <span>Waga czystego złota (1924)</span>
            </div>
            <div className="my-2">
              <p
                className="text-2xl sm:text-3xl font-bold text-[#f3ede2]"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {salaryIn1924GoldZlotys.toLocaleString("pl-PL")} zł{" "}
                <span className="text-sm font-normal text-[#c2b7a6]">z 1924 r.</span>
              </p>
              <p className="text-xs font-mono text-[#d4a054] mt-0.5">
                ={" "}
                {fmtPlDecimal(
                  userNetPln2026 / REFORM_PARITY_1924.goldGramPln2026Approx,
                  1
                )}{" "}
                g czystego złota Au
              </p>
            </div>
            <p className="text-[11px] text-[#b5aa99] leading-snug">
              1 złoty z 1924 r. miał parytet 9/31 g (0,2903 g) złota (~
              {Math.round(goldValueOne1924ZlotyPln)} PLN w kruszcu wg NBP XI 2026).
            </p>
          </div>

          <div className="rounded-xl border border-[#4ecdc4]/25 bg-gradient-to-br from-[#0d1616] to-[#0a0c0e] p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#4ecdc4]">
              <Clock className="w-4 h-4 flex-shrink-0" />
              <span>Siła chlebowa (VI 1924)</span>
            </div>
            <div className="my-2">
              <p
                className="text-2xl sm:text-3xl font-bold text-[#f3ede2]"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {salaryIn1924BreadZlotys.toLocaleString("pl-PL")} zł{" "}
                <span className="text-sm font-normal text-[#c2b7a6]">koszyka 1924</span>
              </p>
              <p className="text-xs font-mono text-[#7ee8e0] mt-0.5">
                = {Math.round(userNetPln2026 / BASKET_BENCHMARK_PRICES.bread1kg.nov2026Pln)} bochenków 1 kg
              </p>
            </div>
            <p className="text-[11px] text-[#b5aa99] leading-snug">
              W czerwcu 1924 r. za pensję {selectedPersona.payJun1924Zloty} zł można było kupić{" "}
              {Math.round(
                selectedPersona.payJun1924Zloty / BASKET_BENCHMARK_PRICES.bread1kg.jun1924Zloty
              )}{" "}
              kg chleba — skok wydajności przez 102 lata!
            </p>
          </div>
        </div>
      </div>

      {/* 5-Item Work-Time Basket Bars (Zero Mobile Overlap!) */}
      <div className="mt-7 space-y-4">
        {comparisonRows.map((row) => {
          const pct1923 = Math.max(4, (row.nov1923.totalMinutes / row.maxMin) * 100);
          const pct1924 = Math.max(4, (row.jun1924.totalMinutes / row.maxMin) * 100);
          const pct2026 = Math.max(4, (row.user2026Minutes / row.maxMin) * 100);

          return (
            <div
              key={row.itemId}
              className="rounded-xl border border-white/10 bg-[#0b0907]/90 p-4 sm:p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3.5">
                <div>
                  <h4 className="text-base sm:text-lg font-bold text-[#f3ede2]">
                    {row.itemLabel}{" "}
                    <span className="text-xs font-mono font-normal text-[#c2b7a6]">
                      ({row.unitLabel})
                    </span>
                  </h4>
                </div>
                <div className="text-[11px] font-mono text-[#b5aa99]">
                  XI 1923: {row.priceNov1923Mkp.toLocaleString("pl-PL")} mkp · VI 1924:{" "}
                  {fmtPlDecimal(row.priceJun1924Zloty, 2)} zł · XI 2026:{" "}
                  {row.priceNov2026Pln.toLocaleString("pl-PL")} PLN
                </div>
              </div>

              <div className="space-y-3 text-xs font-mono">
                {/* Nov 1923 */}
                <div className="space-y-1 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center sm:gap-3">
                  <div className="flex items-center justify-between sm:col-span-3 text-red-300">
                    <span>XI 1923 (Gorączka)</span>
                    <span className="font-bold sm:hidden">{row.nov1923.formatted}</span>
                  </div>
                  <div className="sm:col-span-6 h-3 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-red-700 to-red-400 transition-all duration-300"
                      style={{ width: `${pct1923}%` }}
                    />
                  </div>
                  <span className="hidden sm:block sm:col-span-3 text-right font-bold text-red-300">
                    {row.nov1923.formatted}
                  </span>
                </div>

                {/* June 1924 */}
                <div className="space-y-1 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center sm:gap-3">
                  <div className="flex items-center justify-between sm:col-span-3 text-[#f0c878]">
                    <span>VI 1924 (Złoty)</span>
                    <span className="font-bold sm:hidden">{row.jun1924.formatted}</span>
                  </div>
                  <div className="sm:col-span-6 h-3 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#9a6f2e] to-[#f0c878] transition-all duration-300"
                      style={{ width: `${pct1924}%` }}
                    />
                  </div>
                  <span className="hidden sm:block sm:col-span-3 text-right font-bold text-[#f0c878]">
                    {row.jun1924.formatted}
                  </span>
                </div>

                {/* Nov 2026 */}
                <div className="space-y-1 sm:space-y-0 sm:grid sm:grid-cols-12 sm:items-center sm:gap-3">
                  <div className="flex items-center justify-between sm:col-span-3 text-[#4ecdc4]">
                    <span>XI 2026 (Twój portfel)</span>
                    <span className="font-bold sm:hidden">{row.user2026Formatted}</span>
                  </div>
                  <div className="sm:col-span-6 h-3 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-700 to-[#4ecdc4] transition-all duration-300"
                      style={{ width: `${pct2026}%` }}
                    />
                  </div>
                  <span className="hidden sm:block sm:col-span-3 text-right font-bold text-[#4ecdc4]">
                    {row.user2026Formatted}
                  </span>
                </div>
              </div>

              <p className="mt-3 flex items-start gap-2 text-xs text-[#c2b7a6] leading-relaxed border-t border-white/5 pt-2.5">
                <Info className="w-3.5 h-3.5 text-[#d4a054] flex-shrink-0 mt-0.5" />
                <span>{row.historicalInsight}</span>
              </p>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[11px] font-mono text-[#b5aa99]">
        Źródło stawek płac ({selectedPersona.title}): {selectedPersona.primaryWageSource}
      </p>
    </section>
  );
}
