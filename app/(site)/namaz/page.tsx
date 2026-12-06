import type { Metadata } from "next";
import { jamaatTimes } from "@/lib/erp/jamaat";
import { minutesNowIST, minutesOf, namazTimes, nextOfFive, ramadan, todaysFive } from "@/lib/namaz";
import { todayInPewe } from "@/lib/holidays";
import { HTML_LANG, RTL, dateIn } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { DAILY, SHARE } from "@/lib/i18n/daily";
import { LIVE_URL } from "@/lib/site";
import { NamazToday } from "@/components/site/namaz";
import { PageTools } from "@/components/site/page-tools";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";

export const metadata: Metadata = {
  title: "Namaz times in Pewe",
  description: "Today's namaz times in Pewe: the next namaz, all five with sunrise, the jamaat times, Jumu'ah, and Sehri and Iftar in Ramadan.",
};
export const dynamic = "force-dynamic";

/** Namaz times: the next one big, then the day's five. */
export default async function NamazPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = DAILY[lang].namaz;
  const jamaat = await jamaatTimes().catch(() => undefined);
  const times = namazTimes();
  const minute = minutesNowIST();
  const next = nextOfFive(times, jamaat, minute);
  const d = minutesOf(next.at) - minute;
  const left = d > 0 ? (d >= 60 ? `${Math.floor(d / 60)} h ${d % 60} min` : `${d} min`) : null;
  const five = todaysFive(times, jamaat);
  const share = [`*Namaz in Pewe · ${dateIn("en", todayInPewe())}*`, ...five.map((x) => `${x.name}: ${x.at}`), "", `${LIVE_URL}/namaz`].join("\n");
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <>
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div {...say}>
          <p className={pewe.eyebrow}>{t.eyebrow}</p>
          <h1 className={p.title}>
            {t.title} <em>{t.titleEm}</em>
          </h1>
          <p className={dl.date}>
            {dateIn(lang, todayInPewe(), { long: true })} · {ramadan().hijri}
          </p>
          <div className={dl.answer}>
            <span className={dl.answerLabel}>{t.next}</span>
            <b>
              {next.name} {next.at}
            </b>
            {left && <span>{t.in(left)}</span>}
          </div>
          <a className={dl.share} href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer">
            {SHARE[lang]}
          </a>
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt} ${dl.part}`}>
        <div>
          <NamazToday jamaat={jamaat} />
          <p className={dl.note} {...say}>
            {t.note}
          </p>
        </div>
      </section>
    </>
  );
}
