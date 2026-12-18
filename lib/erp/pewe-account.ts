import "server-only";
import { db, num } from "./db";
import { fundBalances, placeBalances } from "./books";
import { fyOf, todayIST, type Head } from "./labels";

/**
 * The Pewe account, for members: what is left, the money that came in and the
 * money given out. Only totals: each month by fund (money in) or by what it
 * was for (money given out). Never a single payment, a name, a phone, a
 * family or a receipt that could point to a person.
 */

export interface Part {
  /** the fund for money in; what it was for, for money given out */
  key: string;
  paise: number;
  /** how many payments made it up */
  count: number;
}

export interface Month {
  /** "2026-12" */
  month: string;
  paise: number;
  count: number;
  parts: Part[];
}

export interface PeweAccount {
  /** what is left now, all of it */
  total: number;
  /** where it is kept: in the bank and as cash */
  bank: number;
  cash: number;
  funds: { head: Head; paise: number }[];
  /** the last day anything was written in the book, or null */
  lastOn: string | null;
  fy: string;
  /** the financial years that have any money, newest first */
  years: string[];
  inTotal: number;
  inCount: number;
  inByHead: Part[];
  inMonths: Month[];
  outTotal: number;
  outCount: number;
  outByPurpose: Part[];
  outMonths: Month[];
}

type Row = { month: string; key: string; paise: number; count: number };

const months = (rows: Row[]): Month[] => {
  const m = new Map<string, Month>();
  for (const r of rows) {
    const g = m.get(r.month) ?? {
      month: r.month,
      paise: 0,
      count: 0,
      parts: [],
    };
    g.paise += r.paise;
    g.count += r.count;
    g.parts.push({ key: r.key, paise: r.paise, count: r.count });
    m.set(r.month, g);
  }
  for (const g of m.values()) g.parts.sort((a, b) => b.paise - a.paise);
  return [...m.values()].sort((a, b) => b.month.localeCompare(a.month));
};

const parts = (rows: Row[]): Part[] => {
  const m = new Map<string, Part>();
  for (const r of rows) {
    const p = m.get(r.key) ?? { key: r.key, paise: 0, count: 0 };
    p.paise += r.paise;
    p.count += r.count;
    m.set(r.key, p);
  }
  return [...m.values()].sort((a, b) => b.paise - a.paise);
};

const rowsOf = (rs: Record<string, unknown>[]): Row[] =>
  rs.map((r) => ({
    month: String(r.month),
    key: String(r.key),
    paise: num(r.paise),
    count: num(r.n),
  }));

export async function peweAccount(fyWanted: string | null): Promise<PeweAccount> {
  const yearsRows = await db()`
    SELECT fy FROM (SELECT DISTINCT fy FROM erp_money_in WHERE cancelled_at IS NULL
                    UNION SELECT DISTINCT fy FROM erp_money_out WHERE cancelled_at IS NULL) y
     ORDER BY fy DESC`;
  const now = fyOf(todayIST());
  const years = [...new Set([now, ...yearsRows.map((r) => String(r.fy))])].sort().reverse();
  const fy = fyWanted && years.includes(fyWanted) ? fyWanted : now;

  const [places, funds, ins, outs, last] = await Promise.all([
    placeBalances(),
    fundBalances(),
    db()`SELECT to_char(on_date, 'YYYY-MM') AS month, head AS key, sum(amount_paise) AS paise, count(*) AS n
           FROM erp_money_in WHERE fy = ${fy} AND cancelled_at IS NULL GROUP BY 1, 2`,
    db()`SELECT to_char(on_date, 'YYYY-MM') AS month, purpose AS key, sum(amount_paise) AS paise, count(*) AS n
           FROM erp_money_out WHERE fy = ${fy} AND cancelled_at IS NULL GROUP BY 1, 2`,
    db()`SELECT to_char(max(d), 'YYYY-MM-DD') AS d FROM (
            SELECT max(on_date) AS d FROM erp_money_in WHERE cancelled_at IS NULL
            UNION ALL SELECT max(on_date) FROM erp_money_out WHERE cancelled_at IS NULL) x`,
  ]);

  const inRows = rowsOf(ins);
  const outRows = rowsOf(outs);
  const sum = (rs: Row[], f: "paise" | "count") => rs.reduce((s, r) => s + r[f], 0);

  return {
    total: places.cash + places.bank,
    bank: places.bank,
    cash: places.cash,
    funds: funds.map((f) => ({ head: f.head, paise: f.left })),
    lastOn: (last[0]?.d as string) ?? null,
    fy,
    years,
    inTotal: sum(inRows, "paise"),
    inCount: sum(inRows, "count"),
    inByHead: parts(inRows),
    inMonths: months(inRows),
    outTotal: sum(outRows, "paise"),
    outCount: sum(outRows, "count"),
    outByPurpose: parts(outRows),
    outMonths: months(outRows),
  };
}
