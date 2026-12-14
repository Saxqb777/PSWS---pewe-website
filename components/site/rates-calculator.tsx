"use client";

import { useMemo, useState } from "react";
import { rupees } from "@/lib/rates";
import { RATES } from "@/lib/i18n/rates";
import type { Lang } from "@/lib/lang";
import c from "./rates-calculator.module.css";

const TOLA = 11.6638;
/**
 * Each carat's price against the 999 rate, the way IBJA and the Rates page's
 * cards work it out (22 carat is 999 × 0.916, not × 0.916 / 0.999).
 */
const CARATS = [
  { id: "24", label: "24K · 999", of999: 1 },
  { id: "22", label: "22K · 916", of999: 0.916 },
  { id: "18", label: "18K · 750", of999: 0.75 },
];
const SILVERS = [
  { id: "999", label: "999 · fine", of999: 1 },
  { id: "925", label: "925 · sterling", of999: 0.925 },
];
const GULF = ["AED", "SAR", "QAR", "OMR", "KWD", "BHD"];

/** "1234.5" → 1234.5; anything else → 0. */
const num = (s: string) => {
  const v = Number(String(s).replace(/,/g, ""));
  return Number.isFinite(v) && v > 0 ? v : 0;
};

/** A plain amount in a currency: ₹ in the Indian way, others with their code. */
function money(v: number, code: string): string {
  if (code === "INR") return rupees(v, v < 100);
  const digits = v >= 1000 ? 0 : 2;
  return `${code} ${v.toLocaleString("en-IN", { maximumFractionDigits: digits, minimumFractionDigits: 0 })}`;
}

/**
 * The calculator on the Rates page: money between any two currencies (and
 * the same amount in the others), gold by grams or tola and carat with GST
 * and making charges, against the Dubai price, and silver. Today's rates come
 * from the page; nothing is sent anywhere.
 */
export function RatesCalculator({
  lang,
  inr,
  currencies,
  gold24,
  silverKg,
  dubaiGold24Aed,
  dubaiSilverKgAed = null,
}: {
  lang: Lang;
  /** rupees for one unit of each currency */
  inr: Record<string, number>;
  currencies: { code: string; name: string }[];
  /** rupees a gram, 24 carat */
  gold24: number | null;
  silverKg: number | null;
  /** dirhams a gram, 24 carat, in Dubai */
  dubaiGold24Aed: number | null;
  /** dirhams a kilo, fine silver, in Dubai */
  dubaiSilverKgAed?: number | null;
}) {
  const t = RATES[lang].calc;
  const [tab, setTab] = useState<"money" | "gold" | "silver">("money");
  const rate = useMemo<Record<string, number>>(() => ({ INR: 1, ...inr }), [inr]);
  const all = useMemo(() => [{ code: "INR", name: "Indian rupee" }, ...currencies.filter((x) => rate[x.code])], [currencies, rate]);

  // money
  const [amount, setAmount] = useState("1000");
  const [from, setFrom] = useState("AED");
  const [to, setTo] = useState("INR");
  const a = num(amount);
  const inRupees = a * (rate[from] ?? 0);
  const result = rate[to] ? inRupees / rate[to] : 0;

  // gold and silver
  const [weight, setWeight] = useState("10");
  const [unit, setUnit] = useState<"g" | "tola">("g");
  const [carat, setCarat] = useState("22");
  const [gst, setGst] = useState(false);
  const [making, setMaking] = useState("");
  const grams = num(weight) * (unit === "tola" ? TOLA : 1);
  const purity = CARATS.find((x) => x.id === carat)!.of999;
  const plusExtras = (v: number) => v * (1 + num(making) / 100) * (gst ? 1.03 : 1);
  const goldIndia = gold24 ? plusExtras(gold24 * purity * grams) : null;
  const goldDubaiAed = dubaiGold24Aed ? dubaiGold24Aed * purity * grams : null;
  const goldDubai = goldDubaiAed && rate.AED ? goldDubaiAed * rate.AED : null;
  const [fine, setFine] = useState("999");
  const silverPurity = SILVERS.find((x) => x.id === fine)!.of999;
  const pureSilver = silverKg ? (silverKg / 1000) * grams * silverPurity : null;
  const silver = pureSilver ? plusExtras(pureSilver) : null;
  const silverDubaiAed = dubaiSilverKgAed ? (dubaiSilverKgAed / 1000) * grams * silverPurity : null;
  const silverDubai = silverDubaiAed && rate.AED ? silverDubaiAed * rate.AED : null;
  const pureIndia = gold24 ? gold24 * purity * grams : null;

  const weightBoxes = (
    <div className={c.line}>
      <label className={c.box}>
        <span>{t.weight}</span>
        <input inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
      </label>
      <label className={c.box}>
        <span>&nbsp;</span>
        <select value={unit} onChange={(e) => setUnit(e.target.value as "g" | "tola")}>
          <option value="g">{t.grams}</option>
          <option value="tola">{t.tola}</option>
        </select>
      </label>
    </div>
  );
  const extras = (
    <div className={c.line}>
      <label className={c.check}>
        <input type="checkbox" checked={gst} onChange={(e) => setGst(e.target.checked)} />
        <span>{t.gst}</span>
      </label>
      <label className={c.box}>
        <span>{t.making}</span>
        <input inputMode="decimal" value={making} placeholder="0" onChange={(e) => setMaking(e.target.value)} />
      </label>
    </div>
  );

  return (
    <div className={c.calc}>
      <div className={c.tabs} role="tablist">
        {(["money", "gold", "silver"] as const).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? c.tabOn : ""} onClick={() => setTab(k)}>
            {t[k]}
          </button>
        ))}
      </div>

      {tab === "money" && (
        <div className={c.body}>
          <div className={c.line}>
            <label className={c.box}>
              <span>{t.amount}</span>
              <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </label>
            <label className={c.box}>
              <span>{t.from}</span>
              <select value={from} onChange={(e) => setFrom(e.target.value)}>
                {all.map((x) => (
                  <option key={x.code} value={x.code}>
                    {x.code} · {x.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className={c.line}>
            <button
              type="button"
              className={c.swap}
              onClick={() => {
                setFrom(to);
                setTo(from);
              }}
              aria-label="Swap"
            >
              ⇅
            </button>
            <label className={c.box}>
              <span>{t.to}</span>
              <select value={to} onChange={(e) => setTo(e.target.value)}>
                {all.map((x) => (
                  <option key={x.code} value={x.code}>
                    {x.code} · {x.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className={c.result}>
            <span>
              {money(a, from)} =
            </span>
            <b>{money(result, to)}</b>
          </p>
          {a > 0 && (
            <>
              <p className={c.sub}>{t.others}</p>
              <ul className={c.others}>
                {all
                  .filter((x) => x.code !== from && x.code !== to)
                  .map((x) => (
                    <li key={x.code}>
                      <span>{x.code}</span>
                      <b>{money(inRupees / rate[x.code], x.code)}</b>
                    </li>
                  ))}
              </ul>
            </>
          )}
        </div>
      )}

      {tab === "gold" && (
        <div className={c.body}>
          {weightBoxes}
          <div className={c.carats} role="radiogroup" aria-label={t.carat}>
            {CARATS.map((x) => (
              <button key={x.id} type="button" role="radio" aria-checked={carat === x.id} className={carat === x.id ? c.tabOn : ""} onClick={() => setCarat(x.id)}>
                {x.label}
              </button>
            ))}
          </div>
          {extras}
          {goldIndia ? (
            <>
              <p className={c.result}>
                <span>{t.inIndia}</span>
                <b>{rupees(goldIndia)}</b>
              </p>
              {goldDubai && goldDubaiAed && pureIndia ? (
                <>
                  <p className={c.result}>
                    <span>
                      {t.inDubai} · AED {goldDubaiAed.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </span>
                    <b>{rupees(goldDubai)}</b>
                  </p>
                  <p className={c.diff}>
                    {pureIndia >= goldDubai
                      ? t.dearer(rupees(pureIndia - goldDubai), (((pureIndia - goldDubai) / goldDubai) * 100).toFixed(1))
                      : t.cheaper(rupees(goldDubai - pureIndia), (((goldDubai - pureIndia) / goldDubai) * 100).toFixed(1))}
                  </p>
                </>
              ) : null}
              <p className={c.sub}>{t.inGulf}</p>
              <ul className={c.others}>
                {GULF.filter((g) => rate[g]).map((g) => (
                  <li key={g}>
                    <span>{g}</span>
                    <b>{money(goldIndia / rate[g], g)}</b>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className={c.sub}>{RATES[lang].noRates}</p>
          )}
        </div>
      )}

      {tab === "silver" && (
        <div className={c.body}>
          {weightBoxes}
          <div className={c.carats} role="radiogroup" aria-label={t.carat} style={{ gridTemplateColumns: "1fr 1fr" }}>
            {SILVERS.map((x) => (
              <button key={x.id} type="button" role="radio" aria-checked={fine === x.id} className={fine === x.id ? c.tabOn : ""} onClick={() => setFine(x.id)}>
                {x.label}
              </button>
            ))}
          </div>
          {extras}
          {silver ? (
            <>
              <p className={c.result}>
                <span>{t.inIndia}</span>
                <b>{rupees(silver, silver < 100)}</b>
              </p>
              {silverDubai && silverDubaiAed && pureSilver ? (
                <>
                  <p className={c.result}>
                    <span>
                      {t.inDubai} · AED {silverDubaiAed.toLocaleString("en-IN", { maximumFractionDigits: silverDubaiAed < 100 ? 2 : 0 })}
                    </span>
                    <b>{rupees(silverDubai, silverDubai < 100)}</b>
                  </p>
                  <p className={c.diff}>
                    {pureSilver >= silverDubai
                      ? t.dearer(rupees(pureSilver - silverDubai, pureSilver - silverDubai < 100), (((pureSilver - silverDubai) / silverDubai) * 100).toFixed(1))
                      : t.cheaper(rupees(silverDubai - pureSilver, silverDubai - pureSilver < 100), (((silverDubai - pureSilver) / silverDubai) * 100).toFixed(1))}
                  </p>
                </>
              ) : null}
              <p className={c.sub}>{t.inGulf}</p>
              <ul className={c.others}>
                {GULF.filter((g) => rate[g]).map((g) => (
                  <li key={g}>
                    <span>{g}</span>
                    <b>{money(silver / rate[g], g)}</b>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className={c.sub}>{RATES[lang].noRates}</p>
          )}
        </div>
      )}
      <p className={c.note}>{t.note}</p>
    </div>
  );
}
