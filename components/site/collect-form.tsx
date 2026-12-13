"use client";

import { useState } from "react";
import { ErpForm, Field, Submit, AmountInput } from "@/components/erp/form";
import { FileInput } from "@/components/erp/file-input";
import { UpiButtons } from "@/components/erp/upi-buttons";
import { COLLECT, type CollectLang, type CollectText } from "@/lib/i18n/collect";
import { CountryPhone, PlaceInput } from "@/components/erp/country-phone";
import { PHONE_WORDS } from "@/lib/i18n/phone";
import type { FormState } from "@/lib/erp/form-state";
import s from "./collect.module.css";
import d from "./door.module.css";

type Action = (state: FormState, data: FormData) => Promise<FormState>;

const today = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

/** How it was paid, the screenshot, the reference and the day: the same for paying now and paying a commitment later. */
function PaymentFields({ t }: { t: CollectText }) {
  const [method, setMethod] = useState<"upi" | "bank" | "cash">("upi");
  return (
    <>
      <Field label={t.f.method} name="method">
        <select name="method" value={method} onChange={(e) => setMethod(e.target.value as typeof method)}>
          <option value="upi">{t.f.methods.upi}</option>
          <option value="bank">{t.f.methods.bank}</option>
          <option value="cash">{t.f.methods.cash}</option>
        </select>
      </Field>
      <Field label={t.f.paidOn} name="paid_on">
        <input name="paid_on" type="date" defaultValue={today()} max={today()} />
      </Field>
      {method !== "cash" && (
        <>
          <FileInput name="shot" label={t.f.shot} hint={t.f.shotHint} words={t.e.file} />
          <Field label={`${t.f.reference} · ${t.f.optional}`} name="reference" wide>
            <input name="reference" autoComplete="off" maxLength={40} style={{ textTransform: "uppercase" }} />
          </Field>
        </>
      )}
    </>
  );
}

/** "I have paid" or "I will pay later", on the shared link. */
export function CollectForm({ action, lang, each }: { action: Action; lang: CollectLang; each: number | null }) {
  const t = COLLECT[lang];
  const [mode, setMode] = useState<"paid" | "later">("paid");
  return (
    <ErpForm action={action} className={`${d.form} ${s.form}`} checkText={t.e.check} failText={t.e.fail}>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="mode" value={mode} />
      <fieldset className={s.switch}>
        <legend>{t.choose}</legend>
        <button type="button" aria-pressed={mode === "paid"} onClick={() => setMode("paid")}>
          {t.paid}
        </button>
        <button type="button" aria-pressed={mode === "later"} onClick={() => setMode("later")}>
          {t.later}
        </button>
      </fieldset>
      <Field label={t.f.name} name="name">
        <input name="name" autoComplete="name" maxLength={60} />
      </Field>
      <Field label={t.f.phone} hint={t.f.phoneHint} name="phone">
        <CountryPhone words={PHONE_WORDS[lang]} />
      </Field>
      <Field label={`${t.f.place} · ${t.f.optional}`} name="place">
        <PlaceInput name="place" maxLength={40} />
      </Field>
      <AmountInput name="amount" label={t.f.amount} hint={t.f.amountHint} defaultPaise={each} />
      {mode === "paid" ? (
        <PaymentFields t={t} />
      ) : (
        <Field label={`${t.f.payBy} · ${t.f.optional}`} name="pay_by">
          <input name="pay_by" type="date" min={today()} />
        </Field>
      )}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", insetInlineStart: 0, width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", opacity: 0, pointerEvents: "none" }}
      />
      <Submit busy={t.sending}>{mode === "paid" ? t.sendPaid : t.sendLater}</Submit>
    </ErpForm>
  );
}

/** A commitment kept: the giver adds the payment from their own link. */
export function PayNowForm({ action, lang, amount }: { action: Action; lang: CollectLang; amount: number }) {
  const t = COLLECT[lang];
  return (
    <ErpForm action={action} className={`${d.form} ${s.form}`} checkText={t.e.check} failText={t.e.fail}>
      <input type="hidden" name="lang" value={lang} />
      <AmountInput name="amount" label={t.f.amount} hint={t.f.amountHint} defaultPaise={amount} />
      <PaymentFields t={t} />
      <Submit busy={t.sending}>{t.sendNow}</Submit>
    </ErpForm>
  );
}

/** One tap to a UPI app, in the page's language. */
export function CollectUpi({ lang, upi, links, btnClass, quietClass }: { lang: CollectLang; upi: string | null; links: { gpay: string; phonepe: string; any: string } | null; btnClass: string; quietClass: string }) {
  const t = COLLECT[lang];
  return <UpiButtons upi={upi} links={links} btnClass={btnClass} quietClass={quietClass} words={{ open: t.upiOpen, pay: t.upiPay, hint: t.upiHint }} />;
}

/** A line of the bank details, one tap to copy. */
export function CopyRow({ label, value, copy, copied }: { label: string; value: string; copy: string; copied: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className={s.row}>
      <dt>{label}</dt>
      <dd>
        <b>{value}</b>
        <button
          type="button"
          onClick={() =>
            navigator.clipboard?.writeText(value).then(
              () => {
                setDone(true);
                setTimeout(() => setDone(false), 1800);
              },
              () => setDone(false),
            )
          }
        >
          {done ? copied : copy}
        </button>
      </dd>
    </div>
  );
}

/** The giver's own link: copy it, or send it to their own WhatsApp to find it again. */
export function MyLink({ url, lang, title }: { url: string; lang: CollectLang; title: string }) {
  const t = COLLECT[lang];
  const [done, setDone] = useState(false);
  return (
    <div className={s.mine}>
      <p>{t.yourLink}</p>
      <p className={s.url}>{url}</p>
      <div className={s.btns}>
        <a className={s.btn} href={`https://wa.me/?text=${encodeURIComponent(t.waText(title, url))}`} target="_blank" rel="noopener noreferrer">
          {t.toWa}
        </a>
        <button type="button" className={s.btnQuiet} onClick={() => navigator.clipboard?.writeText(url).then(() => setDone(true))}>
          {done ? t.copied : t.copyLink}
        </button>
      </div>
    </div>
  );
}
