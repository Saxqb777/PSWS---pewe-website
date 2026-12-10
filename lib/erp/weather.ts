import "server-only";

/**
 * The weather in Pewe for the front page: now, today's high and low with
 * the chance of rain, the next three days, and the air quality. From
 * Open-Meteo (free, no key), kept for half an hour (the air for an hour) so
 * it is never asked more than that. Never fails a page: no answer, no tile;
 * no air quality, the weather still shows.
 */

export type Sky = "clear" | "partly" | "cloudy" | "mist" | "drizzle" | "rain" | "storm";

/** India's own air quality scale (CPCB), as Indian apps and news give it. */
export type AirLevel = "good" | "satisfactory" | "moderate" | "poor" | "very_poor" | "severe";

export interface PeweWeather {
  now: { temp: number; sky: Sky; humidity?: number; wind?: number; air?: { aqi: number; level: AirLevel } };
  days: { date: string; sky: Sky; max: number; min: number; rain: number }[];
}

const LAT = 17.559;
const LNG = 73.2427;

export function sky(code: number): Sky {
  if (code === 0) return "clear";
  if (code <= 2) return "partly";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "mist";
  if (code >= 51 && code <= 57) return "drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if (code >= 95) return "storm";
  return "cloudy";
}

/** One pollutant's sub-index on India's scale, from its 24-hour average (µg/m³). */
function subIndex(v: number, steps: [number, number][]): number {
  // [concentration upper bound, index upper bound], with the first step starting at zero
  let lo = 0;
  let iLo = 0;
  for (const [hi, iHi] of steps) {
    if (v <= hi) return iLo + ((iHi - iLo) * (v - lo)) / (hi - lo);
    lo = hi;
    iLo = iHi;
  }
  return 500;
}
const PM25: [number, number][] = [[30, 50], [60, 100], [90, 200], [120, 300], [250, 400], [380, 500]];
const PM10: [number, number][] = [[50, 50], [100, 100], [250, 200], [350, 300], [430, 400], [510, 500]];

export function airLevel(aqi: number): AirLevel {
  return aqi <= 50 ? "good" : aqi <= 100 ? "satisfactory" : aqi <= 200 ? "moderate" : aqi <= 300 ? "poor" : aqi <= 400 ? "very_poor" : "severe";
}

type Hourly = { time?: string[]; pm2_5?: (number | null)[]; pm10?: (number | null)[] };

/** India's AQI for the 24 hours ending at hour `end` of an hourly series: the worse of PM2.5 and PM10. */
function aqiEndingAt(h: Hourly, end: number): { aqi: number; pm25: number | null; pm10: number | null } | null {
  const avg = (xs: (number | null)[] | undefined) => {
    const vals = (xs ?? []).slice(Math.max(0, end - 23), end + 1).filter((v): v is number => typeof v === "number");
    return vals.length >= 16 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };
  const pm25 = avg(h.pm2_5);
  const pm10 = avg(h.pm10);
  if (pm25 === null && pm10 === null) return null;
  const aqi = Math.round(Math.max(pm25 === null ? 0 : subIndex(pm25, PM25), pm10 === null ? 0 : subIndex(pm10, PM10)));
  return { aqi, pm25: pm25 === null ? null : Math.round(pm25), pm10: pm10 === null ? null : Math.round(pm10) };
}

/** The index of the hour that holds "now" in a series given in a place's own time. */
function hourIndex(times: string[], utcOffsetSeconds: number): number {
  const nowHour = new Date(Date.now() + utcOffsetSeconds * 1000).toISOString().slice(0, 13);
  return times.findIndex((t) => t.slice(0, 13) === nowHour);
}

const IST = 330 * 60;

/**
 * The air in Pewe on India's AQI scale: the worse of PM2.5 and PM10, each
 * averaged over the last 24 hours, as the national index reads them. A model
 * estimate for the place, not a station's reading.
 */
async function peweAir(): Promise<{ aqi: number; level: AirLevel } | undefined> {
  try {
    const url =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LNG}` +
      `&hourly=pm2_5,pm10&past_days=1&forecast_days=1&timezone=Asia%2FKolkata`;
    const r = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) return undefined;
    const h = ((await r.json()) as { hourly?: Hourly }).hourly;
    if (!h?.time?.length) return undefined;
    const end = hourIndex(h.time, IST);
    if (end < 0) return undefined;
    const a = aqiEndingAt(h, end);
    return a ? { aqi: a.aqi, level: airLevel(a.aqi) } : undefined;
  } catch {
    return undefined;
  }
}

export interface PeweAirDetail {
  aqi: number;
  level: AirLevel;
  /** the 24-hour averages behind it, µg/m³ */
  pm25: number | null;
  pm10: number | null;
  /** the index hour by hour for the last 24 hours (each one the 24 hours up to it), oldest first */
  hours: { hour: string; aqi: number; level: AirLevel }[];
  /** what the model expects for tomorrow, over the whole day */
  tomorrow?: { aqi: number; level: AirLevel };
}

/** The air in Pewe in full, for the air page: now, the last day hour by hour, and tomorrow. */
export async function peweAirDetail(): Promise<PeweAirDetail | null> {
  try {
    const url =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LNG}` +
      `&hourly=pm2_5,pm10&past_days=2&forecast_days=2&timezone=Asia%2FKolkata`;
    const r = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const h = ((await r.json()) as { hourly?: Hourly }).hourly;
    if (!h?.time?.length) return null;
    const end = hourIndex(h.time, IST);
    if (end < 0) return null;
    const now = aqiEndingAt(h, end);
    if (!now) return null;
    const hours: PeweAirDetail["hours"] = [];
    for (let i = end - 23; i <= end; i++) {
      const a = i >= 0 ? aqiEndingAt(h, i) : null;
      if (a) hours.push({ hour: h.time[i], aqi: a.aqi, level: airLevel(a.aqi) });
    }
    // tomorrow: the 24 hours of the next date in Pewe's time
    const today = h.time[end].slice(0, 10);
    const lastOfTomorrow = h.time.findLastIndex((t) => t.slice(0, 10) > today && t.slice(11, 13) === "23");
    const t = lastOfTomorrow > 0 ? aqiEndingAt(h, lastOfTomorrow) : null;
    return { aqi: now.aqi, level: airLevel(now.aqi), pm25: now.pm25, pm10: now.pm10, hours, tomorrow: t ? { aqi: t.aqi, level: airLevel(t.aqi) } : undefined };
  } catch {
    return null;
  }
}

export async function peweWeather(): Promise<PeweWeather | null> {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LNG}` +
      `&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=Asia%2FKolkata&forecast_days=4`;
    const [r, air] = await Promise.all([fetch(url, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(8000) }), peweAir()]);
    if (!r.ok) return null;
    const j = (await r.json()) as {
      current?: { temperature_2m?: number; weather_code?: number; relative_humidity_2m?: number; wind_speed_10m?: number };
      daily?: { time?: string[]; weather_code?: number[]; temperature_2m_max?: number[]; temperature_2m_min?: number[]; precipitation_probability_max?: (number | null)[] };
    };
    const c = j.current;
    const d = j.daily;
    if (typeof c?.temperature_2m !== "number" || !d?.time?.length) return null;
    return {
      now: {
        temp: Math.round(c.temperature_2m),
        sky: sky(c.weather_code ?? 0),
        humidity: typeof c.relative_humidity_2m === "number" ? Math.round(c.relative_humidity_2m) : undefined,
        wind: typeof c.wind_speed_10m === "number" ? Math.round(c.wind_speed_10m) : undefined,
        air,
      },
      days: d.time.map((date, i) => ({
        date,
        sky: sky(d.weather_code?.[i] ?? 0),
        max: Math.round(d.temperature_2m_max?.[i] ?? 0),
        min: Math.round(d.temperature_2m_min?.[i] ?? 0),
        rain: Math.round(d.precipitation_probability_max?.[i] ?? 0),
      })),
    };
  } catch {
    return null;
  }
}

export interface PeweForecast {
  now: { temp: number; feels: number; sky: Sky; day: boolean; humidity: number; wind: number };
  /** the next 24 hours, from this hour */
  hours: { hour: string; temp: number; sky: Sky; rain: number; day: boolean }[];
  /** today and the next six days */
  days: { date: string; sky: Sky; max: number; min: number; rain: number; sunrise: string; sunset: string; uv: number }[];
}

/** Pewe's weather in full, for the weather page: now, the next 24 hours, and the week. */
export async function peweForecast(): Promise<PeweForecast | null> {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LNG}` +
      `&current=temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m` +
      `&hourly=temperature_2m,precipitation_probability,weather_code,is_day` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max` +
      `&timezone=Asia%2FKolkata&forecast_days=7`;
    const r = await fetch(url, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const j = (await r.json()) as {
      current?: { temperature_2m?: number; apparent_temperature?: number; weather_code?: number; is_day?: number; relative_humidity_2m?: number; wind_speed_10m?: number };
      hourly?: { time?: string[]; temperature_2m?: number[]; precipitation_probability?: (number | null)[]; weather_code?: number[]; is_day?: number[] };
      daily?: { time?: string[]; weather_code?: number[]; temperature_2m_max?: number[]; temperature_2m_min?: number[]; precipitation_probability_max?: (number | null)[]; sunrise?: string[]; sunset?: string[]; uv_index_max?: (number | null)[] };
    };
    const c = j.current;
    const h = j.hourly;
    const d = j.daily;
    if (typeof c?.temperature_2m !== "number" || !h?.time?.length || !d?.time?.length) return null;
    const start = Math.max(0, hourIndex(h.time, IST));
    return {
      now: {
        temp: Math.round(c.temperature_2m),
        feels: Math.round(c.apparent_temperature ?? c.temperature_2m),
        sky: sky(c.weather_code ?? 0),
        day: c.is_day !== 0,
        humidity: Math.round(c.relative_humidity_2m ?? 0),
        wind: Math.round(c.wind_speed_10m ?? 0),
      },
      hours: h.time.slice(start, start + 24).map((hour, k) => {
        const i = start + k;
        return { hour, temp: Math.round(h.temperature_2m?.[i] ?? 0), sky: sky(h.weather_code?.[i] ?? 0), rain: Math.round(h.precipitation_probability?.[i] ?? 0), day: h.is_day?.[i] !== 0 };
      }),
      days: d.time.map((date, i) => ({
        date,
        sky: sky(d.weather_code?.[i] ?? 0),
        max: Math.round(d.temperature_2m_max?.[i] ?? 0),
        min: Math.round(d.temperature_2m_min?.[i] ?? 0),
        rain: Math.round(d.precipitation_probability_max?.[i] ?? 0),
        sunrise: (d.sunrise?.[i] ?? "").slice(11, 16),
        sunset: (d.sunset?.[i] ?? "").slice(11, 16),
        uv: Math.round(d.uv_index_max?.[i] ?? 0),
      })),
    };
  } catch {
    return null;
  }
}

export interface CityWeather {
  id: string;
  temp: number;
  sky: Sky;
  day: boolean;
  max: number;
  min: number;
  rain: number;
}

/**
 * The weather where Pewe's people are (the world clock's cities): now, today's
 * high and low, and the chance of rain. One request for all the cities
 * together, kept half an hour. No air number abroad: India's scale is Pewe's,
 * and the desert dust makes the model's Gulf numbers read as alarms.
 */
export async function worldWeather(cities: { id: string; lat: number; lng: number }[]): Promise<CityWeather[]> {
  if (!cities.length) return [];
  const lat = cities.map((c) => c.lat).join(",");
  const lng = cities.map((c) => c.lng).join(",");
  try {
    const wUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      `&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=auto&forecast_days=1`;
    const wr = await fetch(wUrl, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(8000) });
    if (!wr.ok) return [];
    type W = {
      current?: { temperature_2m?: number; weather_code?: number; is_day?: number };
      daily?: { temperature_2m_max?: number[]; temperature_2m_min?: number[]; precipitation_probability_max?: (number | null)[] };
    };
    const wj = (await wr.json()) as W | W[];
    const ws = Array.isArray(wj) ? wj : [wj];
    const out: CityWeather[] = [];
    cities.forEach((c, i) => {
      const w = ws[i];
      if (typeof w?.current?.temperature_2m !== "number") return;
      out.push({
        id: c.id,
        temp: Math.round(w.current.temperature_2m),
        sky: sky(w.current.weather_code ?? 0),
        day: w.current.is_day !== 0,
        max: Math.round(w.daily?.temperature_2m_max?.[0] ?? w.current.temperature_2m),
        min: Math.round(w.daily?.temperature_2m_min?.[0] ?? w.current.temperature_2m),
        rain: Math.round(w.daily?.precipitation_probability_max?.[0] ?? 0),
      });
    });
    return out;
  } catch {
    return [];
  }
}
