"use client";

import { Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { PICK } from "@/lib/i18n/cricket-pick";
import type { Lang } from "@/lib/lang";
import { CountryPhone } from "@/components/erp/country-phone";
import { PHONE_WORDS } from "@/lib/i18n/phone";
import { sendPicks } from "@/app/(site)/cricket/actions";
import d from "@/components/site/door.module.css";
import pewe from "@/components/pewe/pewe.module.css";
import k from "@/components/site/cricket.module.css";

/** One form for every open match: tap a side for each (any you like), then a name and a mobile once. */
export function CricketPickForm({ lang, matches }: { lang: Lang; matches: { key: string; title: string; when: string; teams: [string, string] }[] }) {
  const t = PICK[lang];
  return (
    <div className={`${pewe.plate} ${d.plate} ${k.pick}`}>
      <ErpForm action={sendPicks} className={d.form}>
        <input type="hidden" name="lang" value={lang} />
        {matches.map((m) => (
          <Chips
            key={m.key}
            name={`pick:${m.key}`}
            legend={m.title}
            hint={m.when}
            options={m.teams.map((x) => ({ value: x, en: x }))}
          />
        ))}
        <Field label={t.name} hint={t.nameHint} name="name">
          <input name="name" autoComplete="name" maxLength={40} />
        </Field>
        <Field label={t.mobile} hint={t.mobileHint} name="phone">
          <CountryPhone words={PHONE_WORDS[lang]} />
        </Field>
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
  );
}
