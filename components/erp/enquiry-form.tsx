"use client";

import { useState } from "react";
import { KINDS } from "@/lib/erp/labels";
import { AmountInput, Chips, ErpForm, Field, Submit } from "./form";
import { Papers, PayTo, PlaceField } from "@/components/site/request-form";
import { addRequestInOffice } from "@/app/erp/(office)/requests/actions";

const KIND_OPTIONS = Object.entries(KINDS).map(([value, l]) => ({ value, en: l.en, hi: l.hi }));
const WHO = [
  { value: "me", en: "The person themselves", hi: "Khud" },
  { value: "else", en: "Someone for them", hi: "Koi aur unke liye" },
];

/** A request typed in by the office, when it comes on WhatsApp or at the door: the same boxes as the website. */
export function EnquiryForm() {
  const [who, setWho] = useState("else");
  const me = who === "me";
  return (
    <ErpForm action={addRequestInOffice}>
      <Chips name="who" legend="Who asked?" options={WHO} value={who} onChange={setWho} />
      <Field label="Name of the person needing help" hint="Jinke liye madad" name="name" wide>
        <input name="name" autoComplete="off" maxLength={80} />
      </Field>
      <Field label="Their mobile" hint={me ? "The office rings this number" : "Optional"} name="phone">
        <input name="phone" type="tel" inputMode="numeric" autoComplete="off" placeholder="98123 45678" />
      </Field>
      <PlaceField me={me} />
      {!me && (
        <>
          <Field label="Who wrote in or came" hint="The mediator" name="by_name">
            <input name="by_name" autoComplete="off" maxLength={80} />
          </Field>
          <Field label="Their mobile" hint="The office rings this number" name="by_phone">
            <input name="by_phone" type="tel" inputMode="numeric" autoComplete="off" placeholder="98123 45678" />
          </Field>
        </>
      )}
      <Chips name="kind" legend="What is the help for?" hint="Kis cheez ke liye" options={KIND_OPTIONS} />
      <Field label="What happened, and what is needed" hint="As told. The committee reads this" name="details" wide>
        <textarea name="details" rows={5} maxLength={2000} />
      </Field>
      <AmountInput name="asked" label="Amount asked" hint="Optional, if known" />
      <PayTo />
      <Papers />
      <Submit>Save the request</Submit>
    </ErpForm>
  );
}
