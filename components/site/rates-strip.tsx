import { Go } from "@/components/site/go";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { HOME2 } from "@/lib/i18n/home2";
import { RATES } from "@/lib/i18n/rates";
import type { Moves } from "@/lib/erp/rate-moves";
import { Move } from "./move";
import s from "./rates-strip.module.css";

/** What the strip reads from todayFacts(): the rupee values, already written as "₹25.20", and the moves since yesterday. */
export interface RateFacts {
  dirham: string | null;
  riyal: string | null;
  gold10: string | null;
  dollar: string | null;
  petrol: string | null;
  diesel: string | null;
  cng: string | null;
  lpg: string | null;
  onion: string | null;
  tomato: string | null;
  moves: Moves;
}

const W: Record<Lang, { all: string; up: string; down: string }> = {
  en: { all: "All rates", up: "up since yesterday", down: "down since yesterday" },
  hn: { all: "Sab rate", up: "kal se badha", down: "kal se ghata" },
  hi: { all: "सभी रेट", up: "कल से बढ़ा", down: "कल से घटा" },
  mr: { all: "सर्व दर", up: "कालपेक्षा वाढला", down: "कालपेक्षा घटला" },
  ur: { all: "سب ریٹ", up: "کل سے بڑھا", down: "کل سے گھٹا" },
  ar: { all: "كل الأسعار", up: "ارتفع منذ أمس", down: "انخفض منذ أمس" },
};

/** "₹0.12" or "₹320", as the arrow beside a rate shows it. */
const moveText = (v: number) => {
  const n = Math.abs(v);
  return `₹${n >= 100 ? Math.round(n).toLocaleString("en-IN") : n.toFixed(2)}`;
};

/**
 * The rates the Gulf families and the village watch, this morning: the
 * dirham, the Saudi riyal, the dollar, 24 carat gold for 10 g, petrol,
 * diesel, CNG, the home LPG cylinder, onions and tomatoes. Each is a small
 * tile read in one direction: the name, then the price with its move. Up
 * since yesterday is navy, down is grey ink; the arrow says which. Each in
 * rupees, as the Rates page has it; "All rates" opens that page.
 */
export function RatesStrip({ lang, facts }: { lang: Lang; facts: RateFacts }) {
  const w = W[lang];
  const h = HOME2[lang];
  const q = lang === "en" ? "" : `?lang=${lang}`;
  const rows = [
    { key: "dirham", label: h.dirham, value: facts.dirham, move: facts.moves.aed },
    { key: "riyal", label: RATES[lang].sar, value: facts.riyal, move: facts.moves.sar },
    { key: "dollar", label: h.dollar, value: facts.dollar, move: facts.moves.usd },
    { key: "gold", label: h.gold, value: facts.gold10, move: facts.moves.gold10 },
    { key: "petrol", label: h.petrol, value: facts.petrol, move: null },
    { key: "diesel", label: h.diesel, value: facts.diesel, move: null },
    { key: "cng", label: h.cng, value: facts.cng, move: null },
    { key: "lpg", label: h.lpg, value: facts.lpg, move: null },
    { key: "onion", label: h.onion, value: facts.onion, move: null },
    { key: "tomato", label: h.tomato, value: facts.tomato, move: null },
  ].filter((r) => r.value);
  const arrow = (
    <svg className={s.arrow} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
  return (
    <section className={s.card} aria-labelledby="rates-strip-h" lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <div className={s.cardH}>
        <h2 id="rates-strip-h">{h.rates}</h2>
        <Go className={s.more} href={`/rates${q}`}>
          {w.all}
          {arrow}
        </Go>
      </div>
      {rows.length ? (
        <ul className={s.list}>
          {rows.map((r) => (
            <li key={r.key}>
              <span className={s.k}>{r.label}</span>
              <span className={s.v}>
                <b dir="ltr">
                  <i>₹</i>
                  {r.value!.replace(/^₹/, "")}
                </b>
                {r.move != null && r.move !== 0 && (
                  <>
                    <span className={s.sr}>
                      {r.move > 0 ? w.up : w.down} {moveText(r.move)}
                    </span>
                    <span aria-hidden="true">
                      <Move v={r.move} className={s.move} />
                    </span>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={s.none}>{RATES[lang].noRates}</p>
      )}
    </section>
  );
}
