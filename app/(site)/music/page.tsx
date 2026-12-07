import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { MUSIC } from "@/lib/i18n/media";
import { musicList } from "@/lib/erp/music";
import { PageTools } from "@/components/site/page-tools";
import { MusicPlayer } from "@/components/site/music-player";
import { RadioPlayer } from "@/components/site/radio-player";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import m from "@/components/site/media.module.css";

export const metadata: Metadata = {
  title: "Music",
  description: "Live Akashvani radio, Driver and Jhankar songs, old Hindi songs and new Bollywood, to play on the Pewe website.",
};
export const dynamic = "force-dynamic";

/** Music: pick the kind, pick the song, it plays here. */
export default async function MusicPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = MUSIC[lang];
  const songs = await musicList();
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <section className={`${pewe.section} ${p.head} ${dl.head}`}>
      <PageTools lang={lang} guide={t.guide} />
      <div {...say}>
        <p className={pewe.eyebrow}>{t.eyebrow}</p>
        <h1 className={p.title}>
          {t.title} <em>{t.titleEm}</em>
        </h1>
        <RadioPlayer lang={lang} t={t.radio} />
        <MusicPlayer songs={songs} t={t} />
        <p className={m.note}>{t.offline}</p>
      </div>
    </section>
  );
}
