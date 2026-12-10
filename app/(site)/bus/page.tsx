import type { Metadata } from "next";
import { SeeAlso } from "@/components/site/see-also";
import { KONKAN } from "@/lib/i18n/konkan-bus";
import { TRAVEL } from "@/lib/i18n/travel";
import { livePosts } from "@/lib/erp/board";
import { minutesNowIST } from "@/lib/namaz";
import { showIndian } from "@/lib/board";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { DAILY, SHARE } from "@/lib/i18n/daily";
import { LIVE_URL } from "@/lib/site";
import { BUS_TIMES, nextBuses } from "@/components/pewe/content";
import { PageTools } from "@/components/site/page-tools";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";

export const metadata: Metadata = {
  title: "ST bus timings from Pewe",
  description: "The Lal Pari, the red ST bus, from Pewe to Guhagar, Chiplun and Pangari and back: the next bus and every bus in a day.",
};
export const dynamic = "force-dynamic";

/** Bus timings: the next bus to each town big, then every bus, then the depot to call. */
export default async function BusPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = DAILY[lang].bus;
  const next = nextBuses(minutesNowIST());
  const depot = (await livePosts().catch(() => [])).find((x) => x.kind === "directory" && x.field === "bus" && x.contact);
  const share = ["*ST bus from Pewe*", ...BUS_TIMES.map((b) => `${b.route}: ${b.times}`), "", `${LIVE_URL}/bus`].join("\n");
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
          <p className={dl.answerLabel} style={{ marginTop: 18 }}>
            {t.next}
          </p>
          <div className={dl.twins}>
            {next.map((b) => (
              <div key={b.to} className={dl.answer}>
                <span className={dl.answerLabel}>
                  {t.to ? `${t.to} ` : ""}
                  {b.to}
                </span>
                <b className="ltr">{b.time}</b>
                {b.tomorrow && <span>{t.tomorrow}</span>}
              </div>
            ))}
          </div>
          <a className={dl.share} href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer">
            {SHARE[lang]}
          </a>
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt} ${dl.part}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.all}</h2>
          <dl className={dl.rows}>
            {BUS_TIMES.map((b) => (
              <div key={b.route}>
                <dt className="ltr" lang="en">{b.route}</dt>
                <dd className="ltr" lang="en">{b.times}</dd>
              </div>
            ))}
          </dl>
          {depot?.contact && (
            <div className={dl.call}>
              <span>
                <b>{t.depot}</b>
                {showIndian(depot.contact)}
              </span>
              <a href={`tel:+${depot.contact}`}>{t.call}</a>
            </div>
          )}
          <p className={dl.note}>{t.note}</p>
          <SeeAlso
            lang={lang}
            items={[
              { href: lang === "en" ? "/travel#bus" : `/travel?lang=${lang}#bus`, label: KONKAN[lang].title, icon: "bus" },
              { href: lang === "en" ? "/travel#train" : `/travel?lang=${lang}#train`, label: TRAVEL[lang].train.title, icon: "train" },
            ]}
          />
        </div>
      </section>
    </>
  );
}
