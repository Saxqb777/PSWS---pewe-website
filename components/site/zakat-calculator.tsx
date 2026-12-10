"use client";

import { useEffect, useMemo, useState } from "react";
import { FIRST_OPEN, SECTIONS, SECTION_IDS, TOLA, caratPrice, compute, lakhs, type NisabBy, type SectionId } from "@/lib/zakat";
import { ZAKAT } from "@/lib/i18n/zakat";
import { rupees } from "@/lib/rates";
import type { Lang } from "@/lib/lang";
import z from "./zakat.module.css";

const KEY = "psws-zakat-1";

interface Saved {
  on: SectionId[];
  values: Record<string, string>;
  unit: "g" | "tola";
  nisabBy: NisabBy;
  gold24?: string;
  silver?: string;
}

/** "1,25,000.50" → 125000.5; anything else → 0. */
const num = (s: string | undefined) => {
  const v = Number(String(s ?? "").replace(/[,\s₹]/g, ""));
  return Number.isFinite(v) && v > 0 ? v : 0;
};

/** ₹ the Indian way, and "(1.25 lakh)" when it is big. */
const sum = (n: number) => {
  const r = rupees(Math.round(Math.abs(n)));
  const l = lakhs(Math.abs(n));
  return `${n < 0 ? "−" : ""}${r}${l ? ` (${l})` : ""}`;
};

const RATE_TAG: Record<SectionId, string> = {
  gold: "2.5%",
  silver: "2.5%",
  cash: "2.5%",
  invest: "2.5%",
  property: "2.5%",
  business: "2.5%",
  partner: "2.5%",
  crops: "5–10%",
  animals: "1 in 40",
  stones: "2.5%",
  debts: "−",
};

/**
 * Papa's Zakat sheet as a calculator: tap what you have, type weights and
 * sums, and the Zakat shows as you go, measured against the nisab. Today's
 * gold and silver come from the page; all of it stays on this phone.
 */
export function ZakatCalculator({ lang, gold24, silver, payHref }: { lang: Lang; gold24: number | null; silver: number | null; payHref: string }) {
  const t = ZAKAT[lang];
  const [on, setOn] = useState<SectionId[]>(FIRST_OPEN);
  const [values, setValues] = useState<Record<string, string>>({});
  const [unit, setUnit] = useState<"g" | "tola">("g");
  const [nisabBy, setNisabBy] = useState<NisabBy>("silver");
  const [goldPrice, setGoldPrice] = useState(gold24 ? String(Math.round(gold24)) : "");
  const [silverPrice, setSilverPrice] = useState(silver ? String(Math.round(silver * 100) / 100) : "");
  const [ready, setReady] = useState(false);

  // what was typed last time, from this phone only
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
      if (s) {
        setOn(s.on.filter((x) => (SECTION_IDS as string[]).includes(x)));
        setValues(s.values ?? {});
        setUnit(s.unit === "tola" ? "tola" : "g");
        setNisabBy(s.nisabBy === "gold" ? "gold" : "silver");
        if (s.gold24) setGoldPrice(s.gold24);
        if (s.silver) setSilverPrice(s.silver);
      }
    } catch {
      // a private window, or storage off: start fresh
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      const s: Saved = { on, values, unit, nisabBy };
      // a price the person changed is kept; today's is not, so tomorrow brings tomorrow's
      if (gold24 && goldPrice !== String(Math.round(gold24))) s.gold24 = goldPrice;
      if (silver && silverPrice !== String(Math.round(silver * 100) / 100)) s.silver = silverPrice;
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      // nothing to do: it still works, it just will not be remembered
    }
  }, [ready, on, values, unit, nisabBy, goldPrice, silverPrice, gold24, silver]);

  const prices = { gold24: num(goldPrice), silver: num(silverPrice) };
  const r = useMemo(() => {
    const grams: Record<string, number> = {};
    for (const s of SECTIONS)
      for (const f of s.fields) {
        const v = num(values[f.id]);
        grams[f.id] = f.kind.t !== "money" && unit === "tola" ? v * TOLA : v;
      }
    return compute({ on, values: grams, prices, nisabBy });
  }, [on, values, unit, nisabBy, prices.gold24, prices.silver]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id: SectionId) => setOn((o) => (o.includes(id) ? o.filter((x) => x !== id) : SECTION_IDS.filter((x) => x === id || o.includes(x))));
  const set = (id: string, v: string) => setValues((x) => ({ ...x, [id]: v.replace(/[^\d.,]/g, "") }));
  const of = (id: SectionId) => r.sections.find((s) => s.id === id);
  const typedAny = Object.values(values).some((v) => num(v) > 0);
  const weighs = on.includes("gold") || on.includes("silver");

  // the nisab scale: the person's wealth against the line
  const scaleMax = Math.max(r.net * 1.12, r.nisab.used * 1.6, 1);
  const pct = (n: number) => `${Math.max(0, Math.min(100, (n / scaleMax) * 100))}%`;

  const share = () => {
    const lines = [`${t.summary} · PSWS`, ""];
    for (const s of r.sections) if (s.value) lines.push(`${t.sections[s.id].title}: ${sum(s.value)}${s.id === "debts" ? "" : ` → ${sum(s.zakat)}`}`);
    lines.push("", `${t.net}: ${sum(r.net)}`, `${t.nisab} (${nisabBy === "silver" ? t.silver : t.gold}): ${sum(r.nisab.used)}`, `${t.total}: ${sum(r.total)}`);
    return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  return (
    <div className={z.calc}>
      <section className={z.pick} aria-labelledby="z-pick">
        <h2 id="z-pick" className={z.h2}>
          {t.pick}
        </h2>
        <p className={z.small}>{t.pickLine}</p>
        <div className={z.chips}>
          {SECTION_IDS.map((id) => (
            <button key={id} type="button" className={z.chip} aria-pressed={on.includes(id)} onClick={() => toggle(id)}>
              {t.sections[id].title}
            </button>
          ))}
        </div>
        {weighs && (
          <div className={z.unit} role="group" aria-label={t.weighIn}>
            <span>{t.weighIn}</span>
            <button type="button" aria-pressed={unit === "g"} onClick={() => setUnit("g")}>
              {t.grams}
            </button>
            <button type="button" aria-pressed={unit === "tola"} onClick={() => setUnit("tola")}>
              {t.tola}
            </button>
          </div>
        )}
      </section>

      {SECTIONS.filter((s) => on.includes(s.id)).map((s) => {
        const res = of(s.id);
        const tx = t.sections[s.id];
        return (
          <section key={s.id} className={`${z.part} ${s.id === "debts" ? z.debts : ""}`} aria-labelledby={`z-${s.id}`}>
            <header className={z.partHead}>
              <h3 id={`z-${s.id}`}>{tx.title}</h3>
              <span className={z.tag}>{RATE_TAG[s.id]}</span>
            </header>
            <p className={z.small}>{tx.line}</p>
            {(s.id === "gold" || s.id === "silver") && (
              <label className={z.price}>
                <span>
                  {t.price} <small>{t.priceHint}</small>
                </span>
                <span className={z.inputWrap}>
                  <b aria-hidden="true">₹</b>
                  <input
                    inputMode="decimal"
                    value={s.id === "gold" ? goldPrice : silverPrice}
                    onChange={(e) => (s.id === "gold" ? setGoldPrice : setSilverPrice)(e.target.value.replace(/[^\d.,]/g, ""))}
                    aria-label={`${tx.title}: ${t.price}`}
                  />
                </span>
                {s.id === "gold" && prices.gold24 > 0 && (
                  <small className={z.derived}>
                    22K {rupees(caratPrice(prices.gold24, "22"))} · 18K {rupees(caratPrice(prices.gold24, "18"))}
                  </small>
                )}
              </label>
            )}
            <div className={z.fields}>
              {s.fields.map((f) => {
                const weight = f.kind.t !== "money";
                const less = f.kind.t === "money" && f.kind.less;
                return (
                  <label key={f.id} className={`${z.field} ${less ? z.less : ""}`}>
                    <span>{t.fields[f.id]}</span>
                    <span className={z.inputWrap}>
                      {!weight && <b aria-hidden="true">{less ? "−₹" : "₹"}</b>}
                      <input inputMode="decimal" placeholder="0" value={values[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)} />
                      {weight && <b aria-hidden="true">{unit === "g" ? t.grams : t.tola}</b>}
                    </span>
                  </label>
                );
              })}
            </div>
            <footer className={z.partFoot}>
              {tx.note && (
                <details>
                  <summary>{t.why}</summary>
                  <p>{tx.note}</p>
                </details>
              )}
              {res && res.value !== 0 && (
                <p className={z.partSum}>
                  {s.id === "debts" ? (
                    <>
                      − <b>{sum(res.value)}</b>
                    </>
                  ) : (
                    <>
                      {sum(res.value)} · {t.onThis} <b>{sum(res.zakat)}</b>
                    </>
                  )}
                </p>
              )}
            </footer>
          </section>
        );
      })}

      {typedAny && (
        <a className={z.sticky} href="#z-result">
          <span>{t.total}</span>
          <b>{sum(r.total)}</b>
        </a>
      )}

      <section id="z-result" className={z.result} aria-labelledby="z-result-title" aria-live="polite">
        <h2 id="z-result-title" className={z.h2}>
          {t.summary}
        </h2>
        <div className={z.nisabBy} role="group" aria-label={t.nisabBy}>
          <span>{t.nisabBy}</span>
          <button type="button" aria-pressed={nisabBy === "silver"} onClick={() => setNisabBy("silver")}>
            {t.silver}
          </button>
          <button type="button" aria-pressed={nisabBy === "gold"} onClick={() => setNisabBy("gold")}>
            {t.gold}
          </button>
        </div>
        {nisabBy === "silver" && <p className={z.small}>{t.silverNote}</p>}

        {!typedAny ? (
          <p className={z.empty}>{t.empty}</p>
        ) : (
          <>
            {/* the scale: what you own, against the nisab line */}
            <div className={z.scale} aria-hidden="true">
              <div className={`${z.fill} ${r.due ? z.fillDue : ""}`} style={{ width: pct(r.net) }} />
              {r.nisab.used > 0 && (
                <div className={z.line} style={{ insetInlineStart: pct(r.nisab.used) }}>
                  {/* the label stays inside the bar near either end */}
                  <span className={r.nisab.used / scaleMax < 0.2 ? z.labelStart : r.nisab.used / scaleMax > 0.8 ? z.labelEnd : undefined}>
                    {t.nisab} {lakhs(r.nisab.used) ?? rupees(r.nisab.used)}
                  </span>
                </div>
              )}
            </div>
            <p className={`${z.verdict} ${r.due ? z.verdictDue : ""}`}>
              <b>{r.due ? t.due : t.notDue}</b>
              {!r.due && r.nisab.used > 0 && r.net > 0 && <span>{t.belowBy(sum(r.nisab.used - r.net))}</span>}
            </p>
            <dl className={z.rows}>
              <div>
                <dt>{t.net}</dt>
                <dd>{sum(r.net)}</dd>
              </div>
              <div>
                <dt>
                  {t.nisab} ({nisabBy === "silver" ? t.silver : t.gold})
                </dt>
                <dd>{r.nisab.used > 0 ? sum(r.nisab.used) : "—"}</dd>
              </div>
              <div>
                <dt>{t.onWealth}</dt>
                <dd>{sum(r.onWealth)}</dd>
              </div>
              {on.includes("crops") && (
                <div>
                  <dt>{t.onCrops}</dt>
                  <dd>{sum(r.onCrops)}</dd>
                </div>
              )}
            </dl>
            <p className={z.total}>
              <span>{t.total}</span>
              <b>{sum(r.total)}</b>
            </p>
            <div className={z.actions}>
              {r.total > 0 && (
                <a className={z.pay} href={`${payHref}&amount=${r.total}`}>
                  {t.pay} <span className="fwd" aria-hidden="true">→</span>
                </a>
              )}
              <a className={z.share} href={share()} target="_blank" rel="noopener noreferrer">
                {t.share}
              </a>
            </div>
          </>
        )}
        <p className={z.small}>{t.ask}</p>
        <p className={z.saved}>
          {t.saved}{" "}
          <button
            type="button"
            onClick={() => {
              if (!window.confirm(t.clearAsk)) return;
              setValues({});
              setOn(FIRST_OPEN);
            }}
          >
            {t.clear}
          </button>
        </p>
      </section>
    </div>
  );
}
