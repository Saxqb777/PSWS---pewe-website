"use client";

import { useState } from "react";
import {
  FAMILY_PURPOSES,
  HEADS,
  METHODS,
  PLACES,
  PURPOSES,
  inr,
  rupeesInWords,
  showDate,
  toPaise,
  type Head,
  type Method,
  type Purpose,
} from "@/lib/erp/labels";
import type { FormState } from "@/lib/erp/form-state";
import { AmountInput, ChoiceWithOther, ErpForm, Field, Submit, type Choice } from "./form";
import { AmountBox, CountryField, GiversBox, HowBox, type RefLabels } from "./money-detail";
import styles from "./erp.module.css";
import { DateInput } from "./date-input";
import { MoreFold, ReviewLine, Steps } from "./steps";

type Action = (state: FormState, data: FormData) => Promise<FormState>;

const choices = <K extends string>(o: Record<K, { en: string; hi: string }>, keys?: K[]): Choice[] =>
  (keys ?? (Object.keys(o) as K[])).map((k) => ({ value: k, en: o[k].en, hi: o[k].hi }));

const REFS: RefLabels = {
  cash: ["Number", "Not needed for cash"],
  upi: ["UTR / UPI transaction ID", "The 12 digits from GPay or PhonePe"],
  bank: ["UTR / reference number", "From the bank statement or message"],
  cheque: ["Cheque number", "Cheque number and bank"],
  other: ["Number", "Optional"],
};

/** For a change to a saved entry: why, for the approvers. */
function ReasonBox() {
  return (
    <Field label="Why does it need changing?" hint="Kyun? The approvers read this before they approve" name="reason">
      <input name="reason" autoComplete="off" />
    </Field>
  );
}

/* ------------------------------------------------------------ money received */

export interface MoneyInInitial {
  on_date: string;
  from_name?: string;
  from_phone?: string | null;
  from_place?: string | null;
  amount_paise?: number | null;
  head?: Head;
  head_other?: string | null;
  method?: Method;
  method_other?: string | null;
  bank_name?: string | null;
  reference?: string | null;
  country?: string | null;
  state?: string | null;
  currency?: string | null;
  sent_amount?: number | null;
  note?: string | null;
}

export function MoneyInForm({
  action,
  initial,
  names,
  submit,
  askReason = false,
  asks,
  hiddenFields,
}: {
  action: Action;
  initial: MoneyInInitial;
  names: string[];
  submit: string;
  /** sent along unseen: the "I have paid" note this receipt is made from */
  hiddenFields?: Record<string, string>;
  /** changing a saved receipt: the change goes to the approvers with a reason */
  askReason?: boolean;
  /** with the members' portal on: the open asks a new receipt can be for */
  asks?: { id: number; title: string }[];
}) {
  const hidden = hiddenFields && Object.entries(hiddenFields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />);
  const who = (
    <>
      <AmountBox
        label="Amount received"
        hint="Kitna aaya"
        defaultPaise={initial.amount_paise}
        initialCurrency={initial.currency}
        initialSent={initial.sent_amount}
        rupeesToo
      />
      <div className={styles.grid}>
        <Field label="Received from" hint="Kisne diya" name="from_name" wide>
          <input name="from_name" list="known-names" autoComplete="off" defaultValue={initial.from_name ?? ""} />
          <datalist id="known-names">
            {names.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </Field>
        <Field label="Date" hint="Kab aaya" name="on_date">
          <DateInput name="on_date" defaultValue={initial.on_date} />
        </Field>
      </div>
    </>
  );
  const what = (
    <>
      <ChoiceWithOther
        name="head"
        legend="What is it for?"
        hint="Kis cheez ke liye"
        options={choices(HEADS)}
        defaultValue={initial.head ?? "zakat"}
        otherLabel="What is it for?"
        otherDefault={initial.head_other}
      />
      <HowBox
        legend="How did it come?"
        hint="Kaise aaya"
        options={choices(METHODS)}
        defaultMethod={initial.method ?? "cash"}
        refs={REFS}
        initial={initial}
      />
    </>
  );
  const more = (
    <>
      <div className={styles.grid}>
        <CountryField initial={initial.country} initialState={initial.state} label="Where the giver lives" hint="Kis desh mein" />
        <Field label="Their place" hint="Gaon ya shehar, if you know" name="from_place">
          <input name="from_place" list="places" autoComplete="off" defaultValue={initial.from_place ?? ""} />
          <datalist id="places">
            {PLACES.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </Field>
        <Field label="Their mobile, for the receipt on WhatsApp" hint="Optional" name="from_phone">
          <input name="from_phone" type="tel" inputMode="tel" defaultValue={initial.from_phone ?? ""} />
        </Field>
        <Field label="Note" hint="Optional" name="note">
          <input name="note" defaultValue={initial.note ?? ""} />
        </Field>
      </div>
      {asks && (
        <div className={styles.grid}>
          <Field label="Their PSWS number" hint="Optional: it goes in their passbook" name="member_no">
            <input name="member_no" autoComplete="off" autoCapitalize="characters" placeholder="PSWS-48213" />
          </Field>
          <Field label="For an ask" hint="Optional: it counts towards it" name="ask_id">
            <select name="ask_id" defaultValue="">
              <option value="">Not for an ask</option>
              {asks.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </Field>
        </div>
      )}
      {asks && (
        <GiversBox
          title="Collected from others by this member"
          explain="Type the collector's PSWS number above. It counts as their collection, not their own gift."
        />
      )}
      {asks && (
        <label className={styles.check}>
          <input type="checkbox" name="hide_name" />
          <span>
            <strong>Keep their name hidden</strong>
            <span className={styles.hint} style={{ display: "block" }}>
              With a PSWS number or an ask, every member sees who gave and how much. Tick this if the giver asked not to be named.
            </span>
          </span>
        </label>
      )}
    </>
  );

  // changing a saved receipt: the one long form, with the reason for the approvers
  if (askReason)
    return (
      <ErpForm action={action}>
        {hidden}
        {who}
        {what}
        {more}
        <ReasonBox />
        <div className={styles.actions}>
          <Submit>{submit}</Submit>
        </div>
      </ErpForm>
    );

  return (
    <ErpForm action={action} hold={5} holdText="Saving the receipt">
      {hidden}
      <Steps
        titles={["Kitna aaya, kisne diya", "Kis liye, kaise aaya", "Check karke save karo"]}
        needs={{
          0: [
            ["amount", "Kitna aaya? Type the amount. (Amount likhiye.)"],
            ["from_name", "Who gave it? Type the name. (Kisne diya?)"],
          ],
        }}
        review={(d, go) => <InReview d={d} go={go} asks={asks} />}
        submit={<Submit>{submit}</Submit>}
      >
        {who}
        <>
          {what}
          <MoreFold title="Phone, place, PSWS number, note (optional)">{more}</MoreFold>
        </>
      </Steps>
    </ErpForm>
  );
}

const say = (d: FormData, k: string) => String(d.get(k) ?? "").trim();

/** The money received, as it will be saved: one look before Save. */
function InReview({ d, go, asks }: { d: FormData; go: (n: number) => void; asks?: { id: number; title: string }[] }) {
  const paise = toPaise(say(d, "amount"));
  const head = say(d, "head") as Head;
  const method = say(d, "method") as Method;
  const ask = asks?.find((a) => String(a.id) === say(d, "ask_id"));
  return (
    <div className={styles.rev}>
      <div className={styles.revHero}>
        <span className={`${styles.revAmt} ${styles.in}`}>{paise ? inr(paise) : "No amount"}</span>
        {paise ? <span>{rupeesInWords(paise)}</span> : null}
      </div>
      <ReviewLine k="From" v={say(d, "from_name")} onChange={() => go(0)} />
      <ReviewLine k="Date" v={showDate(say(d, "on_date"))} onChange={() => go(0)} />
      <ReviewLine k="For" v={head === "other" ? say(d, "head_other") : HEADS[head]?.en} onChange={() => go(1)} />
      <ReviewLine k="How" v={[METHODS[method]?.en, say(d, "reference")].filter(Boolean).join(" · ")} onChange={() => go(1)} />
      <ReviewLine k="Mobile" v={say(d, "from_phone")} onChange={() => go(1)} />
      <ReviewLine k="PSWS no." v={say(d, "member_no")} onChange={() => go(1)} />
      <ReviewLine k="Ask" v={ask?.title} onChange={() => go(1)} />
      <p className={styles.revNote}>
        Save gives the receipt its number. You get 5 seconds to undo; after that, a change needs a reason and the committee&apos;s
        yes.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------ money paid */

/** The money a payment usually comes out of, by what it was for. */
const HEAD_FOR = (p: Purpose | ""): Head | null =>
  p === "" ? null : FAMILY_PURPOSES.includes(p as Purpose) ? "zakat" : p === "works" ? "development" : null;

export interface MoneyOutInitial {
  on_date: string;
  paid_to?: string;
  amount_paise?: number | null;
  head?: Head;
  head_other?: string | null;
  purpose?: Purpose;
  purpose_other?: string | null;
  method?: Method;
  method_other?: string | null;
  bank_name?: string | null;
  reference?: string | null;
  family_id?: number | null;
  request_id?: number | null;
  work_id?: number | null;
  note?: string | null;
  /** opened from "Family helped": show the family box from the start */
  forFamily?: boolean;
}

/**
 * A payment: who, how much, and what for. A family or a village work can be
 * linked when it applies, but nothing is required beyond who and how much,
 * so a payment can always be saved.
 */
export function MoneyOutForm({
  action,
  initial,
  families,
  works,
  submit,
  request,
  enquiry = null,
  askReason = false,
  funds = null,
}: {
  action: Action;
  initial: MoneyOutInitial;
  families: { id: number; name: string; place: string | null }[];
  works: { id: number; name: string }[];
  submit: string;
  /** when paying a request that was approved, its line is shown and kept */
  request?: { id: number; label: string } | null;
  /** a request that stands on its own (Requests), being paid: kept with the payment */
  enquiry?: { id: number; label: string } | null;
  /** changing a saved payment: the change goes to the approvers with a reason */
  askReason?: boolean;
  /** what is left in each fund, once starting balances are set */
  funds?: { head: Head; left: number }[] | null;
}) {
  const [purpose, setPurpose] = useState<Purpose | "">(initial.purpose ?? "");
  const [head, setHead] = useState<Head>(initial.head ?? HEAD_FOR(initial.purpose ?? "") ?? fallbackHead(initial.purpose ?? ""));
  const [headTouched, setHeadTouched] = useState(!!initial.head);
  const [family, setFamily] = useState<string>(initial.family_id ? String(initial.family_id) : "");
  const [amount, setAmount] = useState<number | null>(initial.amount_paise ?? null);
  const fund = funds?.find((f) => f.head === head) ?? null;
  const over = !!fund && !!amount && amount > fund.left;
  const showFamily =
    !!request ||
    !!initial.forFamily ||
    family !== "" ||
    (purpose !== "" && FAMILY_PURPOSES.includes(purpose as Purpose));
  const showWork = purpose === "works" || !!initial.work_id;
  // Zakat goes only to a family in need: for anything else it is shown, locked, with the reason
  const zakatOk = zakatAllowed(purpose);
  const heads = choices(HEADS).map((o) =>
    o.value === "zakat" && !zakatOk ? { ...o, off: "only for helping a family (ilaaj, padhai, rozgaar, aafat, maheena)." } : o,
  );

  const who = (
    <div className={styles.grid}>
      <AmountInput name="amount" defaultPaise={initial.amount_paise} onChange={setAmount} />
      <Field label="Paid to" hint="Kisko diya: person, shop or contractor" name="paid_to">
        <input name="paid_to" autoComplete="off" defaultValue={initial.paid_to ?? ""} />
      </Field>
      <Field label="Date" hint="Kab diya" name="on_date">
        <DateInput name="on_date" defaultValue={initial.on_date} />
      </Field>
    </div>
  );

  const what = (
    <>
      <ChoiceWithOther
        name="purpose"
        legend="What was it for?"
        hint="Kis kaam ke liye"
        options={choices(PURPOSES)}
        value={purpose}
        onChange={(v) => {
          const p = v as Purpose;
          setPurpose(p);
          const h = HEAD_FOR(p);
          if (h && !headTouched) setHead(h);
          // Zakat picked before, now locked: move to the fund it most likely comes from
          else if (head === "zakat" && !zakatAllowed(p)) setHead(fallbackHead(p));
        }}
        otherLabel="What was it for?"
        otherDefault={initial.purpose_other}
      />
      {purpose === "stipend" && !request && (
        <p className={styles.note}>
          For a regular monthly stipend, use the Monthly Stipend page: it pays everyone at once and never pays a family twice in
          a month.
        </p>
      )}

      {showFamily && (
        <div className={styles.grid}>
          <Field label="Which family?" hint="Optional. Leave empty if it was not for a family" name="family_id" wide>
            <select name="family_id" value={family} onChange={(e) => setFamily(e.target.value)} disabled={!!request}>
              <option value="">Not for a family</option>
              <option value="new">＋ A new family (not in the list yet)</option>
              {families.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                  {f.place ? ` · ${f.place}` : ""}
                </option>
              ))}
            </select>
            {request && <input type="hidden" name="family_id" value={family} />}
          </Field>
          {request && <p className={`${styles.note} ${styles.wide}`}>Paying: {request.label}</p>}
          {enquiry && <p className={`${styles.note} ${styles.wide}`}>Paying request {enquiry.label}</p>}
          {family === "new" && (
            <>
              <Field label="Name of the person helped" hint="Jinko madad mili" name="new_family_name">
                <input name="new_family_name" autoComplete="off" />
              </Field>
              <Field label="Their place" hint="Wadi ya mohalla" name="new_family_place">
                <input name="new_family_place" list="places" autoComplete="off" />
              </Field>
            </>
          )}
        </div>
      )}

      {showWork && (
        <Field
          label="Which village work?"
          hint="Optional. Add the work under Village works to see its total cost"
          name="work_id"
        >
          <select name="work_id" defaultValue={initial.work_id ? String(initial.work_id) : ""}>
            <option value="">Not linked to a work</option>
            {works.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </Field>
      )}

      <ChoiceWithOther
        name="head"
        legend="From which money?"
        hint="Kis paise se"
        options={heads}
        value={head}
        onChange={(v) => {
          setHead(v as Head);
          setHeadTouched(true);
        }}
        otherLabel="Which money?"
        otherDefault={initial.head_other}
      />
      {fund && (
        <p className={styles.note} style={over ? { color: "var(--out)", fontWeight: 500 } : undefined}>
          {HEADS[head].en} fund: {inr(Math.max(fund.left, 0))} left
          {over ? `. This payment is ${inr(amount! - Math.max(fund.left, 0))} more than the fund has.` : "."}
        </p>
      )}
      {over && (
        <label className={styles.check}>
          <input type="checkbox" name="over" />
          <span>
            <strong>Pay anyway</strong>
            <span className={styles.checkHint}>Only if this is right, e.g. the fund will be paid back.</span>
          </span>
        </label>
      )}
      <HowBox
        legend="How was it paid?"
        hint="Kaise diya"
        options={choices(METHODS)}
        defaultMethod={initial.method ?? "bank"}
        refs={REFS}
        initial={initial}
      />
      <Field label="Note" hint="Optional, e.g. bill number" name="note">
        <input name="note" defaultValue={initial.note ?? ""} />
      </Field>
      <datalist id="places">
        {PLACES.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
    </>
  );

  if (askReason)
    return (
      <ErpForm action={action}>
        {request && <input type="hidden" name="request_id" value={request.id} />}
        {enquiry && <input type="hidden" name="enquiry_id" value={enquiry.id} />}
        {who}
        {what}
        <ReasonBox />
        <div className={styles.actions}>
          <Submit>{submit}</Submit>
        </div>
      </ErpForm>
    );

  return (
    <ErpForm action={action} hold={5} holdText="Saving the payment">
      {request && <input type="hidden" name="request_id" value={request.id} />}
      {enquiry && <input type="hidden" name="enquiry_id" value={enquiry.id} />}
      <Steps
        titles={["Kitna diya, kisko", "Kis kaam ke liye, kis paise se", "Check karke save karo"]}
        needs={{ 0: [["amount", "Kitna diya? Type the amount. (Amount likhiye.)"]] }}
        review={(d, go) => <OutReview d={d} go={go} families={families} works={works} />}
        submit={<Submit>{submit}</Submit>}
      >
        {who}
        {what}
      </Steps>
    </ErpForm>
  );
}

/** Zakat may pay for a family's needs only, or for nothing chosen yet. */
const zakatAllowed = (p: Purpose | "") => p === "" || FAMILY_PURPOSES.includes(p as Purpose);

/** Where a payment comes from when nothing says otherwise: never Zakat for the office, the bank or works. */
const fallbackHead = (p: Purpose | ""): Head => (zakatAllowed(p) ? "zakat" : p === "works" ? "development" : "donation");

/** The payment, as it will be saved: one look before Save. */
function OutReview({
  d,
  go,
  families,
  works,
}: {
  d: FormData;
  go: (n: number) => void;
  families: { id: number; name: string }[];
  works: { id: number; name: string }[];
}) {
  const paise = toPaise(say(d, "amount"));
  const purpose = say(d, "purpose") as Purpose;
  const head = say(d, "head") as Head;
  const method = say(d, "method") as Method;
  const fam = say(d, "family_id");
  const family = fam === "new" ? `${say(d, "new_family_name")} (new)` : families.find((f) => String(f.id) === fam)?.name;
  const work = works.find((w) => String(w.id) === say(d, "work_id"))?.name;
  return (
    <div className={styles.rev}>
      <div className={styles.revHero}>
        <span className={`${styles.revAmt} ${styles.out}`}>{paise ? inr(paise) : "No amount"}</span>
        {paise ? <span>{rupeesInWords(paise)}</span> : null}
      </div>
      <ReviewLine k="Paid to" v={say(d, "paid_to") || family} onChange={() => go(0)} />
      <ReviewLine k="Date" v={showDate(say(d, "on_date"))} onChange={() => go(0)} />
      <ReviewLine k="For" v={purpose === "other" ? say(d, "purpose_other") : PURPOSES[purpose]?.en} onChange={() => go(1)} />
      <ReviewLine k="Family" v={family} onChange={() => go(1)} />
      <ReviewLine k="Village work" v={work} onChange={() => go(1)} />
      <ReviewLine k="From" v={head === "other" ? say(d, "head_other") : HEADS[head] && `${HEADS[head].en} fund`} onChange={() => go(1)} />
      <ReviewLine k="How" v={[METHODS[method]?.en, say(d, "reference")].filter(Boolean).join(" · ")} onChange={() => go(1)} />
      <ReviewLine k="Note" v={say(d, "note")} onChange={() => go(1)} />
      <p className={styles.revNote}>
        Save gives the voucher its number. You get 5 seconds to undo; after that, a change needs a reason and the committee&apos;s
        yes.
      </p>
    </div>
  );
}
