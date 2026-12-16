"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { CALC_BY_SLUG } from "@/lib/logistics/calc";
import { parse, shown, work, exampleRaw } from "@/lib/logistics/calc/parse";
import type { Calc, Field, Row } from "@/lib/logistics/calc/types";
import k from "./logistics-kit.module.css";

/**
 * One calculator: the boxes, then the answer, worked out as you type. The boxes
 * start empty with the worked example shown faintly in each; "Fill in the
 * example" types it in. Money calculators work in the currency you pick, kept
 * on this phone for the next one.
 */

export interface CalcWords {
  answer: string;
  tryExample: string;
  clear: string;
  currency: string;
  optional: string;
  waiting: string;
  fix: string;
  /** under every answer: an estimate, to confirm before quoting or paying */
  estimate: string;
  /** the reader's language, for the words above */
  lang: string;
  dir?: "rtl";
}

const CURRENCIES = ["AED", "INR", "USD", "SAR", "OMR", "QAR", "KWD", "BHD", "EUR", "GBP", "CNY"];
const CCY_KEY = "psws-currency";

const startOf = (c: Calc): Record<string, string> =>
  Object.fromEntries(c.fields.map((f) => [f.k, f.kind === "pick" ? String(f.pick?.some(([x]) => x === String(f.ex)) ? f.ex : f.pick?.[0]?.[0] ?? "") : ""]));

function fmt(row: Row, ccy: string): { text: string; before?: string; after?: string } {
  if (typeof row.value === "string") return { text: row.value };
  const dp = row.dp ?? 2;
  const money = row.unit === "$";
  const text = new Intl.NumberFormat(ccy === "INR" && money ? "en-IN" : "en-US", {
    minimumFractionDigits: money ? dp : 0,
    maximumFractionDigits: dp,
  }).format(row.value);
  if (money) return { text, before: ccy };
  if (row.unit === "%") return { text: `${text}%` };
  return { text, after: row.unit };
}

function Value({ row, ccy }: { row: Row; ccy: string }) {
  const v = fmt(row, ccy);
  return (
    <bdi className={k.val} dir="ltr">
      {v.before && <small>{v.before} </small>}
      {v.text}
      {v.after && <small> {v.after}</small>}
    </bdi>
  );
}

function Box({
  f,
  value,
  bad,
  ccy,
  words,
  onChange,
  onBlur,
}: {
  f: Field;
  value: string;
  bad?: string;
  ccy: string;
  words: CalcWords;
  onChange: (x: string) => void;
  onBlur: () => void;
}) {
  const id = useId();
  const unit = f.unit === "$" ? ccy : f.unit;
  const help = [f.hint ? `${id}-h` : "", bad ? `${id}-e` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={k.field}>
      <label htmlFor={id} className={k.label}>
        {f.label}
        {f.optional && (
          <span className={k.opt} lang={words.lang} dir={words.dir}>
            {words.optional}
          </span>
        )}
      </label>
      {f.kind === "pick" ? (
        <select id={id} className={k.input} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={help}>
          {f.pick?.map(([x, label]) => (
            <option key={x} value={x}>
              {label}
            </option>
          ))}
        </select>
      ) : (
        <div className={k.inputWrap} data-bad={bad ? "" : undefined}>
          <input
            id={id}
            className={k.input}
            type={f.kind === "date" ? "date" : "text"}
            inputMode={f.kind === "date" ? undefined : f.kind === "int" ? "numeric" : "decimal"}
            autoComplete="off"
            enterKeyHint="next"
            dir="ltr"
            value={value}
            placeholder={f.kind === "date" ? undefined : String(f.ex)}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            aria-invalid={bad ? true : undefined}
            aria-describedby={help}
          />
          {unit && f.kind !== "date" && (
            <span className={k.unit} aria-hidden="true">
              {unit}
            </span>
          )}
        </div>
      )}
      {f.hint && (
        <p id={`${id}-h`} className={k.hint}>
          {f.hint}
        </p>
      )}
      {bad && (
        <p id={`${id}-e`} className={k.bad}>
          {bad}
        </p>
      )}
    </div>
  );
}

export function CalcBox({ slug, words }: { slug: string; words: CalcWords }) {
  const c = CALC_BY_SLUG.get(slug)!;
  const [raw, setRaw] = useState<Record<string, string>>(() => startOf(c));
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const [ccy, setCcy] = useState("AED");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CCY_KEY);
      if (saved && CURRENCIES.includes(saved)) setCcy(saved);
    } catch {
      /* private mode: AED */
    }
  }, []);

  const pickCcy = (x: string) => {
    setCcy(x);
    try {
      localStorage.setItem(CCY_KEY, x);
    } catch {
      /* not kept: fine */
    }
  };

  const checked = useMemo(() => parse(c, raw), [c, raw]);
  const fields = useMemo(() => shown(c, ("v" in checked ? checked.v : Object.fromEntries(c.fields.filter((f) => f.kind === "pick").map((f) => [f.k, raw[f.k]])))), [c, checked, raw]);
  const typed = c.fields.some((f) => f.kind !== "pick" && (raw[f.k] ?? "").trim() !== "");
  const result = "v" in checked ? work(c, checked.v) : null;
  const bad = "bad" in checked ? checked.bad : {};
  // a box's message shows once it was left, or when something was typed in it
  const badShown = (key: string) => (touched.has(key) || (raw[key] ?? "").trim() !== "" ? bad[key] : undefined);
  const anyShown = Object.keys(bad).some((key) => badShown(key));

  const set = (key: string, x: string) => setRaw((r) => ({ ...r, [key]: x }));
  const fill = () => {
    setRaw(exampleRaw(c));
    setTouched(new Set());
  };
  const clear = () => {
    setRaw(startOf(c));
    setTouched(new Set());
  };

  const rows = result && Array.isArray(result) ? result : null;
  const main = rows?.find((r) => r.main) ?? rows?.[0];
  const rest = rows?.filter((r) => r !== main) ?? [];

  return (
    <div className={k.calc} lang="en" dir="ltr">
      <form className={k.form} onSubmit={(e) => e.preventDefault()} noValidate>
        <div className={k.tools}>
          <button type="button" className={k.btn} onClick={fill} lang={words.lang} dir={words.dir}>
            {words.tryExample}
          </button>
          <button type="button" className={k.btnGhost} onClick={clear} lang={words.lang} dir={words.dir}>
            {words.clear}
          </button>
          {c.money && (
            <label className={k.ccy}>
              <span lang={words.lang} dir={words.dir}>
                {words.currency}
              </span>
              <select value={ccy} onChange={(e) => pickCcy(e.target.value)}>
                {CURRENCIES.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <div className={k.fields}>
          {fields.map((f) => (
            <Box
              key={f.k}
              f={f}
              value={raw[f.k] ?? ""}
              bad={badShown(f.k)}
              ccy={ccy}
              words={words}
              onChange={(x) => set(f.k, x)}
              onBlur={() => setTouched((t) => (t.has(f.k) ? t : new Set(t).add(f.k)))}
            />
          ))}
        </div>
      </form>

      <section className={k.plate} aria-live="polite" aria-atomic="true">
        <h2 className={k.plateHead} lang={words.lang} dir={words.dir}>
          {words.answer}
        </h2>
        {main ? (
          <>
            <p className={k.mainLabel}>{main.label}</p>
            <p className={k.mainVal}>
              <Value row={main} ccy={ccy} />
            </p>
            {main.note && <p className={k.mainNote}>{main.note}</p>}
            {rest.length > 0 && (
              <dl className={k.rows}>
                {rest.map((r) => (
                  <div key={r.label} className={k.row}>
                    <dt>{r.label}</dt>
                    <dd>
                      <Value row={r} ccy={ccy} />
                      {r.note && <small className={k.rowNote}>{r.note}</small>}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <p className={k.estimate} lang={words.lang} dir={words.dir}>
              {words.estimate}
            </p>
          </>
        ) : result && "error" in result ? (
          <p className={k.plateMsg}>{result.error}</p>
        ) : (
          <p className={k.plateMsg} lang={words.lang} dir={words.dir}>
            {typed && anyShown ? words.fix : words.waiting}
          </p>
        )}
      </section>
    </div>
  );
}
