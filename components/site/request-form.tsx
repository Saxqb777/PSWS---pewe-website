"use client";

import { useRef, useState } from "react";
import { KINDS } from "@/lib/erp/labels";
import { Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { PictureInput } from "@/components/erp/picture-input";
import d from "@/components/site/door.module.css";
import { sendRequest } from "@/app/request/actions";

const KIND_OPTIONS = Object.entries(KINDS).map(([value, l]) => ({ value, en: l.en, hi: l.hi }));
const WHO = [
  { value: "me", en: "Myself", hi: "Mere liye" },
  { value: "else", en: "Someone else", hi: "Kisi aur ke liye" },
];

/**
 * The request for help: who, a number to ring, where, what for, a few
 * lines, who is to be paid, and the papers. The same boxes the office
 * fills when a request comes on WhatsApp (components/erp/enquiry-form).
 */
export function RequestForm() {
  const [who, setWho] = useState("me");
  const me = who === "me";
  return (
    <ErpForm action={sendRequest} className={d.form}>
      <Chips name="who" legend="Who needs the help?" options={WHO} value={who} onChange={setWho} />
      <Field label={me ? "Your name" : "Their name"} name="name" wide>
        <input name="name" autoComplete={me ? "name" : "off"} maxLength={80} />
      </Field>
      <Field label={me ? "Your mobile" : "Their mobile"} hint={me ? "The office rings this number" : "Optional"} name="phone">
        <input name="phone" type="tel" inputMode="numeric" autoComplete={me ? "tel" : "off"} placeholder="98123 45678" />
      </Field>
      <PlaceField />
      {!me && (
        <>
          <Field label="Your name" hint="Who is writing in" name="by_name">
            <input name="by_name" autoComplete="name" maxLength={80} />
          </Field>
          <Field label="Your mobile" hint="The office rings you" name="by_phone">
            <input name="by_phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="98123 45678" />
          </Field>
        </>
      )}
      <Chips name="kind" legend="What is the help for?" hint="Kis cheez ke liye" options={KIND_OPTIONS} />
      <Field label="What happened, and what is needed" hint="A few lines are enough. (Kya hua, kya chahiye)" name="details" wide>
        <textarea name="details" rows={5} maxLength={2000} />
      </Field>
      <PayTo />
      <Papers />
      {/* a box no person sees; a machine that fills it is quietly ignored */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />
      <Submit>Send to the office</Submit>
    </ErpForm>
  );
}

/** Village, taluka, district, typed in; one tap fills Pewe. */
export function PlaceField({ defaultValue = "" }: { defaultValue?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <Field label="Where" hint="Village, taluka, district" name="place" wide>
      <span style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
        <input ref={ref} name="place" autoComplete="off" maxLength={120} defaultValue={defaultValue} placeholder="Kasba, Sangmeshwar, Ratnagiri" style={{ flex: "1 1 auto", minWidth: 0 }} />
        <button
          type="button"
          onClick={() => {
            if (ref.current) {
              ref.current.value = "Pewe, Guhagar, Ratnagiri";
              ref.current.focus();
            }
          }}
          style={{ flex: "0 0 auto", padding: "0 14px", font: "inherit", fontSize: 15, fontWeight: 500, cursor: "pointer" }}
        >
          Pewe
        </button>
      </span>
    </Field>
  );
}

/** Who is to be paid: the money never goes to the person, so the letter's payee goes on the request. */
export function PayTo({ initial }: { initial?: { pay_to?: string | null; pay_account?: string | null; pay_ifsc?: string | null } }) {
  return (
    <>
      <Field label="Who is to be paid" hint="The college, school or hospital, as on the letter or bill. Optional" name="pay_to" wide>
        <input name="pay_to" autoComplete="off" maxLength={120} defaultValue={initial?.pay_to ?? ""} placeholder="Chhatrapati Shivaji Maharaj University" />
      </Field>
      <Field label="Its account number" hint="As printed on the letter" name="pay_account">
        <input name="pay_account" inputMode="numeric" autoComplete="off" maxLength={24} defaultValue={initial?.pay_account ?? ""} />
      </Field>
      <Field label="IFSC" hint="11 characters" name="pay_ifsc">
        <input name="pay_ifsc" autoComplete="off" maxLength={11} defaultValue={initial?.pay_ifsc ?? ""} style={{ textTransform: "uppercase" }} />
      </Field>
    </>
  );
}

/** Up to three papers: the fee letter or hospital bill, the 7/12 extract, Aadhaar. */
export function Papers() {
  const [shown, setShown] = useState(1);
  return (
    <>
      <PictureInput name="photo1" label="The paper" hint="The fee letter, hospital bill or estimate. A photo from the phone is enough." add="Add a photo" onPicked={(f) => f && setShown((n) => Math.max(n, 2))} />
      {shown >= 2 && (
        <PictureInput name="photo2" label="Another paper" hint="The 7/12 extract, Aadhaar, a prescription." add="Add a photo" onPicked={(f) => f && setShown((n) => Math.max(n, 3))} />
      )}
      {shown >= 3 && <PictureInput name="photo3" label="One more" hint="If there is one." add="Add a photo" />}
    </>
  );
}
