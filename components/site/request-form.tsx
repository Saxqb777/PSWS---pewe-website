"use client";

import { useState } from "react";
import { KINDS, PLACES } from "@/lib/erp/labels";
import { Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { PictureInput } from "@/components/erp/picture-input";
import d from "@/components/site/door.module.css";
import { sendRequest } from "@/app/request/actions";

const KIND_OPTIONS = Object.entries(KINDS).map(([value, l]) => ({ value, en: l.en, hi: l.hi }));
const WHO = [
  { value: "me", en: "Myself", hi: "Mere liye" },
  { value: "else", en: "Someone else", hi: "Kisi aur ke liye" },
];

/** The request for help: who, a number to ring, what for, a few lines, and a photo if there is a paper. */
export function RequestForm() {
  const [who, setWho] = useState("me");
  const me = who === "me";
  return (
    <ErpForm action={sendRequest} className={d.form}>
      <Chips name="who" legend="Who needs the help?" options={WHO} value={who} onChange={setWho} />
      <Field label={me ? "Your name" : "Their name"} name="name" wide>
        <input name="name" autoComplete={me ? "name" : "off"} maxLength={80} />
      </Field>
      <Field label={me ? "Your mobile" : "Their mobile"} hint="The office rings this number" name="phone">
        <input name="phone" type="tel" inputMode="numeric" autoComplete={me ? "tel" : "off"} placeholder="98123 45678" />
      </Field>
      <Field label="Where" hint="Wadi or town" name="place">
        <select name="place" defaultValue="">
          <option value="">Choose…</option>
          {PLACES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
          <option value="Elsewhere">Elsewhere</option>
        </select>
      </Field>
      {!me && (
        <>
          <Field label="Your name" hint="Who is writing in" name="by_name">
            <input name="by_name" autoComplete="name" maxLength={80} />
          </Field>
          <Field label="Your mobile" hint="Optional" name="by_phone">
            <input name="by_phone" type="tel" inputMode="numeric" autoComplete="tel" />
          </Field>
        </>
      )}
      <Chips name="kind" legend="What is the help for?" hint="Kis cheez ke liye" options={KIND_OPTIONS} />
      <Field label="What happened, and what is needed" hint="A few lines are enough. (Kya hua, kya chahiye)" name="details" wide>
        <textarea name="details" rows={5} maxLength={2000} />
      </Field>
      <PictureInput
        name="photo"
        label="A photo of the bill or paper"
        hint="Optional: a hospital bill, a fee slip, a prescription."
        add="Add a photo"
      />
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
