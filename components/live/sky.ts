import { cssOf, skyAt, type RGB } from "@/lib/sky-day";

/**
 * The window's sky at a minute of Pewe's day: the colours (the same hour by
 * hour sky as the namaz board), where the sun is between sunrise and sunset,
 * and the moon's phase and place at night.
 */

const mix = (a: RGB, b: RGB, f: number): RGB => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * f)) as RGB;
const darker = (c: RGB, f: number): RGB => c.map((v) => Math.round(v * (1 - f))) as RGB;

/** The moon's age as a fraction of its month: 0 new, 0.5 full (a known new moon, then 29.53 days a month). */
export function moonPhase(ms: number): number {
  const NEW = Date.UTC(2000, 0, 6, 18, 14);
  const MONTH = 29.530588853 * 86400000;
  return (((ms - NEW) / MONTH) % 1 + 1) % 1;
}

export interface SkyNow {
  top: string;
  horizon: string;
  water: string;
  night: boolean;
  /** 0..1 across the window, and 0 (the horizon) .. 1 (high) */
  sun: { x: number; y: number } | null;
  moon: { x: number; y: number; phase: number } | null;
  /** how bright the hills are: 0 at night, 1 at noon */
  light: number;
}

export function skyNow(minute: number, sunrise: number, sunset: number, ms: number): SkyNow {
  const here = skyAt(minute);
  const top = darker(mix(here, skyAt(minute + 90), 0.3), 0.22);
  const horizon = mix(here, [255, 236, 200], minute > sunrise - 30 && minute < sunset + 30 ? 0.28 : 0.06);
  const water = darker(mix(here, [30, 60, 70], 0.45), 0.18);
  const day = minute >= sunrise && minute <= sunset;
  const span = sunset - sunrise;
  const sun = day ? { x: 0.08 + 0.84 * ((minute - sunrise) / span), y: Math.sin(Math.PI * ((minute - sunrise) / span)) } : null;
  // the moon crosses the night sky from sunset to sunrise; the phase is the real one
  const nightLen = 1440 - span;
  const intoNight = (minute - sunset + 1440) % 1440;
  const phase = moonPhase(ms);
  const lit = phase > 0.04 && phase < 0.96;
  const moon = !day && lit ? { x: 0.1 + 0.8 * (intoNight / nightLen), y: 0.25 + 0.65 * Math.sin(Math.PI * (intoNight / nightLen)), phase } : null;
  const light = day ? 0.35 + 0.65 * Math.sin(Math.PI * ((minute - sunrise) / span)) : 0;
  return { top: cssOf(top), horizon: cssOf(horizon), water: cssOf(water), night: !day, sun, moon, light };
}
