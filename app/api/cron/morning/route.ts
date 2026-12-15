import { livePosts } from "@/lib/erp/board";
import { sendPewe } from "@/lib/erp/push";
import { todayFacts } from "@/lib/erp/today";
import { HOME } from "@/lib/i18n/home";
import { HOME2 } from "@/lib/i18n/home2";
import { NAMAZ_WORDS } from "@/lib/i18n/namaz-words";
import { LANGS, dateIn, type Lang } from "@/lib/lang";

/**
 * The morning note, around 6 am in Pewe (vercel.json): today's weather, the
 * next namaz, gold, and what went up on the board since yesterday, to every
 * phone that asked for it, each in its own language. Vercel sends the
 * project's CRON_SECRET; anything else is turned away. With ?preview=1 (and
 * the secret) it only shows the note in each language, and sends nothing.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const TODAY: Record<Lang, { title: string; rain: (p: number) => string; board: (n: number) => string }> = {
  en: { title: "Pewe today", rain: (p) => `rain ${p}%`, board: (n) => `${n} new on the board` },
  hn: { title: "Pewe aaj", rain: (p) => `baarish ${p}%`, board: (n) => `Board par ${n} naye` },
  hi: { title: "पेवे आज", rain: (p) => `बारिश ${p}%`, board: (n) => `बोर्ड पर ${n} नए` },
  mr: { title: "पेवे आज", rain: (p) => `पाऊस ${p}%`, board: (n) => `फलकावर ${n} नवे` },
  ur: { title: "پیوے آج", rain: (p) => `بارش ${p}%`, board: (n) => `بورڈ پر ${n} نئے` },
  ar: { title: "بيوي اليوم", rain: (p) => `مطر ${p}%`, board: (n) => `جديد على اللوحة: ${n}` },
};

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Not found", { status: 404 });
  const f = await todayFacts();
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const newOnBoard = await livePosts()
    .then((all) => all.filter((p) => p.kind !== "directory" && (p.decided_at ?? "") >= since).length)
    .catch(() => 0);
  const day = f.weather?.days[0];
  const note = (lang: Lang) => {
    const t = TODAY[lang];
    const t2 = HOME2[lang];
    const lines = [
      day ? `${t2.sky[day.sky]} · ${day.max}° / ${day.min}°${day.rain >= 40 ? ` · ${t.rain(day.rain)}` : ""}` : null,
      `${HOME[lang].tiles.namaz}: ${f.namaz.name} ${f.namaz.at}`,
      // whose clock the namaz time is: many who get this note are in the Gulf
      NAMAZ_WORDS[lang].where,
      f.gold10 ? `${t2.gold}: ${f.gold10}` : null,
      newOnBoard ? t.board(newOnBoard) : null,
    ].filter(Boolean);
    return { title: `${t.title} · ${dateIn(lang, f.date, { year: false })}`, body: lines.join("\n"), url: "/", tag: `morning-${f.date}` };
  };
  if (new URL(req.url).searchParams.get("preview") === "1") return Response.json(Object.fromEntries(LANGS.map((l) => [l, note(l)])));
  const reached = await sendPewe("morning", note);
  return Response.json({ ok: true, reached });
}
