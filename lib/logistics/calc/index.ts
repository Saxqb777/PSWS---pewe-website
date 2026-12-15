import { GROUPS, type Calc, type GroupKey } from "./types";
import { SIZE } from "./size";
import { FREIGHT } from "./freight";
import { DUTY } from "./duty";
import { PORT } from "./port";
import { MONEY } from "./money";
import { STOCK } from "./stock";
import { TRADE } from "./trade";
import { DECIDE } from "./decide";
import { KPI } from "./kpi";

/** Every calculator, group by group, in the order the tools page lists them. */
export const CALCS: Calc[] = [...SIZE, ...FREIGHT, ...DUTY, ...PORT, ...MONEY, ...STOCK, ...TRADE, ...DECIDE, ...KPI];

export const CALC_BY_SLUG = new Map(CALCS.map((c) => [c.slug, c]));

export const calcsIn = (g: GroupKey) => CALCS.filter((c) => c.group === g);

/** The calculators that go with a guide topic, for the topic's card. */
export const CALCS_FOR_TOPIC: Map<number, Calc[]> = (() => {
  const m = new Map<number, Calc[]>();
  for (const c of CALCS) for (const t of c.topics) m.set(t, [...(m.get(t) ?? []), c]);
  return m;
})();

export const calcHref = (slug: string) => `/logistics/tools/${slug}`;

export { GROUPS };
