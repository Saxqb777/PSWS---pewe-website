"use client";

import { useRef, useState } from "react";
import { KINDS, OTHER_COUNTRIES, TOP_COUNTRIES } from "@/lib/erp/labels";
import { KNOWN_PLACES, STATES, placeListFits } from "@/lib/states";
import { TEXT, type Lang, type RequestText } from "@/lib/request-text";
import { Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { FileInput } from "@/components/erp/file-input";
import d from "@/components/site/door.module.css";
import { sendRequest } from "@/app/request/actions";

/**
 * The request for help: who, a number to ring, where, what for, a few
 * lines, who is to be paid, and the papers. Every word comes from the
 * page's language (lib/request-text). The same boxes the office fills when
 * a request comes on WhatsApp (components/erp/enquiry-form).
 */
export function RequestForm({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [who, setWho] = useState("me");
  const me = who === "me";
  const kinds = (Object.keys(KINDS) as (keyof typeof KINDS)[]).map((value) => ({ value, en: t.kinds[value] }));
  return (
    <ErpForm action={sendRequest} className={d.form} checkText={t.eCheck}>
      <input type="hidden" name="lang" value={lang} />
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
      <Field label={me ? t.yourName : t.theirName} name="name" wide>
        <input name="name" autoComplete={me ? "name" : "off"} maxLength={80} />
      </Field>
      <Field label={me ? t.yourMobile : t.theirMobile} hint={me ? t.ringsThis : t.optional} name="phone">
        <input name="phone" type="tel" inputMode="numeric" autoComplete={me ? "tel" : "off"} placeholder="98123 45678" />
      </Field>
      <PlaceField t={t} me={me} />
      {!me && (
        <>
          <Field label={t.yourName} hint={t.whoWrites} name="by_name">
            <input name="by_name" autoComplete="name" maxLength={80} />
          </Field>
          <Field label={t.yourMobile} hint={t.ringsYou} name="by_phone">
            <input name="by_phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="98123 45678" />
          </Field>
        </>
      )}
      <Chips name="kind" legend={t.kind} options={kinds} />
      <Field label={t.what} hint={t.whatHint} name="details" wide>
        <textarea name="details" rows={5} maxLength={2000} />
      </Field>
      <PayTo t={t} />
      <Papers t={t} />
      {/* a box no person sees; a machine that fills it is quietly ignored */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />
      <Submit busy={t.sending}>{t.send}</Submit>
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
export function PlaceField({ t = TEXT.en, me = false }: { t?: RequestText; me?: boolean }) {
  const [country, setCountry] = useState("India");
  const [state, setState] = useState("");
  // the village list's pick: "" for nothing, a place, or "other" for the box
  const [pick, setPick] = useState("");
  const place = useRef<HTMLInputElement>(null);
  const list = STATES[country];
  const india = country === "India";
  const fromList = placeListFits(country, state);
  return (
    <>
      <Field label={me ? t.whereMe : t.where} hint={t.optional} name="country">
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
              {c}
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
      <Field label={list ? t.state : t.stateFree} hint={t.optional} name="state">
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
      <Field label={t.place} hint={fromList ? t.optional : india ? t.placeIndia : t.optional} name="place" wide>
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
              placeholder={india ? "Kasba, Sangmeshwar, Ratnagiri" : ""}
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
          <input name="place" autoComplete="off" maxLength={120} placeholder="Kasba, Sangmeshwar, Ratnagiri" style={{ marginTop: 8 }} autoFocus />
        )}
      </Field>
    </>
  );
}

/** Who is to be paid: the money never goes to the person, so the letter's payee goes on the request. */
export function PayTo({
  t = TEXT.en,
  initial,
}: {
  t?: RequestText;
  initial?: { pay_to?: string | null; pay_account?: string | null; pay_ifsc?: string | null };
}) {
  return (
    <>
      <Field label={t.payTo} hint={t.payToHint} name="pay_to" wide>
        <input name="pay_to" autoComplete="off" maxLength={120} defaultValue={initial?.pay_to ?? ""} placeholder="Chhatrapati Shivaji Maharaj University" />
      </Field>
      <Field label={t.account} hint={t.accountHint} name="pay_account">
        <input name="pay_account" inputMode="numeric" autoComplete="off" maxLength={24} defaultValue={initial?.pay_account ?? ""} />
      </Field>
      <Field label={t.ifsc} hint={t.ifscHint} name="pay_ifsc">
        <input name="pay_ifsc" autoComplete="off" maxLength={11} defaultValue={initial?.pay_ifsc ?? ""} style={{ textTransform: "uppercase" }} />
      </Field>
    </>
  );
}

/** Up to three papers, a photo or a PDF each: the fee letter or hospital bill, the 7/12 extract, Aadhaar. */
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
