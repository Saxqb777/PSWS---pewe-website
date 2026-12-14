import "server-only";
import { z } from "zod";
import { logChange } from "./db";
import type { User } from "./auth";
import { cleanNote, cleanSources, searchTheWeb, setSetting, setting, todayIST, whenOld } from "./web-check";
import {
  BUNKER_FUELS,
  BUNKER_PORTS,
  ROUTES,
  SHIPPING_RANGE,
  emptyBunker,
  emptyLanes,
  shippingDesk,
  type Bunker,
  type Lanes,
  type ShippingDesk,
} from "./shipping";

/**
 * The shipping desk fills itself: once a week a search of the web finds ships'
 * fuel at Singapore, Fujairah and Rotterdam, the World Container Index, sea
 * freight from Nhava Sheva to the Gulf ports, any rate rises announced, and
 * how long ships wait for a berth at Nhava Sheva and Mundra. It is kept apart
 * from what the office types (`shipping_auto`), and the page shows, number by
 * number, whichever of the two is newer: a number the office typed stays
 * until a check finds one for a later day. Nothing is guessed: a number not
 * found stays empty, and one outside the sane ranges is dropped.
 */

const KEY = "shipping_auto";
const TRIED = "shipping_auto_tried";

/** India's two big container ports, for the berthing delays */
export const INDIA_PORTS = ["nsa", "mundra"] as const;
export type IndiaPort = (typeof INDIA_PORTS)[number];
export interface IndiaDelay {
  /** days a container ship waits for a berth, about (the low end when a report gives a range) */
  days: number | null;
  /** the high end when a report gives a range ("5 to 6 days"), else null */
  max: number | null;
  /** the date the figure is for, YYYY-MM-DD */
  on: string | null;
  /** one short line from the report, in English */
  line: string;
}

export interface ShippingAuto {
  bunker: Bunker;
  bunker_on: string | null;
  wci: number | null;
  wci_on: string | null;
  lanes: Lanes;
  lanes_on: string | null;
  gri: string;
  india: Record<IndiaPort, IndiaDelay>;
  note: string;
  sources: { title: string; url: string }[];
  /** the day of the check, YYYY-MM-DD */
  checked_on: string;
}

const num = (x: unknown, [lo, hi]: readonly [number, number]) => (typeof x === "number" && Number.isFinite(x) && x >= lo && x <= hi ? x : null);
/** prices in whole dollars, as the office types them (a column of $780.5 is too wide for a phone) */
const dollars = (x: unknown, range: readonly [number, number]) => {
  const n = num(x, range);
  return n == null ? null : Math.round(n);
};
/** berth waits to one decimal: 1.88 days reads as 1.9 */
const waitDays = (x: unknown) => {
  const n = num(x, [0, 30]);
  return n == null ? null : Math.round(n * 10) / 10;
};
/** a port's figure, when there is one to show: a number of days, or at least the report's line */
const hasIndia = (d: IndiaDelay) => d.days != null || !!d.line;
const day = (x: unknown) => (typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : null);
const ageDays = (on: string | null, today: string) => (on ? (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${on}T00:00:00Z`)) / 86400000 : Infinity);
/** a figure older than this is not shown */
const KEEP_DAYS = 21;

/** The last check, or null when none has been done. Never throws. */
export async function shippingAuto(): Promise<ShippingAuto | null> {
  try {
    const raw = await setting(KEY);
    if (!raw) return null;
    const j = JSON.parse(raw) as Partial<ShippingAuto>;
    const bunker = emptyBunker();
    for (const p of BUNKER_PORTS) for (const f of BUNKER_FUELS) bunker[p][f] = dollars(j.bunker?.[p]?.[f], SHIPPING_RANGE[f]);
    const lanes = emptyLanes();
    for (const r of ROUTES) lanes[r] = { c20: dollars(j.lanes?.[r]?.c20, SHIPPING_RANGE.c20), c40: dollars(j.lanes?.[r]?.c40, SHIPPING_RANGE.c40) };
    const india = Object.fromEntries(
      INDIA_PORTS.map((p) => {
        const d = j.india?.[p];
        const days = waitDays(d?.days);
        const max = waitDays(d?.max);
        return [p, { days, max: days != null && max != null && max > days ? max : null, on: day(d?.on), line: typeof d?.line === "string" ? d.line.slice(0, 200) : "" }];
      }),
    ) as Record<IndiaPort, IndiaDelay>;
    const checked = day(j.checked_on);
    if (!checked) return null;
    return {
      bunker,
      bunker_on: day(j.bunker_on),
      wci: dollars(j.wci, SHIPPING_RANGE.wci),
      wci_on: day(j.wci_on),
      lanes,
      lanes_on: day(j.lanes_on),
      gri: typeof j.gri === "string" ? j.gri.slice(0, 400) : "",
      india,
      note: typeof j.note === "string" ? j.note.slice(0, 900) : "",
      sources: Array.isArray(j.sources) ? cleanSources(j.sources.filter((s) => s && typeof s.url === "string" && typeof s.title === "string")) : [],
      checked_on: checked,
    };
  } catch {
    return null;
  }
}

/** What the Gulf & Shipping page shows: the office's numbers and the check's, the newer of the two for each. */
export interface ShippingView {
  desk: ShippingDesk | null;
  /** some numbers came from the weekly check, as of this day */
  autoOn: string | null;
  india: Record<IndiaPort, IndiaDelay> | null;
}

export async function shippingView(): Promise<ShippingView> {
  const [office, auto] = await Promise.all([shippingDesk(), shippingAuto()]);
  const today = todayIST();
  if (!auto) return { desk: office, autoOn: null, india: null };
  const officeOn = office?.week || null;
  let usedAuto = false;
  let usedOffice = false;
  /** the office's number unless the check has one for a later day (and not too old to show) */
  const pick = (o: number | null | undefined, a: number | null, aOn: string | null): number | null => {
    const aFresh = a != null && ageDays(aOn ?? auto.checked_on, today) <= KEEP_DAYS;
    if (o != null && (!aFresh || (officeOn != null && officeOn >= (aOn ?? auto.checked_on)))) {
      usedOffice = true;
      return o;
    }
    if (aFresh) {
      usedAuto = true;
      return a;
    }
    if (o != null) usedOffice = true;
    return o ?? null;
  };
  const bunker = emptyBunker();
  for (const p of BUNKER_PORTS) for (const f of BUNKER_FUELS) bunker[p][f] = pick(office?.bunker[p][f], auto.bunker[p][f], auto.bunker_on);
  const lanes = emptyLanes();
  for (const r of ROUTES)
    lanes[r] = { c20: pick(office?.lanes[r].c20, auto.lanes[r].c20, auto.lanes_on), c40: pick(office?.lanes[r].c40, auto.lanes[r].c40, auto.lanes_on) };
  const wci = pick(office?.wci, auto.wci, auto.wci_on);
  const autoGri = auto.gri && ageDays(auto.checked_on, today) <= KEEP_DAYS ? auto.gri : "";
  const gri = office?.gri && (!autoGri || (officeOn != null && officeOn >= auto.checked_on)) ? office.gri : autoGri || office?.gri || "";
  if (gri && gri === autoGri) usedAuto = true;
  else if (gri) usedOffice = true;
  // the desk's "typed by the office for the week of" line: only when something shown is the office's
  const week = usedOffice && officeOn ? officeOn : "";
  const india = INDIA_PORTS.some((p) => hasIndia(auto.india[p]) && ageDays(auto.india[p].on ?? auto.checked_on, today) <= KEEP_DAYS) ? auto.india : null;
  return { desk: { bunker, wci, lanes, gri, week }, autoOn: usedAuto ? auto.checked_on : null, india };
}

const n = z.number().nullable();
const fuels = z.object({ vlsfo: n, hsfo: n, mgo: n });
const box = z.object({ c20: n, c40: n });
const port = z.object({
  days: n.describe("about how many days a container ship waits for a berth (anchorage waiting time); when a report gives a range such as 5 to 6 days, the low end (5); null if no recent figure"),
  days_max: n.describe("the high end when a report gives a range (6 for 5 to 6 days); null otherwise"),
  date: z.string().nullable().describe("the date the figure is for, YYYY-MM-DD"),
  line: z.string().describe("one short plain sentence on the berthing situation, in English; empty if nothing found"),
});
const Found = z.object({
  bunker: z
    .object({ sg: fuels, fuj: fuels, rtm: fuels })
    .describe("ships' fuel in US dollars a tonne: VLSFO (0.5% sulphur), HSFO (IFO380, 3.5%) and MGO, at Singapore (sg), Fujairah (fuj) and Rotterdam (rtm); null for any not found"),
  bunker_date: z.string().nullable().describe("the date the fuel prices are for, YYYY-MM-DD"),
  wci: n.describe("Drewry's World Container Index, the world composite, US dollars per 40 ft container"),
  wci_date: z.string().nullable().describe("the date of that index, YYYY-MM-DD"),
  lanes: z
    .object({ jea: box, dmm: box, jed: box, hmd: box, kwi: box, soh: box, bah: box })
    .describe(
      "sea freight from Nhava Sheva (JNPT, India) in US dollars a container, 20 ft (c20) and 40 ft (c40), to Jebel Ali (jea), Dammam (dmm), Jeddah (jed), Hamad/Doha (hmd), Shuwaikh/Kuwait (kwi), Sohar (soh) and Khalifa Bin Salman/Bahrain (bah); null for any not found",
    ),
  lanes_date: z.string().nullable().describe("the date the freight rates are for, YYYY-MM-DD"),
  gri: z.string().describe("rate rises or surcharges announced for India to Gulf container freight (GRI, war risk, peak season, emergency): one or two short sentences with the line, amount and start date; empty if none found"),
  india_ports: z.object({ nsa: port, mundra: port }).describe("berthing delays at Nhava Sheva (JNPT) and Mundra"),
  note: z.string().describe("one or two short sentences for the office: how old the figures are, and any sources that disagree"),
  sources: z.array(z.object({ title: z.string(), url: z.string() })).describe("the pages the numbers came from"),
});

const ASK = () => `Today is ${todayIST()}. For a shipping page read by Indian families and traders who send goods between India and the Gulf, find this week's published figures:
1. Ships' fuel (bunker) prices in US dollars a tonne at Singapore, Fujairah and Rotterdam: VLSFO, HSFO (IFO380) and MGO. Ship & Bunker's port prices or similar bunker price pages.
2. Drewry's World Container Index: the latest world composite, US dollars per 40 ft container, and its date (Drewry publishes it each Thursday).
3. Sea freight from Nhava Sheva (JNPT) to Jebel Ali, Dammam, Jeddah, Hamad, Shuwaikh, Sohar and Khalifa Bin Salman (Bahrain), US dollars per 20 ft and 40 ft container, from published rate pages or freight indexes. These are often not public: give only rates a page states for that route, never an estimate of your own.
4. Rate rises or surcharges announced for India to Gulf container freight (general rate increases, war risk, peak season or emergency surcharges): the line, the amount and the start date.
5. Berthing delays at Nhava Sheva (JNPT) and Mundra: about how many days container ships are waiting for a berth, from port, shipping line or trade news of the last two weeks.
Use only figures dated within the last 14 days, and give the date each is for. Use null for anything you could not find. Never guess or work a figure out. Put anything the office should know in "note". List the pages you used.`;

/** Check now. Saves what passes the ranges; returns what was saved, or why nothing was. */
export async function checkShippingWeb(u: User | null): Promise<{ ok: true; auto: ShippingAuto } | { ok: false; why: string }> {
  const r = await searchTheWeb(ASK(), Found, 10, { fetches: 5, effort: "medium" });
  if (!r.ok) return r;
  const f = r.found;
  const today = todayIST();
  const recent = (d: string | null) => {
    const ok = day(d);
    return ok && ageDays(ok, today) <= 14 && ageDays(ok, today) >= -1 ? ok : null;
  };
  /** a group of figures is kept only when its date is recent; with no date, it is taken as this week's (the ask allows only recent figures) */
  const keep = (d: string | null) => (day(d) ? recent(d) : today);
  const bunkerOn = keep(f.bunker_date);
  const wciOn = keep(f.wci_date);
  const lanesOn = keep(f.lanes_date);
  const bunker = emptyBunker();
  if (bunkerOn) for (const p of BUNKER_PORTS) for (const fu of BUNKER_FUELS) bunker[p][fu] = dollars(f.bunker[p][fu], SHIPPING_RANGE[fu]);
  const lanes = emptyLanes();
  if (lanesOn) for (const rt of ROUTES) lanes[rt] = { c20: dollars(f.lanes[rt].c20, SHIPPING_RANGE.c20), c40: dollars(f.lanes[rt].c40, SHIPPING_RANGE.c40) };
  const india = Object.fromEntries(
    INDIA_PORTS.map((p) => {
      const d = f.india_ports[p];
      const on = recent(d.date);
      const days = on ? waitDays(d.days) : null;
      const max = on ? waitDays(d.days_max) : null;
      return [p, { days, max: days != null && max != null && max > days ? max : null, on, line: on ? d.line.trim().slice(0, 200) : "" }];
    }),
  ) as Record<IndiaPort, IndiaDelay>;
  const auto: ShippingAuto = {
    bunker,
    bunker_on: bunkerOn,
    wci: wciOn ? dollars(f.wci, SHIPPING_RANGE.wci) : null,
    wci_on: wciOn,
    lanes,
    lanes_on: lanesOn,
    gri: f.gri.trim().slice(0, 400),
    india,
    note: cleanNote(f.note, 600),
    sources: cleanSources(f.sources),
    checked_on: today,
  };
  const found = [
    ...BUNKER_PORTS.flatMap((p) => BUNKER_FUELS.map((fu) => bunker[p][fu])),
    auto.wci,
    ...ROUTES.flatMap((rt) => [lanes[rt].c20, lanes[rt].c40]),
    ...INDIA_PORTS.map((p) => india[p].days),
  ].filter((x) => x != null).length;
  if (!found && !auto.gri) return { ok: false, why: "The check found no shipping figures this time. Try again later, or type them in." };
  await setSetting(KEY, JSON.stringify(auto), u?.id ?? null);
  if (u) await logChange(u.id, "changed", "rates", null, `Checked the shipping desk on the web (${found} figures, ${today})`);
  return { ok: true, auto };
}

/** Once a week, from the morning run; at most once every six hours if a check fails. Never throws. */
export async function ensureShippingFresh(): Promise<void> {
  const last = await shippingAuto().catch(() => null);
  await whenOld(TRIED, last?.checked_on, 7, () => checkShippingWeb(null));
}
