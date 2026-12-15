import type { Calc, Field, Result, V } from "./types";

/** What was typed, kept to digits, "." and "-"; Devanagari, Urdu and Arabic digits become 0–9, and commas go. */
export function cleanNum(raw: string): string {
  return raw
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/٫/g, ".")
    .replace(/[,\s٬]/g, "")
    .trim();
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** The fields asked right now (some only show for a method or option chosen above). */
export const shown = (c: Calc, v: V): Field[] => c.fields.filter((f) => !f.show || f.show(v));

/**
 * Checks what was typed against each field: numbers, whole numbers, dates, the
 * lowest and highest allowed. Gives the values, or a message for each field that is wrong.
 */
export function parse(c: Calc, raw: Record<string, string>): { v: V } | { bad: Record<string, string> } {
  const v: V = {};
  // picks first, so a field that depends on one knows whether it is asked
  for (const f of c.fields) if (f.kind === "pick") v[f.k] = raw[f.k] ?? String(f.pick?.[0]?.[0] ?? "");
  const bad: Record<string, string> = {};
  for (const f of shown(c, v)) {
    if (f.kind === "pick") {
      if (!f.pick?.some(([x]) => x === v[f.k])) bad[f.k] = "Choose one.";
      continue;
    }
    const text = (raw[f.k] ?? "").trim();
    if (f.kind === "date") {
      if (!text) bad[f.k] = "Pick a date.";
      else if (!ISO.test(text) || Number.isNaN(Date.parse(text))) bad[f.k] = "Enter a real date.";
      else v[f.k] = text;
      continue;
    }
    const t = cleanNum(text);
    if (!t) {
      if (f.optional) v[f.k] = 0;
      else bad[f.k] = "Fill this in.";
      continue;
    }
    const x = Number(t);
    if (!Number.isFinite(x)) {
      bad[f.k] = "Use numbers only.";
      continue;
    }
    const min = f.min ?? 0;
    if (x < min) bad[f.k] = min === 0 ? "Can't be below 0." : `At least ${min}.`;
    else if (f.max !== undefined && x > f.max) bad[f.k] = `At most ${f.max}.`;
    else if (f.kind === "int" && !Number.isInteger(x)) bad[f.k] = "A whole number.";
    else v[f.k] = x;
  }
  return Object.keys(bad).length ? { bad } : { v };
}

/** Runs a calculator safely: a sum that breaks (divide by 0, too big) gives a plain message, never NaN. */
export function work(c: Calc, v: V): Result {
  try {
    const r = c.run(v);
    if (!Array.isArray(r)) return r;
    for (const row of r)
      if (typeof row.value === "number" && !Number.isFinite(row.value)) return { error: "That can't be worked out with these numbers. Check for a 0 where a number is needed." };
    return r;
  } catch {
    return { error: "That can't be worked out with these numbers." };
  }
}

/** The worked example's values, as if typed. */
export const exampleRaw = (c: Calc): Record<string, string> => Object.fromEntries(c.fields.map((f) => [f.k, String(f.ex)]));
