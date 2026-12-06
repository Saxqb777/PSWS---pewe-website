"use client";

import { useState } from "react";
import { BLOOD_GROUPS, DEGREES, DIRECTORY, KIND_BOXES, POST_KINDS, boardDate, type PostKind } from "@/lib/board";
import { KNOWN_PLACES } from "@/lib/states";
import { TEXT } from "@/lib/request-text";
import { Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { FileInput } from "@/components/erp/file-input";
import type { FormState } from "@/lib/erp/form-state";
import d from "@/components/site/door.module.css";

type Action = (state: FormState, data: FormData) => Promise<FormState>;

const KIND_OPTIONS = (Object.keys(POST_KINDS) as PostKind[]).map((value) => ({ value, en: POST_KINDS[value].en, hi: POST_KINDS[value].hi }));

/**
 * A post for the Pewe board: what it is, then only the boxes that kind
 * needs, then who sent it. The website's form waits for a committee member;
 * the office's goes up at once (office).
 */
export function BoardForm({
  action,
  taken,
  office = false,
  className,
}: {
  action: Action;
  /** marriage dates already on the board */
  taken: { date: string; title: string }[];
  office?: boolean;
  className?: string;
}) {
  const [kind, setKind] = useState<PostKind | "">("");
  const box = kind ? KIND_BOXES[kind] : null;
  const words = { ...TEXT.en, add: "Add your CV", another: "Choose another", remove: "Remove" };
  return (
    <ErpForm action={action} className={className ?? d.form} resetOnDone={office}>
      <Chips name="kind" legend="What is it?" hint="Kya daalna hai" options={KIND_OPTIONS} value={kind} onChange={(v) => setKind(v as PostKind)} />
      {box && kind && (
        <>
          <Field label={box.title} hint={box.titleHint} name="title" wide>
            <input name="title" autoComplete="off" maxLength={140} />
          </Field>
          {box.date && (
            <Field label={box.date} hint={box.dateNeeded ? "Required" : "Optional"} name="event_on">
              <input name="event_on" type="date" />
            </Field>
          )}
          {kind === "marriage" && (
            <p className={d.small} style={{ margin: "0 0 14px" }}>
              {taken.length
                ? `Already taken: ${taken.map((t) => boardDate(t.date)).join(" · ")}. One marriage a day, so families do not clash.`
                : "No marriage dates are taken yet. One marriage a day, so families do not clash."}
            </p>
          )}
          {box.field && kind === "graduate" && (
            <Field label={box.field} hint="Required" name="field">
              <select name="field" defaultValue="">
                <option value="" disabled>
                  Pick one
                </option>
                {Object.entries(DEGREES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {box.field && kind === "directory" && (
            <Field label={box.field} hint="Required" name="field">
              <select name="field" defaultValue="">
                <option value="" disabled>
                  Pick one
                </option>
                {Object.entries(DIRECTORY).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {box.field && kind === "blood" && (
            <Field label={box.field} hint="Required" name="field">
              <select name="field" defaultValue="">
                <option value="" disabled>
                  Pick one
                </option>
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {box.field && kind !== "graduate" && kind !== "directory" && kind !== "blood" && (
            <Field label={box.field} hint={box.fieldNeeded ? "Required" : "Optional"} name="field" wide>
              <input name="field" autoComplete="off" maxLength={120} />
            </Field>
          )}
          <Field label="More about it" hint="Optional. A few lines" name="body" wide>
            <textarea name="body" rows={4} maxLength={1500} />
          </Field>
          <Field label="Village or town" hint="Optional" name="place">
            <input name="place" list="board-places" autoComplete="off" maxLength={80} />
          </Field>
          <datalist id="board-places">
            {KNOWN_PLACES.slice(0, 40).map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
          <Field
            label={kind === "directory" ? "The number" : "Number to show on the post"}
            hint={box.contactNeeded ? "Required. Indian numbers only" : "Optional. Indian numbers only. Empty: people ask the office"}
            name="contact"
          >
            <input name="contact" type="tel" inputMode="numeric" autoComplete="off" />
          </Field>
          {kind === "seeking" && (
            <FileInput
              name="cv"
              label="Your CV"
              hint="Optional. A photo or a PDF. Only the committee sees it"
              words={{ add: words.add, another: words.another, remove: words.remove, readying: TEXT.en.readying, bad: TEXT.en.eFile, big: TEXT.en.eBig }}
            />
          )}
          <Field label={office ? "Who sent it" : "Your name"} hint={office ? "Shown as Sent by" : "Shown on the post as Sent by"} name="name">
            <input name="name" autoComplete={office ? "off" : "name"} maxLength={80} />
          </Field>
          <Field
            label={office ? "Their mobile" : "Your mobile"}
            hint={office ? "Optional. Not shown" : "Required. Not shown: the committee rings this if needed"}
            name="phone"
          >
            <input name="phone" type="tel" inputMode="numeric" autoComplete={office ? "off" : "tel"} />
          </Field>
        </>
      )}
      {!office && (
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
        />
      )}
      {kind && <Submit busy="Sending…">{office ? "Put it up on the board" : "Send to the committee"}</Submit>}
    </ErpForm>
  );
}
