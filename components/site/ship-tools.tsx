"use client";

import { Fragment, useId, useState, type ReactNode } from "react";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
// types only: lib/erp/shipping.ts is server-only, so its values (ROUTES, deskNumbers) cannot come into a client file
import type { Route, ShippingDesk } from "@/lib/erp/shipping";
import { SHIPPING_MORE } from "@/lib/i18n/shipping-more";
import { SHIP_TOOLS, type ShipToolsWords } from "@/lib/i18n/ship-tools";
import { rupees } from "@/lib/rates";
import s from "./ship-tools.module.css";

/* ------------------------------------------------------------------ numbers */

/** What was typed, kept to digits, "." and ","; Devanagari and Urdu digits from those keyboards become 0–9. */
function clean(v: string): string {
  return v
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/٫/g, ".")
    .replace(/[^\d.,]/g, "");
}

/** "1,250.5" → 1250.5; empty, zero or nonsense → 0. */
const num = (v: string) => {
  const n = Number(v.replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const fmt = (n: number, digits = 0) => n.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
/** whole amounts without paise or fils, others to two places */
const cents = (n: number) => (Math.abs(n - Math.round(n)) < 0.005 ? 0 : 2);
const aed = (n: number) => `AED ${fmt(n, cents(n))}`;
const usd = (n: number) => `$${fmt(n, cents(n))}`;
const inr = (n: number) => rupees(Math.round(n));

/** A number or an amount: always left to right, so Urdu never turns it round. A unit word goes outside it. */
function N({ children }: { children: ReactNode }) {
  return (
    <span dir="ltr" className={s.n}>
      {children}
    </span>
  );
}

/** Three numbers, each left to right, joined by "×" in the line's own direction, so in Urdu the first sits on the right, under the first word. */
function Triple({ a }: { a: string[] }) {
  return (
    <>
      {a.map((x, i) => (
        <Fragment key={i}>
          {i > 0 && " × "}
          <N>{x}</N>
        </Fragment>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ containers */

type BoxKey = "c20" | "c40" | "hc40";
interface Box {
  k: BoxKey;
  /** typical inside length, width and height, cm */
  l: number;
  w: number;
  h: number;
  /** the rounded space everyone quotes, m³ */
  m3: number;
  /** typical payload, kg */
  kg: number;
}

/** Typical inside sizes and payloads. Each line's own numbers differ a little; the words say so. */
const BOXES: Box[] = [
  { k: "c20", l: 590, w: 235, h: 239, m3: 33, kg: 28000 },
  { k: "c40", l: 1203, w: 235, h: 239, m3: 67, kg: 26500 },
  { k: "hc40", l: 1203, w: 235, h: 269, m3: 76, kg: 26500 },
];

const TURNS = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
] as const;

/** The most boxes of one size in a container: each of the 6 ways to turn the box, whole boxes only along each side. */
function fit(box: readonly [number, number, number], c: Box): { n: number; along: [number, number, number] } {
  let best = { n: 0, along: [0, 0, 0] as [number, number, number] };
  for (const [i, j, k] of TURNS) {
    const a = Math.floor(c.l / box[i] + 1e-9);
    const b = Math.floor(c.w / box[j] + 1e-9);
    const h = Math.floor(c.h / box[k] + 1e-9);
    if (a * b * h > best.n) best = { n: a * b * h, along: [a, b, h] };
  }
  return best;
}

/* ------------------------------------------------------------------ routes */

/** The routes as the "India to the Gulf" fold lists them, nearest first. */
const ORDER = ["jea", "soh", "hmd", "dmm", "bah", "kwi", "jed"] as const satisfies readonly Route[];
// a route added to lib/erp/shipping.ts and not here stops the build
const everyRoute: Exclude<Route, (typeof ORDER)[number]> extends never ? true : never = true;
void everyRoute;

/** Days at sea from Nhava Sheva, as in the "India to the Gulf" fold (lib/i18n/shipping-more, routes). */
const DAYS: Record<Route, readonly [number, number]> = {
  jea: [4, 6],
  soh: [4, 6],
  hmd: [6, 10],
  dmm: [6, 10],
  bah: [7, 10],
  kwi: [8, 12],
  jed: [7, 10],
};

const isRoute = (x: string): x is Route => (ORDER as readonly string[]).includes(x);

/* ------------------------------------------------------------------ the map */

// An equirectangular drawing, east 32.3° to 77°, north 10° to 31°, squeezed by the
// cosine of 20.5° N so the shapes keep their look. Outlines are rough, by hand.
const LON0 = 32.3;
const LON1 = 77;
const LAT1 = 31;
const LAT0 = 10;
const MW = 320;
const KX = MW / (LON1 - LON0);
const KY = KX / Math.cos((20.5 * Math.PI) / 180);
const MH = Math.round((LAT1 - LAT0) * KY);
const r1 = (n: number) => Math.round(n * 10) / 10;
const X = (lon: number) => r1((lon - LON0) * KX);
const Y = (lat: number) => r1((LAT1 - lat) * KY);
type LL = readonly [number, number];
const line = (ll: readonly LL[]) => ll.map(([lo, la], i) => `${i ? "L" : "M"}${X(lo)} ${Y(la)}`).join("");

/**
 * The one sea, coast by coast: up Somalia's east coast, west along the Gulf of
 * Aden, up the African shore of the Red Sea to Suez, round Sinai and the Gulf
 * of Aqaba, down Arabia's Red Sea coast, east past Yemen and Oman, through the
 * Gulf of Oman and round the Gulf, back along Iran and Pakistan, and down
 * India's west coast. It starts and ends just below the bottom edge.
 */
const COAST: LL[] = [
  [50.9, 9.4], [51.15, 10.1], [51.42, 10.44], [51.2, 11.1], [51.27, 11.83], [50.75, 11.97], [49.87, 11.47], [49.18, 11.28],
  [48.2, 11.15], [47.1, 11.0], [46.3, 10.7], [45.0, 10.44], [44.4, 10.38], [43.95, 10.65], [43.47, 11.35], [43.14, 11.6],
  [42.75, 11.55], [42.88, 11.79], [43.29, 11.96], [43.33, 12.48], [42.74, 13.0], [42.2, 13.5], [41.7, 13.95], [40.97, 14.68],
  [40.3, 15.05], [39.75, 15.25], [39.45, 15.6], [39.25, 16.1], [38.95, 16.6], [38.6, 17.4], [38.45, 18.05], [38.15, 18.55],
  [37.33, 19.1], [37.22, 19.6], [37.2, 20.3], [37.1, 21.0], [36.9, 21.6], [36.6, 22.2], [35.9, 23.0], [35.6, 23.45],
  [35.78, 23.9], [35.48, 23.95], [35.15, 24.45], [34.9, 25.07], [34.6, 25.6], [34.28, 26.1], [33.95, 26.75], [33.83, 27.23],
  [33.55, 27.75], [33.3, 28.1], [33.1, 28.35], [32.75, 29.1], [32.6, 29.6], [32.55, 29.97], [32.72, 29.6], [33.1, 29.05],
  [33.4, 28.6], [33.62, 28.24], [33.95, 27.95], [34.25, 27.73], [34.33, 27.88], [34.45, 28.2], [34.52, 28.5], [34.67, 28.97],
  [34.82, 29.3], [34.95, 29.53], [35.0, 29.4], [34.95, 29.29], [34.85, 28.9], [34.8, 28.45], [34.62, 27.98], [35.2, 27.6],
  [35.69, 27.35], [36.1, 26.7], [36.45, 26.23], [36.85, 25.6], [37.27, 25.05], [37.6, 24.6], [38.06, 24.09], [38.6, 23.5],
  [39.0, 22.8], [39.1, 22.2], [39.16, 21.5], [39.5, 20.9], [39.9, 20.4], [40.27, 20.15], [40.7, 19.6], [41.08, 19.13],
  [41.6, 18.3], [42.2, 17.6], [42.55, 16.9], [42.75, 16.35], [42.7, 15.7], [42.85, 15.2], [42.95, 14.8], [43.1, 14.1],
  [43.25, 13.32], [43.4, 12.85], [43.48, 12.68], [43.9, 12.65], [44.4, 12.7], [45.03, 12.8], [45.38, 13.13], [45.7, 13.35],
  [46.7, 13.5], [47.9, 13.97], [48.3, 14.02], [49.12, 14.53], [49.6, 14.75], [50.5, 15.05], [51.25, 15.2], [51.9, 15.4],
  [52.23, 15.63], [52.2, 16.15], [53.0, 16.6], [53.6, 16.85], [54.1, 17.0], [54.7, 16.97], [55.3, 17.45], [55.9, 17.85],
  [56.3, 17.85], [56.9, 18.3], [57.5, 18.9], [57.83, 19.0], [57.7, 19.65], [58.1, 20.3], [58.5, 20.6], [58.9, 21.3],
  [59.4, 21.9], [59.8, 22.5], [59.5, 22.57], [59.1, 22.95], [58.9, 23.25], [58.6, 23.62], [58.2, 23.68], [57.9, 23.7],
  [57.43, 23.85], [57.0, 24.15], [56.73, 24.37], [56.47, 24.75], [56.36, 25.12], [56.27, 25.6], [56.4, 25.95], [56.37, 26.38],
  [56.2, 26.2], [56.05, 26.05], [55.95, 25.8], [55.55, 25.57], [55.38, 25.36], [55.28, 25.25], [55.03, 25.0], [54.6, 24.7],
  [54.37, 24.5], [53.9, 24.2], [53.3, 24.1], [52.7, 24.1], [52.1, 23.95], [51.75, 24.05], [51.6, 24.3], [51.4, 24.5],
  [51.55, 24.75], [51.6, 24.95], [51.55, 25.3], [51.55, 25.6], [51.55, 25.9], [51.22, 26.15], [51.03, 25.98], [50.85, 25.65],
  [50.78, 25.4], [50.8, 25.05], [50.8, 24.75], [50.6, 24.95], [50.45, 25.3], [50.22, 25.65], [50.15, 25.95], [50.2, 26.25],
  [50.1, 26.45], [50.05, 26.7], [49.95, 26.85], [49.67, 27.0], [49.5, 27.25], [49.0, 27.65], [48.75, 28.0], [48.6, 28.15],
  [48.5, 28.42], [48.4, 28.7], [48.15, 29.05], [48.05, 29.3], [47.98, 29.38], [47.75, 29.38], [47.7, 29.45], [47.9, 29.55],
  [48.1, 29.6], [48.35, 29.75], [48.2, 29.95], [48.55, 29.93], [49.0, 30.05], [49.5, 30.1], [50.17, 30.05], [50.5, 29.58],
  [50.65, 29.25], [50.82, 28.95], [51.0, 28.7], [51.35, 28.15], [51.7, 27.9], [52.06, 27.83], [52.6, 27.47], [53.2, 27.05],
  [53.8, 26.8], [54.4, 26.6], [54.88, 26.55], [55.6, 26.95], [56.28, 27.18], [56.75, 27.12], [57.0, 26.8], [57.1, 26.4],
  [57.35, 26.0], [57.77, 25.65], [58.6, 25.58], [59.5, 25.42], [60.6, 25.3], [61.6, 25.15], [62.33, 25.12], [63.5, 25.25],
  [64.63, 25.2], [65.6, 25.35], [66.6, 25.45], [66.98, 24.85], [67.35, 24.35], [67.6, 23.85], [68.3, 23.55], [68.65, 23.3],
  [68.72, 23.2], [69.35, 22.83], [70.05, 22.95], [70.45, 22.85], [70.05, 22.6], [69.4, 22.45], [69.0, 22.3], [69.2, 21.95],
  [69.6, 21.64], [70.0, 21.2], [70.37, 20.9], [71.0, 20.72], [71.5, 20.9], [72.0, 21.3], [72.15, 21.77], [72.35, 22.15],
  [72.6, 22.3], [72.65, 21.75], [72.7, 21.15], [72.82, 20.7], [72.83, 20.42], [72.72, 19.85], [72.78, 19.3], [72.82, 18.92],
  [72.88, 18.65], [72.98, 18.2], [73.17, 17.58], [73.3, 16.98], [73.45, 16.4], [73.63, 15.86], [73.8, 15.45], [74.1, 14.8],
  [74.4, 14.3], [74.55, 13.97], [74.7, 13.35], [74.83, 12.87], [75.05, 12.35], [75.37, 11.87], [75.77, 11.25], [75.95, 10.75],
  [76.12, 10.3], [76.3, 9.4],
];
const COAST_D = line(COAST);
const SEA_D = `${COAST_D}Z`;
/** Socotra and Bahrain, the islands big enough to see */
const ISLANDS: LL[][] = [
  [[53.3, 12.5], [53.7, 12.68], [54.2, 12.7], [54.5, 12.55], [54.2, 12.32], [53.6, 12.3]],
  [[50.45, 26.22], [50.6, 26.25], [50.63, 26.05], [50.55, 25.8], [50.47, 25.98]],
];
const ISLANDS_D = ISLANDS.map((ll) => `${line(ll)}Z`);

/** Smooth lines through the points (Catmull-Rom as Bézier curves). */
function smooth(ll: readonly LL[]): string {
  const p = ll.map(([lo, la]) => [X(lo), Y(la)] as const);
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i];
    const b = p[i];
    const c = p[i + 1];
    const e = p[i + 2] ?? c;
    d += `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${c[0]} ${c[1]}`;
  }
  return d;
}

const NS: LL = [72.95, 18.95];
/** where each port is */
const PORT: Record<Route, LL> = {
  jea: [55.06, 25.01],
  soh: [56.6, 24.5],
  hmd: [51.6, 25.0],
  dmm: [50.2, 26.5],
  bah: [50.7, 26.0],
  kwi: [47.9, 29.35],
  jed: [39.1, 21.5],
};
const HORMUZ: LL = [56.3, 26.5];
const MANDEB: LL = [43.4, 12.6];

// round Ras al Hadd into the Gulf of Oman; then the Strait of Hormuz; then west past Qatar
const OMAN: LL[] = [NS, [66.5, 20.75], [60.4, 22.55], [59.0, 24.0]];
const STRAIT: LL[] = [...OMAN, [57.5, 24.95], [56.75, 25.95], HORMUZ];
const WEST: LL[] = [...STRAIT, [55.2, 26.42], [53.6, 26.32], [52.4, 26.38]];
const PATH: Record<Route, LL[]> = {
  soh: [...OMAN, [57.6, 24.62], PORT.soh],
  jea: [...STRAIT, [55.6, 26.05], [55.22, 25.35], PORT.jea],
  hmd: [...WEST, [52.0, 25.7], [51.75, 25.15], PORT.hmd],
  bah: [...WEST, [51.6, 26.55], [51.0, 26.35], [50.78, 26.12], PORT.bah],
  dmm: [...WEST, [51.6, 26.55], [50.6, 26.65], PORT.dmm],
  kwi: [...WEST, [51.6, 26.6], [50.6, 27.2], [49.6, 28.0], [48.7, 28.85], [48.15, 29.32], PORT.kwi],
  // round Oman, the Gulf of Aden, Bab-el-Mandeb, up the Red Sea
  jed: [NS, [65.0, 16.9], [57.0, 14.9], [51.0, 13.4], [46.0, 12.45], MANDEB, [42.6, 13.9], [41.9, 14.9], [40.4, 17.5], [38.9, 20.3], PORT.jed],
};
const PATH_D = Object.fromEntries(ORDER.map((r) => [r, smooth(PATH[r])])) as Record<Route, string>;

type Side = "left" | "right" | "middle";
/**
 * Where each port's name and days sit, in the drawing's units: "left" means the
 * text starts at x and runs right, "right" that it ends at x. The Gulf ports are
 * close together, so some labels sit out on the land with a thin line to the dot.
 */
const LABEL: Record<Route, { x: number; y: number; side: Side; lead?: LL }> = {
  kwi: { x: 106, y: 12, side: "right" },
  dmm: { x: 122, y: 37, side: "right" },
  bah: { x: 137, y: 10, side: "left", lead: [138, 24] },
  hmd: { x: 131, y: 66, side: "middle", lead: [131, 56] },
  jea: { x: 160, y: 95, side: "middle", lead: [160, 85] },
  soh: { x: 214, y: 36, side: "left", lead: [212, 42] },
  jed: { x: 56, y: 66, side: "left" },
};

/** The SVG text-anchor for a side, in a line that reads right to left or not. */
const anchor = (side: Side, rtl: boolean) => (side === "middle" ? "middle" : (side === "left") !== rtl ? "start" : "end");

/* ------------------------------------------------------------------ the parts */

export function ShipTools({ lang, desk, usdInr, aedInr }: { lang: Lang; desk: ShippingDesk | null; usdInr: number | null; aedInr: number | null }) {
  const w = SHIP_TOOLS[lang];
  // the port the freight sum and the map show: the first with this week's rate, else Jebel Ali
  const [route, setRoute] = useState<Route>(() => ORDER.find((r) => desk && (desk.lanes[r].c20 != null || desk.lanes[r].c40 != null)) ?? "jea");
  return (
    <div className={s.tools} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : "ltr"}>
      <h3 className={s.h3}>{w.title}</h3>
      <p className={s.intro}>{w.line}</p>
      <div className={s.folds}>
        <FitPart w={w} />
        <DubaiPart w={w} aedInr={aedInr} />
        <FreightPart w={w} lang={lang} desk={desk} usdInr={usdInr} route={route} setRoute={setRoute} />
      </div>
      <MapPart w={w} lang={lang} route={route} setRoute={setRoute} />
      <CratesPart w={w} />
    </div>
  );
}

/** One typed number with its unit beside the box. */
function Field({ label, hint, unit, value, set }: { label: string; hint?: string; unit: string; value: string; set: (v: string) => void }) {
  return (
    <label className={s.field}>
      <span className={s.fieldName}>
        {label}
        {hint && <small> ({hint})</small>}
      </span>
      <span className={s.inputWrap}>
        <input inputMode="decimal" dir="ltr" autoComplete="off" placeholder="0" value={value} onChange={(e) => set(clean(e.target.value))} />
        <b>{unit}</b>
      </span>
    </label>
  );
}

/* 1. how many boxes fit */
function FitPart({ w }: { w: ShipToolsWords }) {
  const [l, setL] = useState("");
  const [wd, setWd] = useState("");
  const [h, setH] = useState("");
  const [kg, setKg] = useState("");
  const box = [num(l), num(wd), num(h)] as const;
  const each = num(kg);
  const ready = box.every((x) => x > 0);
  const vol = (box[0] * box[1] * box[2]) / 1e6;
  return (
    <details className={s.fold}>
      <summary>{w.fit.title}</summary>
      <div className={s.body}>
        <p className={s.line}>{w.fit.line}</p>
        <div className={s.fields}>
          <Field label={w.fit.length} unit={w.units.cm} value={l} set={setL} />
          <Field label={w.fit.width} unit={w.units.cm} value={wd} set={setWd} />
          <Field label={w.fit.height} unit={w.units.cm} value={h} set={setH} />
          <Field label={w.fit.weight} hint={w.fit.optional} unit={w.units.kg} value={kg} set={setKg} />
        </div>
        {!ready ? (
          <p className={s.empty}>{w.fit.empty}</p>
        ) : (
          <ul className={s.cards} aria-live="polite">
            {BOXES.map((b) => {
              const r = fit(box, b);
              const used = r.n * vol;
              const inside = (b.l * b.w * b.h) / 1e6;
              const pct = Math.min(100, Math.round((used / inside) * 100));
              const heavy = each > 0 && r.n * each > b.kg;
              return (
                <li key={b.k} className={s.card}>
                  <h4 className={s.cardName}>{w.box[b.k]}</h4>
                  {r.n === 0 ? (
                    <p className={s.none}>{w.fit.none}</p>
                  ) : (
                    <>
                      <p className={s.big}>
                        <b>
                          <N>{fmt(r.n)}</N>
                        </b>{" "}
                        {w.fit.boxes}
                      </p>
                      <p className={s.small}>
                        {w.fit.layout}: <Triple a={r.along.map((x) => fmt(x))} />
                      </p>
                      <dl className={s.rows}>
                        <div>
                          <dt>{w.fit.used}</dt>
                          <dd>
                            <N>{fmt(used, 1)}</N> {w.units.m3} (<N>{pct}%</N>)
                          </dd>
                        </div>
                        {each > 0 && (
                          <div>
                            <dt>{w.fit.weightTotal}</dt>
                            <dd>
                              <N>{fmt(r.n * each)}</N> {w.units.kg}
                            </dd>
                          </div>
                        )}
                      </dl>
                      <div className={s.bar} aria-hidden="true">
                        <span style={{ inlineSize: `${pct}%` }} />
                      </div>
                      {heavy && (
                        <div className={s.warn} role="note">
                          <b>{w.fit.over}</b>
                          <dl className={s.rows}>
                            <div>
                              <dt>{w.fit.payload}</dt>
                              <dd>
                                {w.about} <N>{fmt(b.kg)}</N> {w.units.kg}
                              </dd>
                            </div>
                            <div>
                              <dt>{w.fit.maxByWeight}</dt>
                              <dd>
                                <N>{fmt(Math.floor(b.kg / each))}</N>
                              </dd>
                            </div>
                          </dl>
                        </div>
                      )}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <p className={s.note}>{w.fit.note}</p>
      </div>
    </details>
  );
}

/* 2. Dubai: duty, VAT and the landed cost */
function DubaiPart({ w, aedInr }: { w: ShipToolsWords; aedInr: number | null }) {
  const [value, setValue] = useState("");
  const [freight, setFreight] = useState("");
  const [ins, setIns] = useState("");
  const [cepa, setCepa] = useState(false);
  const v = num(value);
  // customs duty is 5% of the value with freight and insurance (CIF); VAT is 5% of that and the duty
  const cif = v + num(freight) + num(ins);
  const duty = cepa ? 0 : cif * 0.05;
  const vat = (cif + duty) * 0.05;
  const total = cif + duty + vat;
  return (
    <details className={s.fold}>
      <summary>{w.dubai.title}</summary>
      <div className={s.body}>
        <p className={s.line}>{w.dubai.line}</p>
        <div className={s.fields}>
          <Field label={w.dubai.value} unit="AED" value={value} set={setValue} />
          <Field label={w.dubai.freight} unit="AED" value={freight} set={setFreight} />
          <Field label={w.dubai.insurance} hint={w.dubai.optional} unit="AED" value={ins} set={setIns} />
        </div>
        <label className={s.check}>
          <input type="checkbox" checked={cepa} onChange={(e) => setCepa(e.target.checked)} />
          <span>{w.dubai.cepa}</span>
        </label>
        <p className={s.small}>{w.dubai.cepaNote}</p>
        {v > 0 ? (
          <div className={s.result} aria-live="polite">
            <dl className={s.rows}>
              <div>
                <dt>{w.dubai.cif}</dt>
                <dd>
                  <N>{aed(cif)}</N>
                </dd>
              </div>
              <div>
                <dt>
                  {w.dubai.duty} (<N>{cepa ? "0%" : "5%"}</N>)
                </dt>
                <dd>
                  <N>{aed(duty)}</N>
                </dd>
              </div>
              <div>
                <dt>
                  {w.dubai.vat} (<N>5%</N>)
                </dt>
                <dd>
                  <N>{aed(vat)}</N>
                </dd>
              </div>
              <div>
                <dt>{w.dubai.pay}</dt>
                <dd>
                  <N>{aed(duty + vat)}</N>
                </dd>
              </div>
            </dl>
            <p className={s.total}>
              <span>{w.dubai.total}</span>
              <b dir="ltr">{aed(total)}</b>
            </p>
            {aedInr ? (
              <p className={s.inr}>
                <span>{w.dubai.inr}</span>
                <b dir="ltr">{inr(total * aedInr)}</b>
                <small dir="ltr">AED 1 = {rupees(aedInr, true)}</small>
              </p>
            ) : (
              <p className={s.small}>{w.dubai.noInr}</p>
            )}
          </div>
        ) : (
          <p className={s.empty}>{w.dubai.empty}</p>
        )}
        <p className={s.note}>{w.dubai.extra}</p>
      </div>
    </details>
  );
}

/* 3. sea freight for a load, from this week's desk */
function FreightPart({
  w,
  lang,
  desk,
  usdInr,
  route,
  setRoute,
}: {
  w: ShipToolsWords;
  lang: Lang;
  desk: ShippingDesk | null;
  usdInr: number | null;
  route: Route;
  setRoute: (r: Route) => void;
}) {
  const id = useId();
  const port = SHIPPING_MORE[lang].routeTable.port;
  const [size, setSize] = useState<"c20" | "c40">(() => (desk && desk.lanes[route].c20 == null && desk.lanes[route].c40 != null ? "c40" : "c20"));
  const [count, setCount] = useState("1");
  const n = Math.floor(num(count));
  const rate = desk ? desk.lanes[route][size] : null;
  const step = (by: number) => setCount(String(Math.max(1, Math.min(999, (n || 0) + by))));
  return (
    <details className={s.fold}>
      <summary>{w.freight.title}</summary>
      <div className={s.body}>
        {!desk ? (
          <p className={s.empty}>{w.freight.noDesk}</p>
        ) : (
          <>
            <p className={s.line}>{w.freight.line}</p>
            <div className={s.fields}>
              <label className={s.field}>
                <span className={s.fieldName}>{w.freight.route}</span>
                <select className={s.select} value={route} onChange={(e) => isRoute(e.target.value) && setRoute(e.target.value)}>
                  {ORDER.map((r) => (
                    <option key={r} value={r}>
                      {port[r]}
                    </option>
                  ))}
                </select>
              </label>
              <div className={s.field} role="group" aria-labelledby={`${id}-size`}>
                <span id={`${id}-size`} className={s.fieldName}>
                  {w.freight.size}
                </span>
                <span className={s.seg}>
                  {(["c20", "c40"] as const).map((k) => (
                    <button key={k} type="button" aria-pressed={size === k} onClick={() => setSize(k)}>
                      {w.box[k]}
                    </button>
                  ))}
                </span>
              </div>
              <div className={s.field}>
                <label htmlFor={`${id}-n`} className={s.fieldName}>
                  {w.freight.count}
                </label>
                <span className={s.stepper}>
                  <button type="button" aria-label={w.freight.less} onClick={() => step(-1)} disabled={n <= 1}>
                    −
                  </button>
                  <input id={`${id}-n`} inputMode="decimal" dir="ltr" autoComplete="off" value={count} onChange={(e) => setCount(clean(e.target.value).replace(/[.,]/g, "").slice(0, 3))} />
                  <button type="button" aria-label={w.freight.more} onClick={() => step(1)} disabled={n >= 999}>
                    +
                  </button>
                </span>
              </div>
            </div>
            {rate == null ? (
              <p className={s.empty}>{w.freight.noRate}</p>
            ) : n < 1 ? (
              <p className={s.empty}>{w.freight.empty}</p>
            ) : (
              <div className={s.result} aria-live="polite">
                <dl className={s.rows}>
                  <div>
                    <dt>{w.freight.perBox}</dt>
                    <dd>
                      <N>{usd(rate)}</N>
                    </dd>
                  </div>
                </dl>
                <p className={s.total}>
                  <span>
                    {w.freight.total} <small>({n > 1 ? <Triple a={[fmt(n), w.box[size]]} /> : w.box[size]})</small>
                  </span>
                  <b dir="ltr">{usd(rate * n)}</b>
                </p>
                {usdInr ? (
                  <p className={s.inr}>
                    <span>{w.freight.inr}</span>
                    <b dir="ltr">{inr(rate * n * usdInr)}</b>
                    <small dir="ltr">$1 = {rupees(usdInr, true)}</small>
                  </p>
                ) : (
                  <p className={s.small}>{w.freight.noInr}</p>
                )}
              </div>
            )}
            {desk.week && (
              <p className={s.small} suppressHydrationWarning>
                {w.freight.asOf(dateIn(lang, desk.week))}
              </p>
            )}
            <p className={s.note}>{w.freight.extra}</p>
          </>
        )}
      </div>
    </details>
  );
}

/* 4a. the route map */
function MapPart({ w, lang, route, setRoute }: { w: ShipToolsWords; lang: Lang; route: Route; setRoute: (r: Route) => void }) {
  const id = useId();
  const rtl = RTL[lang];
  const port = SHIPPING_MORE[lang].routeTable.port;
  // on the map, the port's own name only: "Jebel Ali" of "Jebel Ali, Dubai"
  const short = (r: Route) => port[r].split(/[,،]/)[0].trim();
  const dir = rtl ? "rtl" : "ltr";
  const gap = rtl ? 13 : 11.5;
  const [fromA, ...fromB] = w.map.from.split(" ");
  return (
    <section className={s.block} aria-labelledby={`${id}-map`}>
      <h4 id={`${id}-map`} className={s.blockTitle}>
        {w.map.title}
      </h4>
      <p className={s.line}>{w.map.line}</p>
      <figure className={s.mapFig}>
        <svg className={s.map} viewBox={`0 0 ${MW} ${MH}`} role="img" aria-label={w.map.aria}>
          <rect className={s.land} width={MW} height={MH} />
          <path className={s.sea} d={SEA_D} />
          <path className={s.coast} d={COAST_D} />
          {ISLANDS_D.map((d) => (
            <path key={d} className={s.island} d={d} />
          ))}

          {/* the seas and the two narrows */}
          <text className={s.seaName} x={232} y={148} textAnchor="middle" direction={dir}>
            {w.map.arabianSea}
          </text>
          <text className={s.seaName} x={0} y={0} textAnchor="middle" direction={dir} transform={`translate(${X(35.95)} ${Y(25.0)}) rotate(59)`}>
            {w.map.redSea}
          </text>
          <text className={s.strait} x={X(MANDEB[0]) - 5} y={Y(MANDEB[1]) + 3} textAnchor={anchor("right", rtl)} direction={dir}>
            {w.map.mandeb}
          </text>
          <text className={s.strait} x={X(HORMUZ[0]) + 6} y={Y(HORMUZ[1]) - 2} textAnchor={anchor("left", rtl)} direction={dir}>
            {w.map.hormuz}
          </text>

          {/* every route, then the chosen one on top */}
          {ORDER.filter((r) => r !== route).map((r) => (
            <path key={r} className={s.route} d={PATH_D[r]} />
          ))}
          <path className={s.routeOn} d={PATH_D[route]} />

          {/* thin lines from the dots out to their labels */}
          {ORDER.map((r) => {
            const lead = LABEL[r].lead;
            return lead ? <line key={r} className={s.leader} x1={X(PORT[r][0])} y1={Y(PORT[r][1])} x2={lead[0]} y2={lead[1]} /> : null;
          })}

          {ORDER.map((r) => (
            <circle key={r} className={r === route ? s.portOn : s.port} cx={X(PORT[r][0])} cy={Y(PORT[r][1])} r={r === route ? 3.6 : 3} />
          ))}
          <circle className={s.origin} cx={X(NS[0])} cy={Y(NS[1])} r={4.2} />

          {ORDER.map((r) => {
            const L = LABEL[r];
            const a = anchor(L.side, rtl);
            return (
              <text key={r} className={r === route ? s.labelOn : s.label} x={L.x} y={L.y} textAnchor={a} direction={dir}>
                <tspan className={s.portName}>{short(r)}</tspan>
                <tspan className={s.days} x={L.x} dy={gap}>
                  {w.map.days(DAYS[r][0], DAYS[r][1])}
                </tspan>
              </text>
            );
          })}
          <text className={s.label} x={301} y={70} textAnchor="middle" direction={dir}>
            <tspan className={s.portName}>{fromA}</tspan>
            {fromB.length > 0 && (
              <tspan className={s.portName} x={301} dy={gap}>
                {fromB.join(" ")}
              </tspan>
            )}
          </text>
        </svg>
      </figure>
      <p className={s.small}>{w.map.pick}</p>
      <ul className={s.legend}>
        {ORDER.map((r) => (
          <li key={r}>
            <button type="button" aria-pressed={r === route} onClick={() => setRoute(r)}>
              <span className={s.legendName}>{port[r]}</span>
              <span className={s.legendDays}>{w.map.days(DAYS[r][0], DAYS[r][1])}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className={s.note}>{w.map.note}</p>
    </section>
  );
}

/* 4b. the three containers, side by side in size */
const S = 20; // drawing units a metre
const DEPTH_X = 0.5 * Math.cos(Math.PI / 6);
const DEPTH_Y = 0.5 * Math.sin(Math.PI / 6);
const PAD = 1.5;
const LONGEST = Math.max(...BOXES.map((b) => b.l));
const widest = (LONGEST / 100) * S + (235 / 100) * S * DEPTH_X + 2 * PAD;

function Crate({ b }: { b: Box }) {
  const L = (b.l / 100) * S;
  const H = (b.h / 100) * S;
  const dx = r1((b.w / 100) * S * DEPTH_X);
  const dy = r1((b.w / 100) * S * DEPTH_Y);
  const vw = r1(L + dx + 2 * PAD);
  const vh = r1(H + dy + 2 * PAD);
  const x0 = PAD;
  const y0 = PAD + dy;
  const ribs = Array.from({ length: Math.floor(L / 6) - 1 }, (_, i) => `M${r1(x0 + 6 * (i + 1))} ${r1(y0 + 2)}V${r1(y0 + H - 2)}`).join("");
  const ex = r1(x0 + L + dx / 2);
  return (
    <svg className={s.crate} viewBox={`0 0 ${vw} ${vh}`} style={{ inlineSize: `${(vw / widest) * 100}%` }} aria-hidden="true">
      <path className={s.cTop} d={`M${x0} ${y0}L${x0 + dx} ${PAD}H${r1(x0 + L + dx)}L${r1(x0 + L)} ${y0}Z`} />
      <path className={s.cEnd} d={`M${r1(x0 + L)} ${y0}L${r1(x0 + L + dx)} ${PAD}V${r1(PAD + H)}L${r1(x0 + L)} ${r1(y0 + H)}Z`} />
      <rect className={s.cFront} x={x0} y={y0} width={r1(L)} height={r1(H)} />
      <path className={s.cRib} d={ribs} />
      <path className={s.cRib} d={`M${ex} ${r1(y0 - dy / 2 + 1)}V${r1(y0 - dy / 2 + H - 1)}`} />
    </svg>
  );
}

function CratesPart({ w }: { w: ShipToolsWords }) {
  const id = useId();
  return (
    <section className={s.block} aria-labelledby={`${id}-crates`}>
      <h4 id={`${id}-crates`} className={s.blockTitle}>
        {w.boxes.title}
      </h4>
      <p className={s.line}>
        {w.boxes.line} ({w.boxes.lwh})
      </p>
      <ul className={s.crates}>
        {BOXES.map((b) => (
          <li key={b.k}>
            <p className={s.crateName}>
              <b>{w.box[b.k]}</b>
              <span>
                <Triple a={[b.l, b.w, b.h].map((x) => (x / 100).toFixed(2))} /> {w.units.m}
              </span>
            </p>
            <Crate b={b} />
            <p className={s.crateFacts}>
              <span>
                {w.boxes.space}: {w.about} <N>{b.m3}</N> {w.units.m3}
              </span>
              <span>
                {w.boxes.payload}: {w.about} <N>{fmt(b.kg)}</N> {w.units.kg}
              </span>
            </p>
          </li>
        ))}
      </ul>
      <p className={s.note}>{w.fit.note}</p>
    </section>
  );
}
