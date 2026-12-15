"use client";

import { useEffect, useRef, useState } from "react";
import { KINDS, OTHER_COUNTRIES, REQUEST_BANKS, TOP_COUNTRIES, isCountry } from "@/lib/erp/labels";
import { KNOWN_PLACES, STATES, placeListFits } from "@/lib/states";
import { COUNTRY_SAID, TEXT, type Lang, type RequestText } from "@/lib/request-text";
import { Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { CountryHint, CountryPhone } from "@/components/erp/country-phone";
import { PHONE_WORDS } from "@/lib/i18n/phone";
import { countryByCode } from "@/lib/countries";
import { placeParts } from "@/lib/place-country";
import { FileInput } from "@/components/erp/file-input";
import d from "@/components/site/door.module.css";
import rs from "./request-steps.module.css";
import { sendRequest } from "@/app/request/actions";

/**
 * The request for help: who, a number to ring, where, what for, a few
 * lines, who is to be paid, and the papers. Every word comes from the
 * page's language (lib/request-text). The same boxes the office fills when
 * a request comes on WhatsApp (components/erp/enquiry-form).
 */
const STEPS: Record<Lang, { of: (i: number, n: number) => string; names: [string, string, string]; next: string; back: string }> = {
  en: { of: (i, n) => `Step ${i} of ${n}`, names: ["Who, and how to reach you", "What happened", "Papers and bank details (optional)"], next: "Next", back: "Back" },
  hn: { of: (i, n) => `${n} mein se ${i}`, names: ["Kaun, aur aapse kaise baat karein", "Kya hua", "Kaagaz aur bank (zaroori nahin)"], next: "Aage", back: "Peeche" },
  hi: { of: (i, n) => `${n} में से ${i}`, names: ["कौन, और आपसे कैसे बात करें", "क्या हुआ", "काग़ज़ और बैंक (ज़रूरी नहीं)"], next: "आगे", back: "पीछे" },
  mr: { of: (i, n) => `${n} पैकी ${i}`, names: ["कोण, आणि तुमच्याशी कसे बोलावे", "काय झाले", "कागदपत्रे आणि बँक (आवश्यक नाही)"], next: "पुढे", back: "मागे" },
  ur: { of: (i, n) => `${n} میں سے ${i}`, names: ["کون، اور آپ سے کیسے بات کریں", "کیا ہوا", "کاغذات اور بینک (ضروری نہیں)"], next: "آگے", back: "پیچھے" },
  ar: { of: (i, n) => `الخطوة ${i} من ${n}`, names: ["من أنت، وكيف نتواصل معك", "ماذا حدث", "الأوراق والبنك (غير إلزامي)"], next: "التالي", back: "رجوع" },
};

export function RequestForm({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [who, setWho] = useState("me");
  const me = who === "me";
  const kinds = (Object.keys(KINDS) as (keyof typeof KINDS)[]).map((value) => ({ value, en: t.kinds[value] }));
  // three short steps, one form: every box is sent together at the end
  const [step, setStep] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const go = (i: number) => {
    setStep(i);
    wrap.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  // after a send, a problem in an earlier step opens that step, so it is never missed
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const look = () => {
      const bad = el.querySelector('[class*="__err"], [class*="hasError"]');
      const at = bad?.closest("[data-step]")?.getAttribute("data-step");
      if (at != null) setStep(Number(at));
    };
    const mo = new MutationObserver(look);
    mo.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return (
    <ErpForm action={sendRequest} className={d.form} checkText={t.eCheck} failText={t.eSendFail}>
      <input type="hidden" name="lang" value={lang} />
      <div ref={wrap}>
        <div className={rs.progress} aria-live="polite">
          <span>{STEPS[lang].of(step + 1, 3)}</span>
          <b>{STEPS[lang].names[step]}</b>
          <span className={rs.bar} aria-hidden="true">
            <span style={{ width: `${((step + 1) / 3) * 100}%` }} />
          </span>
        </div>
        <div className={rs.step} data-step="0" hidden={step !== 0}>
          <Chips
            name="who"
            legend={t.who}
            options={[
              { value: "me", en: t.me, hi: t.meHi },
              { value: "else", en: t.else, hi: t.elseHi },
            ]}
            value={who}
            onChange={setWho}
          />
          {!me && (
            <>
              <Field label={t.yourName} hint={`${t.whoWrites} · ${t.required}`} name="by_name">
                <input name="by_name" autoComplete="name" maxLength={80} />
              </Field>
              <Field label={t.yourMobile} hint={`${t.ringsYou} · ${t.required}`} name="by_phone">
                <input name="by_phone" type="tel" inputMode="numeric" autoComplete="tel" />
              </Field>
            </>
          )}
          <Field label={me ? t.yourName : t.theirName} hint={t.required} name="name" wide>
            <input name="name" autoComplete={me ? "name" : "off"} maxLength={80} />
          </Field>
          <Field label={me ? t.yourMobile : t.theirMobile} hint={me ? `${t.ringsThis} · ${t.required}` : t.optional} name="phone">
            <CountryPhone words={PHONE_WORDS[lang]} autoComplete={me ? "tel-national" : "off"} />
          </Field>
          <Field label={t.email} hint={t.emailHint} name="email">
            <input name="email" type="email" inputMode="email" autoComplete="email" maxLength={120} />
          </Field>
          <PlaceField t={t} me={me} lang={lang} />
          <button type="button" className={rs.next} onClick={() => go(1)}>
            {STEPS[lang].next} →
          </button>
        </div>
        <div className={rs.step} data-step="1" hidden={step !== 1}>
          <Chips name="kind" legend={t.kind} options={kinds} />
          <Field label={t.what} hint={t.whatHint} name="details" wide>
            <textarea name="details" rows={5} maxLength={2000} />
          </Field>
          <div className={rs.nav}>
            <button type="button" className={rs.back} onClick={() => go(0)}>
              ← {STEPS[lang].back}
            </button>
            <button type="button" className={rs.next} onClick={() => go(2)}>
              {STEPS[lang].next} →
            </button>
          </div>
        </div>
        <div className={rs.step} data-step="2" hidden={step !== 2}>
          <PayTo t={t} />
          <Papers t={t} />
          {/* a box no person sees; a machine that fills it is quietly ignored */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: "absolute", insetInlineStart: 0, width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", opacity: 0, pointerEvents: "none" }}
          />
          <p className={d.approval}>{t.approval}</p>
          <div className={rs.nav}>
            <button type="button" className={rs.back} onClick={() => go(1)}>
              ← {STEPS[lang].back}
            </button>
            <Submit busy={t.sending}>{t.send}</Submit>
          </div>
        </div>
      </div>
    </ErpForm>
  );
}

/**
 * Where they live, all of it optional: the country from a list, then its
 * state or emirate from a list where there is one (India, the Gulf, the UK,
 * the US) or typed, then the village or town: in Maharashtra from a list
 * with Pewe's wadis first and "Other" to type one, elsewhere typed. One
 * tap fills Pewe.
 */
export function PlaceField({ t = TEXT.en, me = false, lang = "en" }: { t?: RequestText; me?: boolean; lang?: Lang }) {
  const [country, setCountry] = useState("India");
  const [state, setState] = useState("");
  // the village list's pick: "" for nothing, a place, or "other" for the box
  const [pick, setPick] = useState("");
  // the town as typed, kept when the country changes, so the country can follow it
  const [typed, setTyped] = useState("");
  const place = useRef<HTMLInputElement>(null);
  const list = STATES[country];
  const india = country === "India";
  const fromList = placeListFits(country, state);
  return (
    <>
      <Field label={me ? t.whereMe : t.where} hint={t.required} name="country">
        <select
          name="country"
          value={country}
          onChange={(e) => {
            setCountry(e.target.value);
            setState("");
            setPick("");
          }}
        >
          {TOP_COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {COUNTRY_SAID[c]?.[lang] ?? c}
            </option>
          ))}
          <option disabled>──────</option>
          {OTHER_COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>
      <Field label={list ? t.state : t.stateFree} hint={india ? t.optional : t.required} name="state">
        {list ? (
          <select
            name="state"
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              if (!placeListFits(country, e.target.value)) setPick("");
            }}
          >
            <option value="">—</option>
            {list.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        ) : (
          <input name="state" value={state} onChange={(e) => setState(e.target.value)} autoComplete="off" maxLength={60} />
        )}
      </Field>
      <Field label={t.place} hint={fromList ? t.required : india ? t.placeIndia : t.required} name="place" wide>
        <span style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
          {fromList ? (
            <select name="place_pick" value={pick} onChange={(e) => setPick(e.target.value)} style={{ flex: "1 1 auto", minWidth: 0 }}>
              <option value="">—</option>
              {KNOWN_PLACES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
              <option value="other">{t.other}</option>
            </select>
          ) : (
            <input
              ref={place}
              name="place"
              autoComplete="off"
              maxLength={120}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              style={{ flex: "1 1 auto", minWidth: 0 }}
            />
          )}
          {india && (
            <button
              type="button"
              onClick={() => {
                setState("Maharashtra");
                setPick("Pewe");
              }}
              style={{ flex: "0 0 auto", padding: "0 14px", font: "inherit", fontSize: 15, fontWeight: 500, cursor: "pointer" }}
            >
              {t.pewe}
            </button>
          )}
        </span>
        {/* what the list gave goes as the place; "Other" opens the box instead */}
        {fromList && pick !== "other" && <input type="hidden" name="place" value={pick} />}
        {fromList && pick === "other" && (
          <input
            name="place"
            autoComplete="off"
            maxLength={120}
            style={{ marginTop: 8 }}
            autoFocus
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
        )}
        {/* "abudhabi" typed with India picked: offer the UAE in one tap */}
        {(!fromList || pick === "other") && (
          <CountryHint
            place={typed}
            current={country}
            names={(iso) => {
              const n = countryByCode(iso)?.name ?? null;
              return n && isCountry(n) ? n : null;
            }}
            onPick={(n) => {
              // the emirate or state too, and the town spelt properly, when the town is a known one
              const { proper, region } = placeParts(typed);
              setCountry(n);
              setState(region && STATES[n]?.includes(region) ? region : "");
              setPick("");
              if (proper) setTyped(proper);
            }}
            words={PHONE_WORDS[lang]}
          />
        )}
      </Field>
    </>
  );
}

/**
 * Who is to be paid: the hospital, college or school, never a person. Its
 * name, its bank (from a short list, or typed under Other bank), its account
 * and IFSC, as on the bill or the fee letter.
 */
export function PayTo({
  t = TEXT.en,
  initial,
}: {
  t?: RequestText;
  initial?: { pay_to?: string | null; pay_bank?: string | null; pay_account?: string | null; pay_ifsc?: string | null };
}) {
  const had = initial?.pay_bank ?? "";
  const [pick, setPick] = useState(had ? ((REQUEST_BANKS as readonly string[]).includes(had) ? had : "other") : "");
  return (
    <>
      <div style={{ gridColumn: "1 / -1" }}>
        <p style={{ margin: 0, fontWeight: 700 }}>{t.payHead}</p>
        <p style={{ margin: "4px 0 0", fontSize: 14, lineHeight: 1.45, opacity: 0.8 }}>{t.payNote}</p>
      </div>
      <Field label={t.payTo} hint={t.payToHint} name="pay_to" wide>
        <input name="pay_to" autoComplete="off" maxLength={120} defaultValue={initial?.pay_to ?? ""} />
      </Field>
      <Field label={t.bank} hint={t.bankHint} name="pay_bank_pick" wide>
        <select name="pay_bank_pick" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">{t.pickBank}</option>
          {REQUEST_BANKS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
          <option value="other">{t.otherBank}</option>
        </select>
      </Field>
      {pick === "other" && (
        <Field label={t.bankOther} hint={t.bankOtherHint} name="pay_bank" wide>
          <input name="pay_bank" autoComplete="off" maxLength={80} defaultValue={had && !(REQUEST_BANKS as readonly string[]).includes(had) ? had : ""} />
        </Field>
      )}
      <Field label={t.account} hint={t.accountHint} name="pay_account">
        <input name="pay_account" inputMode="numeric" autoComplete="off" maxLength={24} defaultValue={initial?.pay_account ?? ""} />
      </Field>
      <Field label={t.ifsc} hint={t.ifscHint} name="pay_ifsc">
        <input name="pay_ifsc" autoComplete="off" maxLength={11} defaultValue={initial?.pay_ifsc ?? ""} style={{ textTransform: "uppercase" }} />
      </Field>
    </>
  );
}

/** Up to three papers, a photo or a PDF each: the fee letter or hospital bill, Aadhaar, a prescription. */
export function Papers({ t = TEXT.en }: { t?: RequestText }) {
  const [shown, setShown] = useState(1);
  const words = { add: t.addFile, another: t.chooseAnother, remove: t.remove, readying: t.readying, bad: t.eFile, big: t.eBig };
  return (
    <>
      <FileInput name="photo1" label={t.paper} hint={t.paperHint} words={words} onPicked={(f) => f && setShown((n) => Math.max(n, 2))} />
      {shown >= 2 && <FileInput name="photo2" label={t.paper2} hint={t.paper2Hint} words={words} onPicked={(f) => f && setShown((n) => Math.max(n, 3))} />}
      {shown >= 3 && <FileInput name="photo3" label={t.paper3} hint={t.paper3Hint} words={words} />}
    </>
  );
}
