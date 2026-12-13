"use client";

import { useRef, useState } from "react";
import { DIAL_ALL, DIAL_TOP, cleanPhone, dialOf, flag, splitPhone } from "@/lib/dial-codes";
import { countryOfPlace, PLACE_HINTS } from "@/lib/place-country";
import c from "./country-phone.module.css";

/** The few words the boxes say, in the page's language. */
export interface PhoneWords {
  /** read out for the country list */
  cc: string;
  /** the heading over the usual countries */
  top: string;
  /** the heading over every other country */
  all: string;
  /** when the number cannot be right for the country picked */
  bad: string;
  /** beside a country worked out from a typed place, on a form that also has a country list */
  setCountry: string;
}

export const PHONE_WORDS_EN: PhoneWords = {
  cc: "Country",
  top: "Where most of us are",
  all: "Every country",
  bad: "This number does not look right for the country picked. (Number check kijiye.)",
  setCountry: "tap to choose it",
};

/**
 * A private mobile number from anywhere: the country picked from a list
 * (India first, then the Gulf, the UK and the USA), the rest typed any way.
 * Sends `cc` (the country, e.g. AE) and `phone`; the server makes them whole
 * with phoneDigits(). Never used for a number that is shown on the site.
 */
export function CountryPhone({
  name = "phone",
  ccName = "cc",
  defaultValue,
  words = PHONE_WORDS_EN,
  required = false,
  placeholder = "98123 45678",
  autoComplete = "tel-national",
  id,
  onValue,
}: {
  name?: string;
  ccName?: string;
  /** a saved number, "+971 501234567" or digits with the country code */
  defaultValue?: string | null;
  words?: PhoneWords;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  /** the number box's id, so a label outside can point at it */
  id?: string;
  /** for a page that reads the number as it is typed (no form): the country picked and the number as typed */
  onValue?: (v: { iso: string; number: string }) => void;
}) {
  const was = splitPhone(asPlus(defaultValue));
  const [iso, setIso] = useState(was?.iso ?? "IN");
  const numRef = useRef<HTMLInputElement>(null);
  const code = dialOf(iso)?.[2] ?? "91";
  const check = (cc: string) => {
    const el = numRef.current;
    if (!el) return;
    el.setCustomValidity(!el.value.trim() || cleanPhone(cc, el.value) ? "" : words.bad);
    onValue?.({ iso: cc, number: el.value });
  };
  return (
    <span className={c.phone}>
      <span className={c.cc}>
        <span className={c.face} aria-hidden="true">
          {flag(iso)} +{code}
          <i>▾</i>
        </span>
        <select
          className={c.pick}
          name={ccName}
          aria-label={words.cc}
          autoComplete="tel-country-code"
          value={iso}
          onChange={(e) => {
            setIso(e.target.value);
            check(e.target.value);
          }}
        >
          <optgroup label={words.top}>
            {DIAL_TOP.map(([i, n, d]) => (
              <option key={`t-${i}`} value={i}>
                {flag(i)} {n} +{d}
              </option>
            ))}
          </optgroup>
          <optgroup label={words.all}>
            {DIAL_ALL.map(([i, n, d]) => (
              <option key={`a-${i}`} value={i}>
                {flag(i)} {n} +{d}
              </option>
            ))}
          </optgroup>
        </select>
      </span>
      <input
        ref={numRef}
        id={id}
        name={name}
        type="tel"
        inputMode="tel"
        autoComplete={autoComplete}
        required={required}
        maxLength={30}
        defaultValue={was?.rest ?? ""}
        placeholder={placeholder}
        onInput={() => check(iso)}
        onBlur={() => check(iso)}
      />
    </span>
  );
}

/** 971501234567 → "+971 501234567", so a saved number fills the boxes again. */
function asPlus(saved: string | null | undefined): string | null {
  if (!saved) return null;
  if (saved.startsWith("+")) return saved;
  const d = saved.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) return `+91 ${d.slice(2)}`;
  for (const n of [1, 2, 3]) {
    const head = d.slice(0, n);
    if (DIAL_ALL.some((x) => x[2] === head) && d.length - n >= 6) return `+${head} ${d.slice(n)}`;
  }
  return null;
}

/**
 * A place typed any way, with the country it is in shown beside it as soon
 * as it is known: "abudhabi" → 🇦🇪 UAE. Suggests places, never insists.
 */
export function PlaceInput({
  name,
  defaultValue,
  placeholder,
  maxLength = 60,
  required = false,
  hints = PLACE_HINTS,
}: {
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
  maxLength?: number;
  required?: boolean;
  hints?: readonly string[];
}) {
  const [text, setText] = useState(defaultValue ?? "");
  const where = countryOfPlace(text);
  const listId = `${name}-places`;
  return (
    <span className={c.place}>
      <span className={c.where} aria-live="polite">
        {where ? `${where.flag} ${where.name}` : ""}
      </span>
      <input
        name={name}
        list={listId}
        autoComplete="address-level2"
        maxLength={maxLength}
        required={required}
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <datalist id={listId}>
        {hints.map((h) => (
          <option key={h} value={h} />
        ))}
      </datalist>
    </span>
  );
}

/**
 * On a form that has its own country list: when the place typed is plainly
 * somewhere else ("abudhabi" with India picked), offer that country in one tap.
 */
export function CountryHint({
  place,
  current,
  names,
  onPick,
  words = PHONE_WORDS_EN,
}: {
  place: string;
  /** the country picked now, as the form names it */
  current: string;
  /** how the form names a country, from its two-letter code; null when the form has no such country */
  names: (iso: string) => string | null;
  onPick: (name: string) => void;
  words?: PhoneWords;
}) {
  const where = countryOfPlace(place);
  const name = where ? names(where.iso) : null;
  if (!where || !name || name === current) return null;
  return (
    <button type="button" className={c.hint} onClick={() => onPick(name)}>
      {where.flag} {where.name} <small>· {words.setCountry}</small>
    </button>
  );
}
