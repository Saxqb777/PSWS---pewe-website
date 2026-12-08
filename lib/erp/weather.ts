import "server-only";

/**
 * The weather in Pewe for the front page: now, today's high and low with
 * the chance of rain, and the next three days. From Open-Meteo (free, no
 * key), kept for half an hour so it is never asked more than that. Never
 * fails a page: no answer, no tile.
 */

export type Sky = "clear" | "partly" | "cloudy" | "mist" | "drizzle" | "rain" | "storm";

export interface PeweWeather {
  now: { temp: number; sky: Sky; humidity?: number; wind?: number };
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

export async function peweWeather(): Promise<PeweWeather | null> {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LNG}` +
      `&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=Asia%2FKolkata&forecast_days=4`;
    const r = await fetch(url, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(8000) });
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
