"use client";

import { Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { SOCIAL } from "@/lib/i18n/social";
import { PLATFORMS } from "@/lib/social";
import { WADIS } from "@/lib/wadis";
import type { Lang } from "@/lib/lang";
import { CountryPhone } from "@/components/erp/country-phone";
import { PHONE_WORDS } from "@/lib/i18n/phone";
import { sendPage } from "@/app/(site)/social/actions";
import d from "@/components/site/door.module.css";
import pewe from "@/components/pewe/pewe.module.css";
import k from "@/components/site/cricket.module.css";
import s from "@/components/site/social.module.css";

/** Add a page: where it is, its name and link, its wadi, whose it is, and who sends it (for the office). */
export function SocialForm({ lang }: { lang: Lang }) {
  const t = SOCIAL[lang];
  const marathi = lang === "mr" || lang === "hi";
  return (
    <div className={`${pewe.plate} ${d.plate} ${k.pick} ${s.form}`}>
      <ErpForm action={sendPage} className={d.form}>
        <input type="hidden" name="lang" value={lang} />
        <Chips name="platform" legend={t.platform} options={Object.entries(PLATFORMS).map(([value, p]) => ({ value, en: p.name }))} />
        <Field label={t.pageName} hint={t.pageNameHint} name="title">
          <input name="title" maxLength={80} />
        </Field>
        <Field label={t.link} hint={t.linkHint} name="url">
          <input name="url" type="url" inputMode="url" placeholder="https://" maxLength={300} />
        </Field>
        <Field label={t.wadi} name="wadi">
          <select name="wadi" defaultValue="" className={s.select}>
            <option value="">{t.wadiNone}</option>
            {WADIS.map((w) => (
              <option key={w.id} value={w.id}>
                {marathi ? w.mr : w.en}
              </option>
            ))}
          </select>
        </Field>
        <Chips
          name="whose"
          legend={t.whose}
          defaultValue="mine"
          options={[
            { value: "mine", en: t.mine },
            { value: "other", en: t.other },
          ]}
        />
        <Field label={t.yourName} name="name">
          <input name="name" autoComplete="name" maxLength={40} />
        </Field>
        <Field label={t.yourMobile} hint={t.mobileHint} name="phone">
          <CountryPhone words={PHONE_WORDS[lang]} />
        </Field>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", insetInlineStart: 0, width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", opacity: 0, pointerEvents: "none" }} />
        <Submit busy={t.sending}>{t.send}</Submit>
      </ErpForm>
    </div>
  );
}
