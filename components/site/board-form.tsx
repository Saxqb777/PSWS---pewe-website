"use client";

import { useState } from "react";
import { BLOOD_GROUPS, DEGREES, DIRECTORY, KIND_BOXES, POST_KINDS, boardDate, type PostKind } from "@/lib/board";
import { KNOWN_PLACES } from "@/lib/states";
import { TEXT } from "@/lib/request-text";
import { Chips, ErpForm, Field, Submit, useFieldError } from "@/components/erp/form";
import { FileInput } from "@/components/erp/file-input";
import type { FormState } from "@/lib/erp/form-state";
import d from "@/components/site/door.module.css";

type Action = (state: FormState, data: FormData) => Promise<FormState>;

const KIND_OPTIONS = (Object.keys(POST_KINDS) as PostKind[]).map((value) => ({ value, en: POST_KINDS[value].en, hi: POST_KINDS[value].hi }));

const FILE_WORDS = { add: "Add a photo or a PDF", another: "Choose another", remove: "Remove", readying: TEXT.en.readying, bad: TEXT.en.eFile, big: TEXT.en.eBig };

/** The optional boxes, folded away; opened by the person, or by itself when one of them has a problem to fix. */
function Extras({ names, children }: { names: string[]; children: React.ReactNode }) {
  // every name is looked up on every render (never cut short), so the hooks keep their order
  const problem = names.map((n) => useFieldError(n)).some(Boolean); // eslint-disable-line react-hooks/rules-of-hooks
  return (
    <details className={d.extras} open={problem || undefined}>
      <summary>Add more (optional)</summary>
      <div className={d.extrasBody}>{children}</div>
    </details>
  );
}

/**
 * A post for the Pewe board: what it is, then only the boxes that kind
 * needs, then who sent it. A marriage asks for four things and folds the
 * rest away. The website's form waits for a committee member; the office's
 * goes up at once (office).
 */
export function BoardForm({
  action,
  taken,
  office = false,
  className,
  initialKind,
  initialDate,
}: {
  action: Action;
  /** marriage dates already on the board */
  taken: { date: string; title: string }[];
  office?: boolean;
  className?: string;
  /** opened from "Put up a marriage" or a free day on the calendar */
  initialKind?: PostKind;
  initialDate?: string;
}) {
  const [kind, setKind] = useState<PostKind | "">(initialKind ?? "");
  const [picking, setPicking] = useState(!initialKind);
  const [date, setDate] = useState(initialDate ?? "");
  const box = kind ? KIND_BOXES[kind] : null;
  const simple = kind === "marriage";
  const clash = kind === "marriage" && date ? taken.find((t) => t.date === date) : null;

  const fieldBox =
    box?.field && kind === "graduate" ? (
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
    ) : box?.field && kind === "directory" ? (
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
    ) : box?.field && kind === "blood" ? (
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
    ) : box?.field ? (
      <Field label={box.field} hint={box.fieldNeeded ? "Required" : "Optional"} name="field" wide>
        <input name="field" autoComplete="off" maxLength={120} />
      </Field>
    ) : null;

  const more = box && (
    <>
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
      {box.file && (
        <FileInput name="file" label={`${box.file} (optional)`} hint="A photo or a PDF. Shown on the post once it is up" words={FILE_WORDS} />
      )}
      {kind === "seeking" && (
        <FileInput
          name="cv"
          label="Your CV"
          hint="Optional. A photo or a PDF. Only the committee sees it"
          words={{ ...FILE_WORDS, add: "Add your CV" }}
        />
      )}
    </>
  );

  const who = (
    <>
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
  );

  return (
    <ErpForm action={action} className={className ?? d.form} resetOnDone={office}>
      {picking ? (
        <Chips name="kind" legend="What is it?" hint="Kya daalna hai" options={KIND_OPTIONS} value={kind} onChange={(v) => setKind(v as PostKind)} />
      ) : (
        <p className={d.picked}>
          <input type="hidden" name="kind" value={kind} />
          <b>{kind ? POST_KINDS[kind].en : ""}</b>{" "}
          <button type="button" className={d.linkButton} onClick={() => setPicking(true)}>
            Change
          </button>
        </p>
      )}
      {box && kind && (
        <>
          <Field label={box.title} hint={box.titleHint} name="title" wide>
            <input name="title" autoComplete="off" maxLength={140} />
          </Field>
          {box.date && (
            <Field label={box.date} hint={box.dateNeeded ? "Required" : "Optional"} name="event_on">
              <input name="event_on" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          )}
          {kind === "marriage" &&
            (clash ? (
              <p className={d.clash} role="alert">
                {boardDate(clash.date)} is already taken. Please choose another day.
              </p>
            ) : (
              <p className={d.small} style={{ margin: "0 0 14px" }}>
                {taken.length
                  ? `Dates already taken: ${taken.map((t) => boardDate(t.date)).join(" · ")}. Only one marriage is put up for each day.`
                  : "No dates are taken yet. Only one marriage is put up for each day."}
              </p>
            ))}
          {simple ? (
            <>
              {who}
              <Extras names={["field", "body", "place", "contact", "file"]}>
                {fieldBox}
                {more}
              </Extras>
            </>
          ) : (
            <>
              {fieldBox}
              {more}
              {who}
            </>
          )}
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
