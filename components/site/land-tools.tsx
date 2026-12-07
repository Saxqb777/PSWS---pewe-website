"use client";

import { useState } from "react";
import { AREA_UNITS, LENGTH_UNITS, feetInches, fromFt, fromSqft, nice, toFt, toSqft, type AreaUnit, type LengthUnit } from "@/lib/land";
import { PLACE_GROUPS, rateText, type PlaceGroup, type RateUnit } from "@/lib/property";
import { PROPERTY } from "@/lib/i18n/property";
import type { Lang } from "@/lib/lang";
import s from "./land.module.css";

export interface ShownRate {
  id: string;
  group: PlaceGroup;
  unit: RateUnit;
  name: string;
  band: [number, number];
  flat: boolean;
}

const num = (x: string) => {
  const v = Number(String(x).replace(/[,\s₹]/g, ""));
  return Number.isFinite(v) && v > 0 ? v : 0;
};
const keep = (x: string) => x.replace(/[^\d.,]/g, "");

/** ₹ in lakh and crore, the way land is talked about here. */
function worth(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toLocaleString("en-IN", { maximumFractionDigits: 2 })} crore`;
  if (n >= 1e5) return `₹${(n / 1e5).toLocaleString("en-IN", { maximumFractionDigits: 2 })} lakh`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

const PER_SQFT: Record<RateUnit, number> = { sqft: 1, guntha: 1089, acre: 43560 };

/**
 * Property and land: a land converter and a length converter (type in any
 * box), a plot calculator drawn to scale beside one guntha, and the rate
 * table; tapping a rate puts it in the calculator. All on the phone.
 */
export function LandTools({ lang, rates, checked, sources, reckoner }: { lang: Lang; rates: ShownRate[]; checked: string; sources: { title: string; url: string }[]; reckoner: string }) {
  const t = PROPERTY[lang];

  // land: the box typed in last, and what was typed
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("guntha");
  const [areaText, setAreaText] = useState("1");
  const sqft = toSqft(num(areaText), areaUnit);

  const [lenUnit, setLenUnit] = useState<LengthUnit>("ft");
  const [lenText, setLenText] = useState("1");
  const ft = toFt(num(lenText), lenUnit);

  // the plot
  const [plotIn, setPlotIn] = useState<"ft" | "m">("ft");
  const [L, setL] = useState({ a: "", b: "" });
  const [W, setW] = useState({ a: "", b: "" });
  const sideFt = (x: { a: string; b: string }) => (plotIn === "ft" ? num(x.a) + num(x.b) / 12 : toFt(num(x.a), "m"));
  const lf = sideFt(L);
  const wf = sideFt(W);
  const plot = lf * wf;

  // the rate for the plot: one from the table, or typed
  const [rateId, setRateId] = useState<string>("");
  const [ownRate, setOwnRate] = useState("");
  const [ownPer, setOwnPer] = useState<RateUnit>("sqft");
  const chosen = rates.find((r) => r.id === rateId) ?? null;
  const band: [number, number] | null = chosen
    ? [(plot / PER_SQFT[chosen.unit]) * chosen.band[0], (plot / PER_SQFT[chosen.unit]) * chosen.band[1]]
    : num(ownRate)
      ? [(plot / PER_SQFT[ownPer]) * num(ownRate), (plot / PER_SQFT[ownPer]) * num(ownRate)]
      : null;

  const use = (id: string) => {
    setRateId(id);
    setOwnRate("");
    document.getElementById("plot")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // the drawing: the plot and one guntha (33 × 33 ft), to the same scale
  const G = 33;
  const span = Math.max(lf, wf, G) * 1.08;
  const sc = 300 / span;

  return (
    <div className={s.tools}>
      <section id="land" className={s.card} aria-labelledby="land-t">
        <h2 id="land-t" className={s.h2}>
          {t.land.title}
        </h2>
        <p className={s.small}>{t.land.line}</p>
        <div className={s.grid}>
          {AREA_UNITS.map((u) => (
            <label key={u.id} className={`${s.box} ${areaUnit === u.id ? s.boxOn : ""}`}>
              <span>{t.land.units[u.id]}</span>
              <input
                inputMode="decimal"
                value={areaUnit === u.id ? areaText : sqft ? nice(fromSqft(sqft, u.id)) : ""}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  setAreaUnit(u.id);
                  setAreaText(keep(e.target.value));
                }}
              />
            </label>
          ))}
        </div>
        <p className={s.cheat}>{t.land.cheat}</p>
      </section>

      <section id="length" className={s.card} aria-labelledby="length-t">
        <h2 id="length-t" className={s.h2}>
          {t.length.title}
        </h2>
        <p className={s.small}>{t.length.line}</p>
        <div className={s.grid}>
          {LENGTH_UNITS.map((u) => (
            <label key={u.id} className={`${s.box} ${lenUnit === u.id ? s.boxOn : ""}`}>
              <span>{t.length.units[u.id]}</span>
              <input
                inputMode="decimal"
                value={lenUnit === u.id ? lenText : ft ? nice(fromFt(ft, u.id)) : ""}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  setLenUnit(u.id);
                  setLenText(keep(e.target.value));
                }}
              />
            </label>
          ))}
        </div>
        {ft > 0 && (
          <p className={s.cheat}>
            {t.length.ftIn}: <b>{feetInches(ft)}</b>
          </p>
        )}
      </section>

      <section id="plot" className={`${s.card} ${s.plotCard}`} aria-labelledby="plot-t">
        <h2 id="plot-t" className={s.h2}>
          {t.plot.title}
        </h2>
        <p className={s.small}>{t.plot.line}</p>
        <div className={s.toggle} role="group">
          <button type="button" aria-pressed={plotIn === "ft"} onClick={() => setPlotIn("ft")}>
            {t.plot.feet}
          </button>
          <button type="button" aria-pressed={plotIn === "m"} onClick={() => setPlotIn("m")}>
            {t.plot.metres}
          </button>
        </div>
        {(
          [
            [t.plot.length, L, setL],
            [t.plot.width, W, setW],
          ] as const
        ).map(([label, v, setV]) => (
          <fieldset key={label} className={s.side}>
            <legend>{label}</legend>
            <label className={s.unitBox}>
              <input inputMode="decimal" placeholder="0" value={v.a} onChange={(e) => setV({ ...v, a: keep(e.target.value) })} aria-label={`${label} (${plotIn === "ft" ? "ft" : "m"})`} />
              <b>{plotIn === "ft" ? "ft" : "m"}</b>
            </label>
            {plotIn === "ft" && (
              <label className={s.unitBox}>
                <input inputMode="decimal" placeholder="0" value={v.b} onChange={(e) => setV({ ...v, b: keep(e.target.value) })} aria-label={`${label} (in)`} />
                <b>in</b>
              </label>
            )}
          </fieldset>
        ))}

        {plot > 0 && (
          <>
            <dl className={s.area}>
              {(["guntha", "acre", "sqft", "sqm", "gaj"] as AreaUnit[]).map((u) => (
                <div key={u}>
                  <dt>{t.land.units[u]}</dt>
                  <dd>{nice(fromSqft(plot, u))}</dd>
                </div>
              ))}
            </dl>
            <figure className={s.drawing}>
              <svg viewBox="-6 -6 312 312" role="img" aria-label={t.plot.beside(nice(plot / 1089))}>
                <rect x="0" y="0" width={Math.max(lf * sc, 1)} height={Math.max(wf * sc, 1)} className={s.plotRect} />
                <rect x="0" y="0" width={G * sc} height={G * sc} className={s.gunthaRect} />
                <text x={G * sc + 4} y="14" className={s.gunthaText}>
                  {t.plot.oneGuntha}
                </text>
                {lf * sc > 70 && wf * sc > 28 && (
                  <text x={(lf * sc) / 2} y={(wf * sc) / 2 + 5} textAnchor="middle" className={s.plotText}>
                    {t.plot.yours}
                  </text>
                )}
              </svg>
              <figcaption>{t.plot.beside(nice(plot / 1089))}</figcaption>
            </figure>
          </>
        )}

        <div className={s.rateRow}>
          <label className={s.box}>
            <span>{t.plot.rate}</span>
            <select value={rateId} onChange={(e) => setRateId(e.target.value)}>
              <option value="">{t.plot.pick}</option>
              {PLACE_GROUPS.map((g) => (
                <optgroup key={g} label={t.rates.groups[g]}>
                  {rates
                    .filter((r) => r.group === g)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}: {rateText(r.band)} {t.rates.per[r.unit]}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <div className={s.own}>
            <label className={s.box}>
              <span>{t.plot.ownRate}</span>
              <input
                inputMode="decimal"
                placeholder="₹"
                value={ownRate}
                onChange={(e) => {
                  setOwnRate(keep(e.target.value));
                  setRateId("");
                }}
              />
            </label>
            <label className={s.box}>
              <span>&nbsp;</span>
              <select value={ownPer} onChange={(e) => setOwnPer(e.target.value as RateUnit)} aria-label={t.plot.ownRate}>
                {(["sqft", "guntha", "acre"] as RateUnit[]).map((u) => (
                  <option key={u} value={u}>
                    {t.plot.per[u]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        {plot > 0 && band && (
          <p className={s.worth}>
            <span>{t.plot.worth}</span>
            <b>{band[0] === band[1] ? worth(band[0]) : `${worth(band[0])} – ${worth(band[1])}`}</b>
          </p>
        )}
      </section>

      <section id="rates" className={s.ratesCard} aria-labelledby="rates-t">
        <h2 id="rates-t" className={s.h2}>
          {t.rates.title}
        </h2>
        <p className={s.small}>{t.rates.line}</p>
        {PLACE_GROUPS.map((g) => (
          <div key={g} className={s.group}>
            <h3>{t.rates.groups[g]}</h3>
            <ul>
              {rates
                .filter((r) => r.group === g)
                .map((r) => (
                  <li key={r.id}>
                    <div className={s.rateName}>
                      <b>{r.name}</b>
                      {r.flat && <small>{t.rates.oneBhk(rateText([r.band[0] * 500, r.band[1] * 500]))}</small>}
                      {r.unit === "acre" && (
                        <small>
                          {rateText([Math.round(r.band[0] / 40), Math.round(r.band[1] / 40)])} {t.rates.per.guntha}
                        </small>
                      )}
                    </div>
                    <div className={s.rateVal}>
                      <span>{rateText(r.band)}</span>
                      <small>{t.rates.per[r.unit]}</small>
                    </div>
                    <button type="button" onClick={() => use(r.id)} aria-label={`${t.rates.use}: ${r.name}`}>
                      {t.rates.use}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        <p className={s.small}>{checked}</p>
        {sources.length > 0 && (
          <p className={s.small}>
            {t.rates.from}:{" "}
            {sources.map((x, i) => (
              <span key={x.url}>
                {i > 0 && " · "}
                <a href={x.url} target="_blank" rel="noopener noreferrer">
                  {x.title || new URL(x.url).hostname}
                </a>
              </span>
            ))}
          </p>
        )}
        <a className={s.reckoner} href={reckoner} target="_blank" rel="noopener noreferrer">
          {t.rates.reckoner} ↗
        </a>
      </section>
    </div>
  );
}
