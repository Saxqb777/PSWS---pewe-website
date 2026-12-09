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
    const j = (await r.json()) as { hourly?: { time?: string[]; pm2_5?: (number | null)[]; pm10?: (number | null)[] } };
    const h = j.hourly;
    if (!h?.time?.length) return undefined;
    // the 24 hours up to now, in Pewe's time
    const nowHour = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 13);
    const end = h.time.findIndex((t) => t.slice(0, 13) === nowHour);
    if (end < 0) return undefined;
    const avg = (xs: (number | null)[] | undefined) => {
      const vals = (xs ?? []).slice(Math.max(0, end - 23), end + 1).filter((v): v is number => typeof v === "number");
      return vals.length >= 16 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    };
    const pm25 = avg(h.pm2_5);
    const pm10 = avg(h.pm10);
    if (pm25 === null && pm10 === null) return undefined;
    const aqi = Math.round(Math.max(pm25 === null ? 0 : subIndex(pm25, PM25), pm10 === null ? 0 : subIndex(pm10, PM10)));
    return { aqi, level: airLevel(aqi) };
  } catch {
    return undefined;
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
