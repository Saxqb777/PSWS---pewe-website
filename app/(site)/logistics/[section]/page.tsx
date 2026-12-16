import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS, SECTIONS } from "@/lib/i18n/logistics";
import { isSection, sectionTopics } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { Disclaimer, SectionChips, SectionPager, TopicsLayout, sayOf } from "@/components/site/logistics";
import { GriCard } from "@/components/site/logistics-simple";
import { calcHref } from "@/lib/logistics/calc";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";

type Props = { params: Promise<{ section: string }>; searchParams: Promise<{ lang?: string }> };

export function generateStaticParams() {
  return SECTIONS.map((section) => ({ section }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { section } = await params;
  const t = LOGISTICS[await pageLang((await searchParams).lang)];
  if (!isSection(section)) return {};
  return { title: `${t.sections[section].name} · ${t.meta.title}`, description: `${t.sections[section].line} ${t.meta.description}`.slice(0, 300) };
}

/** One of the guide's twelve sections: its topics in the guide's words, the list beside them, then the sections before and after. */
export default async function SectionPage({ params, searchParams }: Props) {
  const { section } = await params;
  if (!isSection(section)) notFound();
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const topics = sectionTopics(section);
  return (
    <>
      <PageHead lang={lang} title={t.sections[section].name} lede={t.sections[section].line} guide={t.guide} kicker={t.nav.label} icon="learn" />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...sayOf(lang)}>
          <p className={s.note}>
            {t.w.topics(topics.length)} · {t.w.inEnglish}
          </p>
          <div style={{ marginTop: 16 }}>
            <TopicsLayout topics={topics} lang={lang} before={section === "costs" ? <GriCard lang={lang} href={calcHref("gri")} /> : undefined} />
          </div>
          <SectionPager lang={lang} current={section} />
          <SectionChips lang={lang} current={section} />
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
