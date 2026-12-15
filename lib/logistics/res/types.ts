/**
 * The shapes of Shipping & Clearance's practical library (the guide's Appendix C
 * and D): Excel templates, step-by-step SOPs, ready emails, and the academy's
 * levels, quizzes, cases and interview questions. All of it is in English, like
 * the guide's 250 topics; every example in it is made up.
 */

/** One column of an Excel template. */
export interface SheetCol {
  /** the heading, short: "ETA (planned)" */
  h: string;
  /** width in characters; 14 when not given */
  w?: number;
  /** how Excel shows the cells; "text" when not given */
  kind?: "text" | "date" | "num" | "money" | "pct";
  /**
   * A formula for every row, with {r} for the row's own number:
   * "=D{r}*E{r}" or "=IF(H{r}=\"\",\"\",H{r}-G{r})". Excel works it out when the file opens.
   */
  f?: string;
}

/** An Excel template: one tracker sheet with a few made-up sample rows, and a "How to use" sheet. */
export interface Sheet {
  slug: string;
  /** "Inbound shipment tracker" */
  name: string;
  /** one line: what it is for */
  line: string;
  /** the guide topics it goes with */
  topics: number[];
  cols: SheetCol[];
  /** 3 made-up sample rows, one value per column (null for a formula column or an empty cell); dates as "2026-03-14" */
  rows: (string | number | null)[][];
  /** the "How to use" sheet, one short line each */
  notes: string[];
  /** add a TOTAL row under the samples, summing these columns (by heading) */
  sum?: string[];
}

/** A standard operating procedure: purpose, scope, who does what, the steps, and how it is kept in check. */
export interface Sop {
  slug: string;
  /** "Sea import" */
  name: string;
  /** one line: what it covers */
  line: string;
  topics: number[];
  purpose: string;
  scope: string;
  /** Responsible, Accountable, Consulted, Informed: a role each, like "Logistics coordinator" */
  raci: { task: string; r: string; a: string; c: string; i: string }[];
  /** in order; the detail is one or two short sentences */
  steps: { step: string; detail?: string }[];
  controls: string[];
  escalation: string[];
  kpis: string[];
  records: string[];
}

/** A ready email: subject and body with [square-bracket] blanks to fill. */
export interface Mail {
  slug: string;
  /** "Freight quotation request" */
  name: string;
  /** when to send it, one line */
  when: string;
  subject: string;
  /** plain text with line breaks (\n); blanks in [square brackets] */
  body: string;
  topics: number[];
}

export type LevelSlug = "foundation" | "intermediate" | "advanced" | "management";

/** A level of the academy: what it covers, the topics to read in order, the calculators to try. */
export interface Level {
  slug: LevelSlug;
  name: string;
  line: string;
  topics: number[];
  /** calculator slugs (lib/logistics/calc) */
  tools: string[];
}

/** One quiz question: a short real-life situation, four answers, the right one, and why. */
export interface Question {
  level: LevelSlug;
  q: string;
  options: [string, string, string, string];
  /** 0 to 3 */
  answer: number;
  why: string;
  /** the guide topic that explains it */
  topic: number;
}

/** A case study: what happened, what was decided, what it cost and risked, how it ended, and the lesson. */
export interface Case {
  slug: string;
  name: string;
  line: string;
  facts: string;
  decision: string;
  cost: string;
  risk: string;
  outcome: string;
  lesson: string;
  topics: number[];
}

/** An interview question with a model answer built on a situation. */
export interface Interview {
  q: string;
  a: string;
  topics: number[];
}
