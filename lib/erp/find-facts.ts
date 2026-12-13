import "server-only";
import { inTime } from "@/lib/in-time";
import { fuelPrices, market } from "./rates";
import { jamaatTimes } from "./jamaat";
import { cricket } from "./cricket";
import { peweWeather } from "./weather";
import { hijriShift } from "./hijri-shift";
import { JAMAAT_NAMES, minutesNowIST, minutesOf, namazTimes, nextOfFive, ramadan, todaysFive, type Jamaat } from "@/lib/namaz";
import { HOLIDAYS, nextHolidays, todayInPewe } from "@/lib/holidays";
import { nextFestival } from "@/lib/panchang";
import { BUS_TIMES, PEWE_DEPARTURES, nextBuses } from "@/components/pewe/content";
import { rupees } from "@/lib/rates";
import { dateIn } from "@/lib/lang";
import { CURRENCIES, SALAH, type Cur, type FactSource, type FindFacts, type Salah } from "@/lib/find-intents";

/**
 * Today's public facts for the search box: the rates, namaz, the bus, the
 * holidays, the weather and the air, today's cricket. Each outside or stored
 * source gets 2.5 seconds, as on the front page; one that is slower is
 * simply left out this time (the answer then points to its page, and never
 * guesses). Nothing from the notice board, the numbers or the office is read
 * here: this is all that may be shown to the short-answer model.
 */

const ALL: FactSource[] = ["market", "fuel", "jamaat", "weather", "cricket"];

// each part gets 2.5 seconds; one that is slower is left out this time
const soft = <T,>(p: Promise<T>, none: T) => inTime(p, 2500, none);
const skip = Promise.resolve(null);

/** "Guhagar → Pewe" in the timetable: its times, one per run ("9:00 am · 11:00 am · …"). */
function runsBack(from: "Guhagar" | "Chiplun"): string[] {
  const row = BUS_TIMES.find((r) => r.route.startsWith(from) && r.route.endsWith("Pewe"));
  if (!row) return [];
  return row.times
    .split("·")
    .map((part) => /(\d{1,2}:\d{2} (?:am|pm))/.exec(part)?.[1] ?? null)
    .filter((x): x is string => !!x);
}

export async function findFacts(need: readonly FactSource[] = ALL): Promise<FindFacts> {
  const want = (s: FactSource) => need.includes(s);
  const [m, fuel, read, weather, day, shift] = await Promise.all([
    want("market") ? soft(market(), null) : skip,
    want("fuel") ? soft(fuelPrices(), null) : skip,
    want("jamaat") ? soft<Jamaat | null>(jamaatTimes(), null) : skip,
    want("weather") ? soft(peweWeather(), null) : skip,
    want("cricket") ? soft(cricket(), null) : skip,
    hijriShift(),
  ]);
  // no jamaat time at all reads the same as the masjid's list not answering: then say only where to look, never "none"
  const jamaat = read && (JAMAAT_NAMES.some((n) => read[n]) || Object.values(read.azaan ?? {}).some(Boolean)) ? read : null;

  const date = todayInPewe();
  const minute = minutesNowIST();
  const t = namazTimes();
  const next = nextOfFive(t, jamaat ?? undefined, minute);
  const five = todaysFive(t, jamaat ?? undefined);
  const key = (SALAH.find((k) => k === next.name.toLowerCase()) ?? "fajr") as Salah;
  const nextRow = five.find((x) => x.name === next.name);
  const r = ramadan(new Date(), shift);
  const { bank, holiday } = nextHolidays(date);
  const fest = nextFestival(date);

  const inr: Partial<Record<Cur, number>> = {};
  if (m) for (const c of CURRENCIES) if (m.inr[c] > 0) inr[c] = m.inr[c];

  const cricketToday = day && day.date === date ? day.today.map((x) => ({ teams: x.teams, kind: x.kind, time: x.time_ist })) : null;
  const nextIndia = day?.next_india && day.next_india.date >= date ? { teams: day.next_india.teams, kind: day.next_india.kind, date: day.next_india.date, time: day.next_india.time_ist } : null;
  const fuelPick = (k: "petrol" | "diesel" | "lpg_domestic" | "cng") => (fuel?.prices[k] && fuel.prices[k]! > 0 ? fuel.prices[k]! : null);

  return {
    date,
    minute,
    hijri: r.hijri,
    ramadan: { day: r.day, daysToGo: r.daysToGo, startsOn: r.startsOn ? r.startsOn.toISOString().slice(0, 10) : null },
    namaz: {
      starts: { fajr: t.fajr, sunrise: t.sunrise, zuhr: t.zuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha },
      jamaat: jamaat ? { fajr: jamaat.fajr, zuhr: jamaat.zuhr, asr: jamaat.asr, maghrib: jamaat.maghrib, isha: jamaat.isha, jumuah: jamaat.jumuah } : null,
      azaan: jamaat?.azaan ?? null,
      next: { key, at: next.at, jamaat: !!nextRow?.jamaat, tomorrow: minutesOf(next.at) <= minute },
    },
    buses: nextBuses(minute),
    departures: PEWE_DEPARTURES.map((d) => ({ time: d.time, to: d.to })),
    back: (["Guhagar", "Chiplun"] as const).map((from) => ({ from, times: runsBack(from) })),
    bank: bank ? { date: bank.date, name: bank.name, saturday: !!bank.saturday } : null,
    holiday: holiday ? { date: holiday.date, name: holiday.name } : null,
    eids: HOLIDAYS.filter((h) => h.date >= date && /\b(?:Id|Eid)\b/.test(h.name) && !/Milad/i.test(h.name)).map((h) => ({ date: h.date, name: h.name, moon: !!h.moon })),
    festival: fest ? { date: fest.date, en: fest.en, mr: fest.mr } : null,
    metals: m ? { date: m.date, gold24: m.gold24, gold22: m.gold24 ? m.gold24 * 0.916 : null, silverKg: m.silverKg, dubaiGold24Aed: m.dubaiGold24Aed } : null,
    money: m && Object.keys(inr).length ? { date: m.date, inr } : null,
    fuel: fuel ? { date: fuel.as_of ?? fuel.checked_on, place: fuel.place, petrol: fuelPick("petrol"), diesel: fuelPick("diesel"), lpg: fuelPick("lpg_domestic"), cng: fuelPick("cng") } : null,
    weather: weather
      ? {
          temp: weather.now.temp,
          sky: weather.now.sky,
          today: weather.days[0] ? { sky: weather.days[0].sky, max: weather.days[0].max, min: weather.days[0].min, rain: weather.days[0].rain } : null,
          tomorrow: weather.days[1] ? { sky: weather.days[1].sky, max: weather.days[1].max, min: weather.days[1].min, rain: weather.days[1].rain } : null,
        }
      : null,
    air: weather?.now.air ? { aqi: weather.now.air.aqi, level: weather.now.air.level } : null,
    cricket: cricketToday || nextIndia ? { today: cricketToday, nextIndia } : null,
  };
}

const clock = (minute: number) => {
  const h = Math.floor(minute / 60) % 24;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(minute % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/**
 * The facts as a few plain lines for the short-answer model: the only
 * numbers it may give. Public figures only: rates, namaz, the bus timetable,
 * weather and air, holidays, cricket fixtures. No board, no names, no numbers
 * of people, no office details.
 */
export function factsBlock(f: FindFacts): string {
  // dates as people write them, so an answer never carries a long run of digits
  const on = (iso: string) => dateIn("en", iso, { year: true });
  const lines: string[] = [];
  lines.push(`Today: ${on(f.date)}, time now in Pewe ${clock(f.minute)} IST. Hijri date: ${f.hijri}.`);
  if (f.metals?.gold24) {
    lines.push(
      `Gold today (rate of ${on(f.metals.date)}, before GST and making): 24 carat ${rupees(f.metals.gold24)} a gram, 22 carat ${rupees(f.metals.gold22 ?? f.metals.gold24 * 0.916)} a gram` +
        (f.metals.silverKg ? `; silver ${rupees(f.metals.silverKg)} a kilo.` : "."),
    );
  }
  if (f.money) {
    const r = (Object.entries(f.money.inr) as [Cur, number][]).map(([c, v]) => `1 ${c} = ${rupees(v, true)}`).join(", ");
    lines.push(`Money today (mid-market rate of ${on(f.money.date)}; exchange houses pay a little less): ${r}.`);
  }
  if (f.fuel) {
    const p: string[] = [];
    if (f.fuel.petrol) p.push(`petrol ${rupees(f.fuel.petrol, true)} a litre`);
    if (f.fuel.diesel) p.push(`diesel ${rupees(f.fuel.diesel, true)} a litre`);
    if (f.fuel.lpg) p.push(`home gas cylinder (LPG, 14.2 kg) ${rupees(f.fuel.lpg, true)}`);
    if (f.fuel.cng) p.push(`CNG ${rupees(f.fuel.cng, true)} a kg`);
    if (p.length) lines.push(`Fuel in ${f.fuel.place} (as of ${on(f.fuel.date)}): ${p.join(", ")}.`);
  }
  const s = f.namaz.starts;
  lines.push(`Namaz START times in Pewe today: Fajr ${s.fajr}, sunrise ${s.sunrise}, Zuhr ${s.zuhr}, Asr ${s.asr}, Maghrib ${s.maghrib}, Isha ${s.isha}. Sehri ends at Fajr start; iftar is at Maghrib.`);
  const az = f.namaz.azaan;
  if (az) {
    const set = (["fajr", "zuhr", "asr", "maghrib", "isha", "jumuah"] as const).filter((k) => az[k]).map((k) => `${k === "jumuah" ? "Jumu'ah (Friday)" : k[0].toUpperCase() + k.slice(1)} ${az[k]}`);
    if (set.length) lines.push(`AZAAN times at the masjid: ${set.join(", ")}.`);
  }
  if (f.namaz.jamaat) {
    const j = f.namaz.jamaat;
    const set = (["fajr", "zuhr", "asr", "maghrib", "isha", "jumuah"] as const).filter((k) => j[k]).map((k) => `${k === "jumuah" ? "Jumu'ah (Friday)" : k[0].toUpperCase() + k.slice(1)} ${j[k]}`);
    lines.push(set.length ? `JAMAAT times at the masjid: ${set.join(", ")}. A namaz not listed has no separate jamaat time.` : "The masjid has given no separate jamaat times.");
  }
  const n = f.namaz.next;
  lines.push(`Next namaz: ${n.key[0].toUpperCase() + n.key.slice(1)}, ${n.jamaat ? "jamaat" : "starts"} ${n.at}${n.tomorrow ? " tomorrow" : ""}.`);
  if (f.ramadan.day) lines.push(`Ramadan: today is day ${f.ramadan.day}.`);
  else if (f.ramadan.daysToGo && f.ramadan.startsOn) lines.push(`Ramadan: about ${f.ramadan.daysToGo} days to go, expected around ${on(f.ramadan.startsOn)} (by the moon).`);
  lines.push(`Next ST bus out of Pewe: ${f.buses.map((b) => `to ${b.to} ${b.time}${b.tomorrow ? " tomorrow" : ""}`).join("; ")}. All buses out of Pewe each day: ${f.departures.map((d) => `${d.time} to ${d.to}`).join(", ")}.`);
  lines.push(`ST buses back to Pewe each day: ${f.back.map((b) => `from ${b.from} ${b.times.join(", ")}`).join("; ")}.`);
  const h: string[] = [];
  if (f.bank) h.push(`banks next shut ${on(f.bank.date)} (${f.bank.name})`);
  if (f.holiday) h.push(`next public holiday ${on(f.holiday.date)} (${f.holiday.name})`);
  if (f.eids[0]) h.push(`next Eid ${on(f.eids[0].date)} (${f.eids[0].name}${f.eids[0].moon ? ", by the moon" : ""})`);
  if (f.festival) h.push(`next festival ${on(f.festival.date)} (${f.festival.en})`);
  if (h.length) lines.push(`Holidays: ${h.join("; ")}.`);
  if (f.weather) {
    const w = f.weather;
    let line = `Weather in Pewe now: ${w.temp}°C, ${w.sky}.`;
    if (w.today) line += ` Today: high ${w.today.max}°C, low ${w.today.min}°C, rain chance ${w.today.rain}%.`;
    if (w.tomorrow) line += ` Tomorrow: ${w.tomorrow.sky}, high ${w.tomorrow.max}°C, low ${w.tomorrow.min}°C, rain chance ${w.tomorrow.rain}%.`;
    lines.push(line);
  }
  if (f.air) lines.push(`Air in Pewe today: AQI ${f.air.aqi} (${f.air.level.replace("_", " ")}, on India's scale).`);
  if (f.cricket) {
    const c = f.cricket;
    if (c.today) lines.push(c.today.length ? `Cricket today: ${c.today.map((x) => `${x.teams} (${x.kind})${x.time ? ` ${x.time} IST` : ""}`).join("; ")}.` : "Cricket today: no international match.");
    if (c.nextIndia) lines.push(`India's next match: ${c.nextIndia.teams} (${c.nextIndia.kind}) on ${on(c.nextIndia.date)}${c.nextIndia.time ? ` ${c.nextIndia.time} IST` : ""}.`);
  }
  return lines.join("\n");
}
