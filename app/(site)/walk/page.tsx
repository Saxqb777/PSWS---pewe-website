import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { WALK } from "@/lib/i18n/walk";
import { PageHead } from "@/components/site/page-head";
import { WalkTracker } from "@/components/site/walk-tracker";
import { WalkGroups } from "@/components/site/walk-groups";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import z from "@/components/site/zakat-page.module.css";

export const metadata: Metadata = {
  title: "Walk",
  description: "Count your steps and distance on a walk, set a daily goal and keep a streak. Kept on your phone.",
};

/** Walk: a step counter for a walk, a daily goal and the week. */
export default async function WalkPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = WALK[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <p className={z.lead}>{t.lead}</p>
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <WalkTracker lang={lang} />
        </div>
      </section>
      <section className={pewe.section} id="together">
        <div {...say}>
          <WalkGroups lang={lang} />
        </div>
      </section>
    </>
  );
}
