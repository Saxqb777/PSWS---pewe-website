import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { LIVE_URL } from "@/lib/site";
import { GROUP_WORDS } from "@/lib/khatam-groups";
import { groupByCode } from "@/lib/erp/khatam-group";
import { PageHead } from "@/components/site/page-head";
import { Khatam } from "@/components/site/khatam";
import { GroupShare } from "@/components/site/khatam-groups";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await groupByCode((await params).code).catch(() => null);
  return {
    title: g ? `${g.name} · Quran khatam` : "Quran khatam",
    description: "A Quran khatam on Pewe: take one juz and read it.",
    // a group is for whoever its link is sent to, not for search engines
    robots: { index: false, follow: false },
  };
}

/** A khatam group's own page, opened by its link: its 30 juz, and its link to send on. */
export default async function GroupKhatam({ params, searchParams }: Props) {
  const [{ code }, sp] = await Promise.all([params, searchParams]);
  const lang = await pageLang(sp.lang);
  const w = GROUP_WORDS[lang];
  const g = await groupByCode(code).catch(() => null);
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const back = `/quran${lang === "en" ? "" : `?lang=${lang}`}#khatam`;
  if (!g) {
    return (
      <>
        <PageHead lang={lang} title={w.title} tabs={false} />
        <section className={pewe.section}>
          <div {...say}>
            <p className={pewe.text}>{w.notFound}</p>
            <p>
              <Go href={back}>{w.back}</Go>
            </p>
          </div>
        </section>
      </>
    );
  }
  return (
    <>
      <PageHead lang={lang} title={g.name} lede={w.groupOf} tabs={false} side={<GroupShare lang={lang} name={g.name} url={`${LIVE_URL}/quran/g/${g.code}`} />} action />
      <section className={`${pewe.section} ${p.head}`}>
        <div {...say}>
          <Khatam lang={lang} full group={{ code: g.code, name: g.name }} />
          <p style={{ marginTop: 18 }}>
            <Go href={back}>
              {w.back} <span aria-hidden="true">{RTL[lang] ? "←" : "→"}</span>
            </Go>
          </p>
        </div>
      </section>
    </>
  );
}
