import type { Metadata } from "next";
import { SunLine } from "@/components/site/sun-line";
import { jamaatTimes } from "@/lib/erp/jamaat";
import { hijriShift } from "@/lib/erp/hijri-shift";
import { minutesNowIST, minutesOf, namazTimes, nextOfFive, ramadan, todaysFive } from "@/lib/namaz";
import { todayInPewe } from "@/lib/holidays";
import { HTML_LANG, RTL, dateIn, durationIn } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { DAILY, SHARE } from "@/lib/i18n/daily";
import { NAMAZ_WORDS } from "@/lib/i18n/namaz-words";
import { LIVE_URL } from "@/lib/site";
import { NamazToday } from "@/components/site/namaz";
import { NextNamaz } from "@/components/site/next-namaz";
import { PageHead } from "@/components/site/page-head";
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
  const [jamaat, shift] = await Promise.all([jamaatTimes().catch(() => undefined), hijriShift()]);
  const times = namazTimes();
  const minute = minutesNowIST();
  const next = nextOfFive(times, jamaat, minute);
  const d = minutesOf(next.at) - minute;
  const left = d > 0 ? durationIn(lang, d) : null;
  const five = todaysFive(times, jamaat);
  // the times, then once in small (italic) whose clock they are: many it is sent to are in the Gulf
  const share = [
    `*Namaz in Pewe · ${dateIn("en", todayInPewe())}*`,
    ...five.map((x) => (x.azaan && x.starts !== x.at ? `${x.name}: azaan ${x.starts} · namaz ${x.at}` : `${x.name}: ${x.at}`)),
    ...(jamaat && (jamaat.jumuah || jamaat.azaan?.jumuah || jamaat.khutba)
      ? [
          `Jumu'ah (Friday): ${[
            jamaat.azaan?.jumuah ? `azaan ${jamaat.azaan.jumuah}` : null,
            jamaat.khutba ? `khutba ${jamaat.khutba}` : null,
            jamaat.jumuah ? `namaz ${jamaat.jumuah}` : null,
          ]
            .filter(Boolean)
            .join(" · ")}`,
        ]
      : []),
    `_${NAMAZ_WORDS.en.where}_`,
    "",
    `${LIVE_URL}/namaz`,
  ].join("\n");
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say} className={dl.namazHead}>
          <NextNamaz
            lang={lang}
            jamaat={jamaat}
            hijriShift={shift}
            first={{ date: dateIn(lang, todayInPewe(), { long: true }), hijri: ramadan(new Date(), shift).hijri, name: next.name, at: next.at, left }}
          />
          <a className={dl.share} href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer">
            {SHARE[lang]}
          </a>
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt} ${dl.part}`}>
        <div>
          <SunLine lang={lang} />
          <NamazToday lang={lang} jamaat={jamaat} hijriShift={shift} facts={`${pewe.facts} ${dl.namazGrid}`} />
          <p className={dl.note} {...say}>
            {t.note}
          </p>
        </div>
      </section>
    </>
  );
}
