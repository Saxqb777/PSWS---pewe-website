import type { Metadata } from "next";
import { HTML_LANG, RTL, dateIn } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { ZAKAT } from "@/lib/i18n/zakat";
import { market } from "@/lib/erp/rates";
import { ramadan } from "@/lib/namaz";
import { hijriShift } from "@/lib/erp/hijri-shift";
import { rupees } from "@/lib/rates";
import { NISAB_GRAMS } from "@/lib/zakat";
import { PageTools } from "@/components/site/page-tools";
import { ZakatCalculator } from "@/components/site/zakat-calculator";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/zakat-page.module.css";

export const metadata: Metadata = {
  title: "Zakat calculator",
  description: "Work out your Zakat on gold, silver, cash, savings, business, land, crops and animals, against today's nisab. Nothing you type leaves your phone.",
};

/** The Zakat calculator: today's gold and silver, the nisab, the Zakat date, then the sheet. */
export default async function ZakatPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = ZAKAT[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const [m, shift] = await Promise.all([market(), hijriShift()]);
  const gold24 = m?.gold24 ? Math.round(m.gold24) : null;
  // to the paisa, as the calculator shows it, so the nisab here and there agree
  const silver = m?.silverKg ? Math.round(m.silverKg / 10) / 100 : null;
  const rm = ramadan(new Date(), shift);
  const when = rm.day ? t.inRamadan(rm.day) : rm.startsOn ? t.dateLine(dateIn(lang, rm.startsOn.toISOString().slice(0, 10), { long: true })) : null;
  return (
    <>
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div {...say}>
          <p className={pewe.eyebrow}>{t.eyebrow}</p>
          <h1 className={p.title}>
            {t.title} <em>{t.titleEm}</em>
          </h1>
          <p className={s.lead}>{t.lead}</p>
          {(gold24 || silver) && (
            <dl className={s.today} aria-label={t.today}>
              {gold24 && (
                <div>
                  <dt>{t.gold24}</dt>
                  <dd>{rupees(gold24)}</dd>
                </div>
              )}
              {silver && (
                <div>
                  <dt>{t.silver1}</dt>
                  <dd>{rupees(silver, true)}</dd>
                </div>
              )}
              {silver && (
                <div className={s.nisab}>
                  <dt>{t.nisabSilver}</dt>
                  <dd>{rupees(NISAB_GRAMS.silver * silver)}</dd>
                </div>
              )}
              {gold24 && (
                <div>
                  <dt>{t.nisabGold}</dt>
                  <dd>{rupees(NISAB_GRAMS.gold * gold24)}</dd>
                </div>
              )}
            </dl>
          )}
          {when && (
            <p className={s.date}>
              <b>{t.date}.</b> {when}
            </p>
          )}
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <ZakatCalculator lang={lang} gold24={gold24} silver={silver} payHref={`/give?for=zakat${lang === "en" ? "" : `&lang=${lang}`}`} />
        </div>
      </section>
    </>
  );
}
