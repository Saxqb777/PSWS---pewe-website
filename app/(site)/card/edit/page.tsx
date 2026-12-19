import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Go } from "@/components/site/go";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { CARD } from "@/lib/i18n/card";
import { WADIS } from "@/lib/wadis";
import { showMobilePlain } from "@/lib/board";
import { CARD_EDIT_COOKIE, cardForEdit } from "@/lib/erp/cards";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/site/page-head";
import { SocialRows } from "@/components/site/social-rows";
import { CountryPhone } from "@/components/erp/country-phone";
import { PHONE_WORDS } from "@/lib/i18n/phone";
import { openMyCard, saveMyCard } from "./actions";
import pewe from "@/components/pewe/pewe.module.css";
import d from "@/components/site/door.module.css";
import k from "@/components/site/card-page.module.css";

export const metadata: Metadata = {
  title: "Change my Pewe card",
  description: "The owner of a Pewe card changes it with the card's mobile number and a 4-digit PIN.",
  // a door for card owners, not a page to find in a search
  robots: { index: false, follow: false },
};

const WHOLE = { gridColumn: "1 / -1" } as const;

/** "Change my card": the mobile number and the PIN first, then the card's own boxes, filled in. */
export default async function CardEditPage({ searchParams }: { searchParams: Promise<{ lang?: string; saved?: string; over?: string }> }) {
  const sp = await searchParams;
  const lang = await pageLang(sp.lang);
  const t = CARD[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const card = await cardForEdit((await cookies()).get(CARD_EDIT_COOKIE)?.value).catch(() => null);
  const opt = (s: string) => `${s} · ${t.f.optional}`;
  const head = <PageHead lang={lang} title={t.edit.title} em={t.edit.titleEm} kicker={`${t.title} ${t.titleEm}`} icon="card" tabs={false} />;

  if (!card)
    return (
      <>
        {head}
        <section className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div {...say}>
            {sp.over && (
              <p className={k.editNote} role="status">
                {t.edit.expired}
              </p>
            )}
            <p className={k.editLead}>{t.edit.lead}</p>
            <div className={`${pewe.plate} ${d.plate} ${k.plate} ${k.editDoor}`}>
              <ErpForm action={openMyCard} className={`${d.form} ${k.form} ${k.editOne}`} checkText={t.e.check}>
                <input type="hidden" name="lang" value={lang} />
                <Field label={t.edit.phone} hint={t.f.phoneHint} name="phone">
                  <CountryPhone name="phone" ccName="cc" words={PHONE_WORDS[lang]} autoComplete="tel-national" />
                </Field>
                <Field label={t.edit.pin} name="pin">
                  <input name="pin" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" placeholder="• • • •" dir="ltr" />
                </Field>
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: "absolute", insetInlineStart: 0, width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", opacity: 0, pointerEvents: "none" }}
                />
                <Submit busy={t.edit.opening}>{t.edit.open}</Submit>
                <p className={k.editQuiet}>{t.edit.noPin}</p>
              </ErpForm>
            </div>
          </div>
        </section>
      </>
    );

  return (
    <>
      {head}
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          {sp.saved && (
            <p className={k.editSaved} role="status">
              <span>{t.edit.saved}</span>
              {card.code && (
                <Go href={`/card/${card.code}`}>
                  {t.edit.openCard} <span className="fwd" aria-hidden="true">→</span>
                </Go>
              )}
            </p>
          )}
          <div className={`${pewe.plate} ${d.plate} ${k.plate}`}>
            {/* a fresh form after each save, so the boxes show the card as it now is */}
            <ErpForm key={sp.saved ?? "open"} action={saveMyCard} className={`${d.form} ${k.form}`} checkText={t.e.check}>
              <input type="hidden" name="lang" value={lang} />
              <Field label={t.f.name} name="name_shown">
                <input className={k.editLocked} value={card.name} readOnly disabled />
              </Field>
              <Field label={t.f.phone} name="phone_shown">
                <input className={k.editLocked} value={showMobilePlain(card.phone)} readOnly disabled dir="ltr" />
              </Field>
              <p className={k.editQuiet} style={WHOLE}>
                {t.edit.locked}
              </p>
              <Field label={opt(t.f.title)} hint={t.f.titleHint} name="title">
                <input name="title" autoComplete="organization-title" maxLength={60} defaultValue={card.title ?? ""} />
              </Field>
              <Field label={opt(t.f.business)} name="business">
                <input name="business" autoComplete="organization" maxLength={60} defaultValue={card.business ?? ""} />
              </Field>
              <SocialRows
                initial={card.socials}
                words={{ label: t.f.socials, hint: t.f.socialsHint, add: t.f.socialAdd, remove: t.f.socialRemove, ph: t.f.socialPh, optional: t.f.optional }}
              />
              <Field label={opt(t.f.whatsapp)} name="whatsapp">
                <CountryPhone name="whatsapp" ccName="wa_cc" words={PHONE_WORDS[lang]} autoComplete="off" defaultValue={card.whatsapp} />
              </Field>
              <Field label={opt(t.f.email)} name="email">
                <input name="email" type="email" autoComplete="email" maxLength={120} defaultValue={card.email ?? ""} />
              </Field>
              <Field label={opt(t.f.wadi)} name="wadi">
                <select name="wadi" defaultValue={card.wadi ?? ""}>
                  <option value="">{t.f.wadiPick}</option>
                  {WADIS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {lang === "mr" || lang === "hi" ? w.mr : w.en}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={opt(t.f.city)} hint={t.f.cityHint} name="city">
                <input name="city" autoComplete="address-level2" maxLength={40} defaultValue={card.city ?? ""} />
              </Field>
              <Field label={opt(t.f.titleMr)} hint={t.edit.mrHint} name="title_mr">
                <input name="title_mr" autoComplete="off" maxLength={60} lang="mr" defaultValue={card.title_mr ?? ""} />
              </Field>
              <Field label={opt(t.f.businessMr)} hint={t.edit.mrHint} name="business_mr">
                <input name="business_mr" autoComplete="off" maxLength={60} lang="mr" defaultValue={card.business_mr ?? ""} />
              </Field>
              <Field label={opt(t.edit.newPin)} hint={t.edit.newPinHint} name="new_pin" wide>
                <input name="new_pin" type="text" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" placeholder="• • • •" dir="ltr" />
              </Field>
              <Submit busy={t.edit.saving}>{t.edit.save}</Submit>
            </ErpForm>
          </div>
        </div>
      </section>
    </>
  );
}
