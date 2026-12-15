"use client";

import { useState } from "react";
import { BLOOD_GROUPS, DEATH_ASK, DEATH_WORDS, DEGREES, DIRECTORY, KIND_BOXES, POST_KINDS, WORK_KINDS, type DeathWords, type DirectoryKind, type PostKind, type WorkKind } from "@/lib/board";
import { dateIn, type Lang } from "@/lib/lang";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { DIRECTORY_IN } from "@/lib/i18n/directory";
import { KNOWN_PLACES } from "@/lib/states";
import { TEXT } from "@/lib/request-text";
import { Chips, ErpForm, Field, Submit, useFieldError } from "@/components/erp/form";
import { FileInput } from "@/components/erp/file-input";
import { CountryPhone } from "@/components/erp/country-phone";
import { PHONE_WORDS } from "@/lib/i18n/phone";
import type { FormState } from "@/lib/erp/form-state";
import d from "@/components/site/door.module.css";

type Action = (state: FormState, data: FormData) => Promise<FormState>;

/** The kinds to pick from: in English with the Hinglish under it, as the site has always said them; in any other language, in that language. */
const kindOptions = (lang: Lang) =>
  (Object.keys(POST_KINDS) as PostKind[]).map((value) =>
    lang === "en" ? { value, en: POST_KINDS[value].en, hi: POST_KINDS[value].hi } : { value, en: BOARD_FORM[lang].kinds[value] },
  );

const MAIN_KINDS: PostKind[] = ["death", "marriage", "function", "work", "vacancy", "sale", "lost", "news"];
const MORE: Record<Lang, string> = { en: "More kinds", hn: "Aur kism", hi: "और प्रकार", mr: "आणखी प्रकार", ur: "مزید قسمیں", ar: "أنواع أخرى" };

/** The optional boxes, folded away; opened by the person, or by itself when one of them has a problem to fix. */
function Extras({ names, label, children }: { names: string[]; label: string; children: React.ReactNode }) {
  // every name is looked up on every render (never cut short), so the hooks keep their order
  const problem = names.map((n) => useFieldError(n)).some(Boolean); // eslint-disable-line react-hooks/rules-of-hooks
  return (
    <details className={d.extras} open={problem || undefined}>
      <summary>{label}</summary>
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
  lang = "en",
}: {
  action: Action;
  /** marriage dates already on the board */
  taken: { date: string; title: string }[];
  office?: boolean;
  className?: string;
  /** opened from "Put up a marriage" or a free day on the calendar */
  initialKind?: PostKind;
  initialDate?: string;
  /** the website form follows the reader's language; the office's stays English */
  lang?: Lang;
}) {
  const t = BOARD_FORM[lang];
  const w = t.w;
  const fileWords = { add: w.addFile, another: w.another, remove: w.remove, readying: TEXT[lang].readying, bad: TEXT[lang].eFile, big: TEXT[lang].eBig };
  const day = (iso: string) => dateIn(lang, iso);
  const [kind, setKind] = useState<PostKind | "">(initialKind ?? "");
  // a business can send up to 4 photos: the next box shows once one is picked
  const [photoBoxes, setPhotoBoxes] = useState(1);
  const [picking, setPicking] = useState(!initialKind);
  // the six people send most, as big tiles; "More kinds" opens all fourteen
  const [allKinds, setAllKinds] = useState(false);
  const [date, setDate] = useState(initialDate ?? "");
  // a death notice: the words the family wants on it
  const [words, setWords] = useState<DeathWords | "">("");
  const rule = kind ? KIND_BOXES[kind] : null;
  // the words of the boxes in the reader's language; what is needed comes from the rules in lib/board
  const box = kind && rule ? { ...rule, ...t.boxes[kind] } : null;
  const simple = kind === "marriage";
  const clash = kind === "marriage" && date ? taken.find((t) => t.date === date) : null;

  const fieldBox =
    box?.field && kind === "graduate" ? (
      <Field label={box.field} hint={w.required} name="field">
        <select name="field" defaultValue="">
          <option value="" disabled>
            {w.pickOne}
          </option>
          {Object.keys(DEGREES).map((k) => (
            <option key={k} value={k}>
              {t.degrees[k as keyof typeof DEGREES]}
            </option>
          ))}
        </select>
      </Field>
    ) : box?.field && kind === "directory" ? (
      <Field label={box.field} hint={w.required} name="field">
        <select name="field" defaultValue="">
          <option value="" disabled>
            {w.pickOne}
          </option>
          {Object.keys(DIRECTORY).map((k) => (
            <option key={k} value={k}>
              {DIRECTORY_IN[lang][k as DirectoryKind]}
            </option>
          ))}
        </select>
      </Field>
    ) : box?.field && kind === "blood" ? (
      <Field label={box.field} hint={w.required} name="field">
        <select name="field" defaultValue="">
          <option value="" disabled>
            {w.pickOne}
          </option>
          {BLOOD_GROUPS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </Field>
    ) : box?.field && kind === "work" ? (
      <Field label={box.field} hint={w.required} name="field">
        <select name="field" defaultValue="">
          <option value="" disabled>
            {w.pickOne}
          </option>
          {(Object.keys(WORK_KINDS) as WorkKind[]).map((k) => (
            <option key={k} value={k}>
              {t.workKinds[k]}
            </option>
          ))}
        </select>
      </Field>
    ) : box?.field && kind === "death" ? (
      <>
        <Chips
          name="words"
          legend={DEATH_ASK[lang].legend}
          hint={w.required}
          options={[
            { value: "muslim", en: DEATH_WORDS.muslim.line[lang] },
            { value: "hindu", en: DEATH_WORDS.hindu.line[lang] },
            { value: "general", en: DEATH_WORDS.general.line[lang], hi: DEATH_ASK[lang].anyone },
          ]}
          value={words}
          onChange={(v) => setWords(v as DeathWords)}
        />
        <Field
          label={words ? `${DEATH_WORDS[words].funeral[lang]}: ${DEATH_ASK[lang].when}` : box.field}
          hint={box.fieldNeeded ? w.required : w.optional}
          name="field"
          wide
        >
          <input name="field" autoComplete="off" maxLength={120} />
        </Field>
      </>
    ) : box?.field ? (
      <Field label={box.field} hint={box.fieldNeeded ? w.required : w.optional} name="field" wide>
        <input name="field" autoComplete="off" maxLength={120} />
      </Field>
    ) : null;

  const more = box && (
    <>
      <Field label={w.more} hint={w.fewLines} name="body" wide>
        <textarea name="body" rows={4} maxLength={1500} />
      </Field>
      <Field label={kind === "work" ? w.where : w.village} hint={kind === "work" ? w.whereHint : w.optional} name="place">
        <input name="place" list="board-places" autoComplete="off" maxLength={80} />
      </Field>
      <datalist id="board-places">
        {KNOWN_PLACES.slice(0, 40).map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
      <Field
        label={kind === "directory" ? w.theNumber : w.show}
        hint={box.contactNeeded ? w.numNeeded : w.numOptional}
        name="contact"
      >
        <input name="contact" type="tel" inputMode="numeric" autoComplete="off" />
      </Field>
      {box.file && (
        <FileInput
          name="file"
          label={`${box.file} ${w.fileOpt}`}
          hint={w.fileHint}
          words={fileWords}
          onPicked={(f) => {
            if (f && kind === "business") setPhotoBoxes((n) => Math.max(n, 2));
          }}
        />
      )}
      {kind === "business" &&
        [2, 3, 4]
          .filter((i) => i <= photoBoxes)
          .map((i) => (
            <FileInput
              key={i}
              name={`file${i}`}
              label={`${w.morePhoto} ${w.fileOpt}`}
              hint={w.morePhotoHint}
              words={{ ...fileWords, add: w.morePhoto }}
              photosOnly
              onPicked={(f) => {
                if (f) setPhotoBoxes((n) => Math.max(n, i + 1));
              }}
            />
          ))}
      {kind === "seeking" && (
        <FileInput
          name="cv"
          label={w.cv}
          hint={w.cvHint}
          words={{ ...fileWords, add: w.addCv }}
        />
      )}
    </>
  );

  const who = (
    <>
      <Field label={office ? "Who sent it" : w.name} hint={office ? "Shown as Sent by" : w.nameHint} name="name">
        <input name="name" autoComplete={office ? "off" : "name"} maxLength={80} />
      </Field>
      <Field
        label={office ? "Their mobile" : w.mobile}
        hint={office ? "Optional. Not shown" : w.mobileHint}
        name="phone"
      >
        <CountryPhone words={PHONE_WORDS[lang]} autoComplete={office ? "off" : "tel-national"} />
      </Field>
      <Field label={office ? "Their email" : w.email} hint={office ? "Optional. Not shown" : w.emailHint} name="email">
        <input name="email" type="email" inputMode="email" autoComplete={office ? "off" : "email"} maxLength={120} />
      </Field>
      {!office && kind === "work" && (
        <p className={d.small} style={{ margin: "4px 0 14px", fontWeight: 600 }}>
          {w.note}
        </p>
      )}
    </>
  );

  return (
    <ErpForm action={action} className={className ?? d.form} resetOnDone={office} failText={TEXT[lang].eSendFail}>
      {picking && !allKinds ? (
        <fieldset className={d.kindPick}>
          <legend>{w.what}</legend>
          <div className={d.kindTiles}>
            {MAIN_KINDS.map((k) => (
              <button
                key={k}
                type="button"
                className={d.kindTile}
                onClick={() => {
                  setKind(k);
                  setPicking(false);
                }}
              >
                <b>{lang === "en" ? POST_KINDS[k].en : t.kinds[k]}</b>
                {lang === "en" && <span>{POST_KINDS[k].hi}</span>}
              </button>
            ))}
          </div>
          <button type="button" className={d.kindMore} onClick={() => setAllKinds(true)}>
            {MORE[lang]}
          </button>
        </fieldset>
      ) : picking ? (
        <Chips
          name="kind"
          legend={w.what}
          hint={lang === "en" ? "Kya daalna hai" : undefined}
          options={kindOptions(lang)}
          value={kind}
          onChange={(v) => {
            setKind(v as PostKind);
            setPicking(false);
          }}
        />
      ) : (
        <p className={d.picked}>
          <input type="hidden" name="kind" value={kind} />
          <b>{kind ? t.kinds[kind] : ""}</b>{" "}
          <button type="button" className={d.linkButton} onClick={() => setPicking(true)}>
            {w.change}
          </button>
        </p>
      )}
      {box && kind && (
        <>
          <Field label={box.title} hint={box.titleHint} name="title" wide>
            <input name="title" autoComplete="off" maxLength={140} />
          </Field>
          {box.date && (
            <Field label={box.date} hint={box.dateNeeded ? w.required : w.optional} name="event_on">
              <input name="event_on" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          )}
          {kind === "marriage" &&
            (clash ? (
              <p className={d.clash} role="alert">
                {w.taken(day(clash.date))}
              </p>
            ) : (
              <p className={d.small} style={{ margin: "0 0 14px" }}>
                {taken.length ? w.takenList(taken.map((x) => day(x.date)).join(" · ")) : w.noneTaken}
              </p>
            ))}
          {simple ? (
            <>
              {who}
              <Extras names={["field", "body", "place", "contact", "file"]} label={w.addMore}>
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
      {!office && <input type="hidden" name="lang" value={lang} />}
      {!office && (
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: "absolute", insetInlineStart: 0, width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", opacity: 0, pointerEvents: "none" }}
        />
      )}
      {kind && <Submit busy={w.sending}>{office ? "Put it up on the board" : w.send}</Submit>}
    </ErpForm>
  );
}
