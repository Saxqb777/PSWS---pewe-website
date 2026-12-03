"use client";

import { useState } from "react";
import { BANKS, CURRENCIES, OTHER_COUNTRIES, TOP_COUNTRIES, isCountry, type Method } from "@/lib/erp/labels";
import { STATES } from "@/lib/states";
import { AmountInput, ChoiceWithOther, Field, type Choice } from "./form";
import styles from "./erp.module.css";

/**
 * The parts of a money form that the member's "I have sent it", the
 * Accountant's receipt and the Accountant's payment share, so all three ask
 * the same things in the same way.
 */

/** What to ask for, by how the money went: [label, hint]. */
export type RefLabels = Record<Method, [string, string]>;

/** How it came or went, then what goes with that: the number, the bank, or what "Other" was. */
export function HowBox({
  legend,
  hint,
  options,
  defaultMethod,
  refs,
  initial = {},
  onChange,
}: {
  legend: string;
  hint: string;
  options: Choice[];
  defaultMethod: Method;
  refs: RefLabels;
  initial?: { reference?: string | null; method_other?: string | null; bank_name?: string | null };
  onChange?: (m: Method) => void;
}) {
  const [method, setMethod] = useState<Method>(defaultMethod);
  const [label, refHint] = refs[method];
  return (
    <>
      <ChoiceWithOther
        name="method"
        legend={legend}
        hint={hint}
        options={options}
        defaultValue={defaultMethod}
        onChange={(v) => {
          setMethod(v as Method);
          onChange?.(v as Method);
        }}
        otherLabel="How? Say it in a few words"
        otherDefault={initial.method_other}
      />
      <div className={styles.grid}>
        {method === "bank" && <BankField initial={initial.bank_name} />}
        <Field label={label} hint={refHint} name="reference">
          <input
            name="reference"
            autoComplete="off"
            inputMode={method === "upi" ? "numeric" : "text"}
            defaultValue={initial.reference ?? ""}
          />
        </Field>
      </div>
    </>
  );
}

const OTHER_BANK = "__other";

/** The bank, picked from Indian banks so nobody types it a new way each time; "Other bank" for the rest. */
function BankField({ initial }: { initial?: string | null }) {
  const start = initial?.trim() ?? "";
  const known = !start || BANKS.includes(start);
  const [pick, setPick] = useState(known ? start : OTHER_BANK);
  const [other, setOther] = useState(known ? "" : start);
  return (
    <>
      <Field label="Bank name" hint="Kis bank se" name="bank_name">
        <select value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">Pick the bank</option>
          {BANKS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
          <option value={OTHER_BANK}>Other bank</option>
        </select>
      </Field>
      {pick === OTHER_BANK && (
        <Field label="Which bank?" hint="Its full name" name="bank_name_other">
          <input autoComplete="off" maxLength={80} value={other} onChange={(e) => setOther(e.target.value)} />
        </Field>
      )}
      <input type="hidden" name="bank_name" value={pick === OTHER_BANK ? other : pick} />
    </>
  );
}

/**
 * The amount, in rupees: PSWS takes money only from Indian accounts. An entry
 * saved before that, in another currency, keeps its currency when it is
 * changed, with the rupees that arrived in the bank, which is what the books count.
 */
export function AmountBox({
  label,
  hint,
  defaultPaise,
  initialCurrency,
  initialSent,
  rupeesToo,
  onChange,
}: {
  label: string;
  hint: string;
  defaultPaise?: number | null;
  initialCurrency?: string | null;
  initialSent?: number | null;
  /** the Accountant also types the rupees that arrived; a member leaves that to the Accountant */
  rupeesToo: boolean;
  onChange?: (paise: number | null) => void;
}) {
  const old = !!initialCurrency && initialCurrency !== "INR";
  const [currency, setCurrency] = useState(old ? initialCurrency : "INR");
  const abroad = currency !== "INR";
  return (
    <div className={styles.moneyBox}>
      {abroad ? (
        <div className={styles.grid}>
          <Field label="Currency" hint="Kis currency mein" name="currency">
            <select name="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {Object.entries(CURRENCIES).map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`${label}, in ${currency}`} hint={hint} name="sent_amount">
            <input
              name="sent_amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              defaultValue={initialSent ? String(initialSent) : ""}
            />
          </Field>
          {rupeesToo && (
            <AmountInput
              name="amount"
              label="Rupees that arrived"
              hint="In the bank, after the exchange"
              defaultPaise={defaultPaise}
              onChange={onChange}
            />
          )}
        </div>
      ) : (
        <>
          <input type="hidden" name="currency" value="INR" />
          <AmountInput name="amount" label={label} hint={hint} defaultPaise={defaultPaise} onChange={onChange} />
        </>
      )}
      {!rupeesToo && abroad && (
        <p className={styles.note}>The Accountant types the rupees that arrived in the bank. Your receipt is in rupees.</p>
      )}
      {old && (
        <button type="button" className={styles.textBtn} onClick={() => setCurrency(abroad ? "INR" : initialCurrency)}>
          {abroad ? "It was rupees" : `It was in ${initialCurrency}`}
        </button>
      )}
    </div>
  );
}

/**
 * Where the giver lives. The money itself always comes from an Indian account
 * or UPI; someone abroad gives it to a member in India, who pays it in. Picked
 * from a list: where PSWS people are first, then every country A to Z. Abroad,
 * a second list follows for the emirate, state or province (the UAE, Saudi,
 * the Gulf, the UK, the US), or a box to type it.
 */
export function CountryField({
  initial,
  initialState,
  label = "Where do you live?",
  hint = "Kis desh mein rehte hain",
}: {
  initial?: string | null;
  initialState?: string | null;
  label?: string;
  hint?: string;
}) {
  const [country, setCountry] = useState(initial ?? "India");
  const [state, setState] = useState(initialState ?? "");
  const list = STATES[country];
  return (
    <>
      <Field label={label} hint={hint} name="country">
        <select
          name="country"
          value={country}
          onChange={(e) => {
            setCountry(e.target.value);
            setState("");
          }}
        >
          {/* a country saved before the list, kept so a change does not lose it */}
          {!isCountry(country) && <option value={country}>{country}</option>}
          <optgroup label="Where PSWS people are">
            {TOP_COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </optgroup>
          <optgroup label="All countries">
            {OTHER_COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </optgroup>
        </select>
      </Field>
      {country !== "India" && (
        <Field label={list ? (country === "United Arab Emirates" ? "Which emirate" : "Which state") : "State or region"} hint="Optional" name="state">
          {list ? (
            <select name="state" value={state} onChange={(e) => setState(e.target.value)}>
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
      )}
    </>
  );
}

const MOST_BOXES = 40;

/**
 * Money a member gathered from several people: their collection, not their
 * own gift. Say how many, and a box opens for each one's name.
 */
export function GiversBox({
  title,
  explain,
  onToggle,
}: {
  title: string;
  explain: string;
  onToggle?: (on: boolean) => void;
}) {
  const [on, setOn] = useState(false);
  return (
    <>
      <label className={styles.check}>
        <input
          type="checkbox"
          name="collected"
          checked={on}
          onChange={(e) => {
            setOn(e.target.checked);
            onToggle?.(e.target.checked);
          }}
        />
        <span>
          <strong>{title}</strong>
          <span className={styles.hint} style={{ display: "block" }}>
            {explain}
          </span>
        </span>
      </label>
      {on && <GiversFields />}
    </>
  );
}

/** How many people the money came from, and a box for each one's name. */
export function GiversFields() {
  const [count, setCount] = useState("");
  const n = Math.min(Math.max(Number.parseInt(count, 10) || 0, 0), MOST_BOXES);
  return (
    <div className={styles.givers}>
      <Field label="From how many people?" hint="Kitne logon se" name="people">
        <input
          name="people"
          inputMode="numeric"
          autoComplete="off"
          placeholder="5"
          value={count}
          onChange={(e) => setCount(e.target.value.replace(/\D/g, "").slice(0, 4))}
        />
      </Field>
      {n > 0 && (
        <fieldset className={styles.giverNames}>
          <legend className={styles.label}>
            Their names
            <span className={styles.hint}>Optional · they show on the receipt</span>
          </legend>
          <div className={styles.giverGrid}>
            {Array.from({ length: n }, (_, i) => (
              <label key={i} className={styles.giverBox}>
                <span aria-hidden="true">{i + 1}</span>
                <input name="giver" autoComplete="off" aria-label={`Name ${i + 1}`} placeholder={`Name ${i + 1}`} />
              </label>
            ))}
          </div>
          {Number(count) > MOST_BOXES && (
            <p className={styles.note}>Type the first {MOST_BOXES} names here; the rest can go in the note.</p>
          )}
          <label className={styles.check} style={{ marginTop: 10 }}>
            <input type="checkbox" name="givers_hidden" />
            <span>
              <strong>Keep their names hidden</strong>
              <span className={styles.hint} style={{ display: "block" }}>
                They stay on the receipt, but not on the appeal for every member to see.
              </span>
            </span>
          </label>
        </fieldset>
      )}
    </div>
  );
}
