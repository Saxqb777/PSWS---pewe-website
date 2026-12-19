import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { CARD } from "@/lib/i18n/card";
import { LIVE_URL } from "@/lib/site";
import { WADIS } from "@/lib/wadis";
import { qrWithSeal } from "@/lib/qr";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/site/page-head";
import { BizCard, type CardFace } from "@/components/site/biz-card";
import { SocialRows } from "@/components/site/social-rows";
import { CountryPhone } from "@/components/erp/country-phone";
import { PHONE_WORDS } from "@/lib/i18n/phone";
import { CHECK } from "@/lib/i18n/check";
import { CheckNote } from "@/components/site/check-note";
import { askCard } from "./actions";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import z from "@/components/site/zakat-page.module.css";
import d from "@/components/site/door.module.css";
import k from "@/components/site/card-page.module.css";

export const metadata: Metadata = {
  title: "Pewe card",
  description: "A PSWS business card for Pewe's people, in English and Marathi: share it, save it or print it. The committee checks and makes it.",
};

/** "PSWS business card": what it looks like, and the form to ask for one. */
export default async function CardPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = CARD[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const qr = { en: qrWithSeal(LIVE_URL, { pad: 0, id: "sample-qr-en" }), mr: qrWithSeal(LIVE_URL, { pad: 0, id: "sample-qr-mr" }) };
  const sample: CardFace = {
    name: "Your name",
    name_mr: "तुमचे नाव",
    title: "What you do",
    title_mr: "तुमचे काम",
    business: "Your company",
    business_mr: "तुमची कंपनी",
    socials: [{ kind: "instagram", handle: "yourname" }],
    phone: "910000000000",
    whatsapp: null,
    email: null,
    wadi: "kumbharwadi",
    city: "Mumbai",
  };
  const opt = (s: string) => `${s} · ${t.f.optional}`;
  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say} className={k.top}>
          <div>
            <p className={z.lead}>{t.lead}</p>
          </div>
          <div className={k.samples} aria-label={t.sample}>
            <BizCard card={sample} face="en" qr={qr.en} sample />
            <BizCard card={sample} face="mr" qr={qr.mr} sample />
          </div>
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt}`} id="ask">
        <div {...say}>
          <h2 className={k.ask}>{t.ask}</h2>
          <p className={k.bizNote}>
            {t.bizNote}{" "}
            <Go href="/board/send?kind=business">{t.bizGo} →</Go>
          </p>
          <div className={`${pewe.plate} ${d.plate} ${k.plate}`}>
          <ErpForm action={askCard} className={`${d.form} ${k.form}`} checkText={t.e.check} lockOnDone>
            <input type="hidden" name="lang" value={lang} />
            <Field label={t.f.name} hint={t.f.nameHint} name="name">
              <input name="name" autoComplete="name" maxLength={60} />
            </Field>
            <Field label={opt(t.f.title)} hint={t.f.titleHint} name="title">
              <input name="title" autoComplete="organization-title" maxLength={60} />
            </Field>
            <Field label={opt(t.f.business)} name="business">
              <input name="business" autoComplete="organization" maxLength={60} />
            </Field>
            <SocialRows
              words={{ label: t.f.socials, hint: t.f.socialsHint, add: t.f.socialAdd, remove: t.f.socialRemove, ph: t.f.socialPh, optional: t.f.optional }}
            />
            <Field label={t.f.phone} hint={t.f.phoneHint} name="phone">
              <CountryPhone name="phone" ccName="cc" words={PHONE_WORDS[lang]} autoComplete="tel-national" />
            </Field>
            <Field label={t.f.pin} hint={t.f.pinHint} name="pin">
              <input name="pin" type="text" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" placeholder="• • • •" dir="ltr" />
            </Field>
            <Field label={opt(t.f.whatsapp)} name="whatsapp">
              <CountryPhone name="whatsapp" ccName="wa_cc" words={PHONE_WORDS[lang]} autoComplete="off" />
            </Field>
            <Field label={opt(t.f.email)} name="email">
              <input name="email" type="email" autoComplete="email" maxLength={120} />
            </Field>
            <Field label={opt(t.f.wadi)} name="wadi">
              <select name="wadi" defaultValue="">
                <option value="">
                  {t.f.wadiPick}
                </option>
                {WADIS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {lang === "mr" || lang === "hi" ? w.mr : w.en}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={opt(t.f.city)} hint={t.f.cityHint} name="city">
              <input name="city" autoComplete="address-level2" maxLength={40} />
            </Field>
            <Field label={t.f.note} hint={t.f.noteHint} name="note" wide>
              <input name="note" autoComplete="off" maxLength={200} />
            </Field>
            <p className={k.mrNote} style={{ gridColumn: "1 / -1" }}>
              {t.f.marathiAuto}
            </p>
            <div style={{ gridColumn: "1 / -1" }}>
              <CheckNote lang={lang} text={CHECK[lang].card} className={k.mrCheck} />
            </div>
            <details className={k.mrSelf} style={{ gridColumn: "1 / -1" }}>
              <summary>{t.f.marathiSelf}</summary>
              <Field label={opt(t.f.nameMr)} name="name_mr">
                <input name="name_mr" autoComplete="off" maxLength={60} lang="mr" />
              </Field>
              <Field label={opt(t.f.titleMr)} name="title_mr">
                <input name="title_mr" autoComplete="off" maxLength={60} lang="mr" />
              </Field>
              <Field label={opt(t.f.businessMr)} name="business_mr">
                <input name="business_mr" autoComplete="off" maxLength={60} lang="mr" />
              </Field>
            </details>
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: "absolute", insetInlineStart: 0, width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", opacity: 0, pointerEvents: "none" }}
            />
            <Submit busy={t.sending}>{t.send}</Submit>
          </ErpForm>
          </div>
        </div>
      </section>
    </>
  );
}
