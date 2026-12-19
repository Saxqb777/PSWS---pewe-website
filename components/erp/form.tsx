"use client";

import { Fragment, createContext, startTransition, useActionState, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { inr, rupeesInWords, toPaise } from "@/lib/erp/labels";
import { waLink, type FormState } from "@/lib/erp/form-state";
import styles from "./erp.module.css";

/**
 * The pieces every office form is made of. A form sends itself to a server
 * action and keeps what was typed when something needs fixing, so nobody
 * has to fill a long form twice.
 */

type Action = (state: FormState, data: FormData) => Promise<FormState>;

/** What the website takes with one form, all files together. */
const MOST_FORM = 3.8 * 1024 * 1024;

const FormCtx = createContext<{ pending: boolean; locked?: boolean; errors: Record<string, string> }>({ pending: false, errors: {} });

export function ErpForm({
  action,
  children,
  confirm,
  className,
  resetOnDone = false,
  lockOnDone = false,
  checkText = "Please check the boxes marked in red. (Laal wale box dekhiye.)",
  failText = "It did not go. If you added a big file, add a photo of it instead and send again. (Nahin gaya, photo lagaakar phir bhejiye.)",
  hold = 0,
  holdText = "Saving",
}: {
  action: Action;
  children: React.ReactNode;
  /** asked before sending, for things that cannot be undone */
  confirm?: string;
  className?: string;
  /** empty the boxes after it worked, for forms that stay on the page */
  resetOnDone?: boolean;
  /** once it worked, the send button stays off: for things asked for only once */
  lockOnDone?: boolean;
  /** the line at the top when boxes are marked, in the page's language */
  checkText?: string;
  /** when the send does not go (the files too big, or the line dropped), in the page's language */
  failText?: string;
  /**
   * Seconds to wait before sending, with an Undo button: nothing is saved
   * until the time runs out, so a slip of the finger costs nothing.
   */
  hold?: number;
  /** the words on the waiting bar */
  holdText?: string;
}) {
  const [state, dispatch, pending] = useActionState(async (prev: FormState, data: FormData): Promise<FormState> => {
    // the website carries about 4 MB with a form; more than that never reaches the office
    let size = 0;
    for (const [, v] of data) if (typeof v !== "string") size += v.size;
    if (size > MOST_FORM) return { error: failText };
    try {
      return await action(prev, data);
    } catch (err) {
      // a move to the next page is not a failure
      if (err && typeof err === "object" && "digest" in err && String(err.digest).startsWith("NEXT_")) throw err;
      return { error: failText };
    } finally {
      sending.current = false;
    }
  }, null);
  // a quick second tap, before the button has turned off, sends nothing
  const sending = useRef(false);
  // what was filled in, waiting out its seconds before it is sent
  const [held, setHeld] = useState<{ data: FormData; left: number } | null>(null);
  const [seen, setSeen] = useState<FormState>(null);
  // boxes changed since the server marked them: their red note goes, so a fixed box does not still look wrong
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const [round, setRound] = useState(0);
  if (state !== seen) {
    setSeen(state);
    setTouched(new Set());
    if (state?.done && resetOnDone) setRound((r) => r + 1);
  }
  return (
    <form
      onChange={(e) => {
        const n = (e.target as unknown as HTMLInputElement).name;
        if (n && state?.errors?.[n] && !touched.has(n)) setTouched((t) => new Set(t).add(n));
      }}
      className={className ?? styles.form}
      noValidate
      onSubmit={(e) => {
        // sent by hand, so the boxes keep what was typed if the server sends it back
        e.preventDefault();
        if (pending || sending.current || (lockOnDone && state?.done)) return;
        if (confirm && !window.confirm(confirm)) return;
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        if (hold > 0) {
          // waits first: Undo before the time runs out and nothing is sent at all
          if (!held) setHeld({ data, left: hold });
          return;
        }
        sending.current = true;
        startTransition(() => dispatch(data));
      }}
    >
      {held && (
        <HoldBar
          text={holdText}
          left={held.left}
          total={hold}
          onTick={() => {
            // the bar calls the newest of these each second, so held is always the one on screen
            if (held.left > 1) return setHeld({ ...held, left: held.left - 1 });
            setHeld(null);
            sending.current = true;
            startTransition(() => dispatch(held.data));
          }}
          onUndo={() => setHeld(null)}
        />
      )}
      {state?.error && (
        <p role="alert" className={styles.formError}>
          {state.error}
        </p>
      )}
      {state?.errors && Object.keys(state.errors).length > 0 && !state.error && (
        <p role="alert" className={styles.formError}>
          {checkText}
        </p>
      )}
      {state?.done && (
        <p role="status" className={styles.formDone}>
          {state.done}
        </p>
      )}
      {state?.share && <SharePanel share={state.share} />}
      <FormCtx.Provider value={{ pending: pending || !!held, locked: lockOnDone && !!state?.done, errors: Object.fromEntries(Object.entries(state?.errors ?? {}).filter(([k]) => !touched.has(k))) }}>
        <Fragment key={round}>{children}</Fragment>
      </FormCtx.Provider>
    </form>
  );
}

/** The bar at the foot while a form waits to be sent: a ring counting down, and Undo. */
function HoldBar({ text, left, total, onTick, onUndo }: { text: string; left: number; total: number; onTick: () => void; onUndo: () => void }) {
  const tick = useRef(onTick);
  tick.current = onTick;
  useEffect(() => {
    const t = window.setInterval(() => tick.current(), 1000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className={styles.hold} role="status" aria-live="polite">
      <span>{text}…</span>
      <span className={styles.holdRing} style={{ "--part": `${(left / total) * 100}%` } as React.CSSProperties}>
        <b>{left}</b>
      </span>
      <button type="button" onClick={onUndo}>
        ↶ Undo
      </button>
    </div>
  );
}

/** Everything the server sent back as needing a fix, by box name. */
export function useFormErrors() {
  return useContext(FormCtx).errors;
}

function SharePanel({ share }: { share: NonNullable<NonNullable<FormState>["share"]> }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={styles.share}>
      <p className={styles.shareUrl}>{share.url}</p>
      <div className={styles.actions}>
        <a className={styles.btn} href={waLink(share.phone, share.text)} target="_blank" rel="noopener noreferrer">
          Send on WhatsApp
        </a>
        <button
          type="button"
          className={styles.btnQuiet}
          onClick={() => {
            navigator.clipboard?.writeText(share.url).then(
              () => setCopied(true),
              () => setCopied(false),
            );
          }}
        >
          {copied ? "Copied" : "Copy the link"}
        </button>
      </div>
    </div>
  );
}

/** The server's complaint about one box, by its name. */
export function useFieldError(name: string) {
  return useContext(FormCtx).errors[name];
}

const useError = useFieldError;

/** A labelled box. The hint is the same thing said the way the office says it. */
export function Field({
  label,
  hint,
  name,
  children,
  wide = false,
}: {
  label: string;
  hint?: string;
  name: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const err = useError(name);
  return (
    <label className={`${styles.field} ${wide ? styles.wide : ""} ${err ? styles.hasError : ""}`}>
      <span className={styles.label}>
        {label}
        {hint && <span className={styles.hint}>{hint}</span>}
      </span>
      {children}
      {err && <span className={styles.err}>{err}</span>}
    </label>
  );
}

/** What is typed in an amount box, with Indian commas as it is typed: 1,00,000.50. Digits and one point only. */
export function withCommas(typed: string): string {
  const clean = typed.replace(/[^\d.]/g, "");
  const dot = clean.indexOf(".");
  const whole = (dot < 0 ? clean : clean.slice(0, dot)).replace(/^0+(?=\d)/, "");
  const cents = dot < 0 ? null : clean.slice(dot + 1).replace(/\./g, "").slice(0, 2);
  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${last3}` : last3;
  return cents == null ? grouped : `${grouped || "0"}.${cents}`;
}

/** Rupees, with the amount read back in lakh and in words as it is typed. */
export function AmountInput({
  name,
  label = "Amount",
  hint = "Kitna paisa",
  defaultPaise,
  onChange,
}: {
  name: string;
  label?: string;
  hint?: string;
  defaultPaise?: number | null;
  onChange?: (paise: number | null) => void;
}) {
  const [raw, setRaw] = useState(defaultPaise ? withCommas(String(defaultPaise / 100)) : "");
  const paise = toPaise(raw);
  const box = useRef<HTMLInputElement>(null);
  // where the cursor goes after commas come or go: after the same number of digits as before
  const caret = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || caret.current == null || document.activeElement !== el) return;
    let seen = 0;
    let at = 0;
    while (at < raw.length && seen < caret.current) {
      if (/[\d.]/.test(raw[at])) seen++;
      at++;
    }
    el.setSelectionRange(at, at);
    caret.current = null;
  }, [raw]);
  const err = useError(name);
  return (
    <label className={`${styles.field} ${err ? styles.hasError : ""}`}>
      <span className={styles.label}>
        {label}
        <span className={styles.hint}>{hint}</span>
      </span>
      <span className={styles.amount}>
        <span aria-hidden="true">₹</span>
        <input
          ref={box}
          name={name}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          value={raw}
          onChange={(e) => {
            const typed = e.target.value;
            const pos = e.target.selectionStart ?? typed.length;
            caret.current = typed.slice(0, pos).replace(/[^\d.]/g, "").length;
            const next = withCommas(typed);
            setRaw(next);
            onChange?.(toPaise(next));
          }}
        />
      </span>
      <span className={styles.amountSay} aria-live="polite">
        {paise ? `${inr(paise)} · ${rupeesInWords(paise)} rupees` : raw ? "Numbers only, e.g. 5000" : " "}
      </span>
      {err && <span className={styles.err}>{err}</span>}
    </label>
  );
}

export interface Choice {
  value: string;
  en: string;
  hi?: string;
  /** shown but cannot be picked, with the reason under it (e.g. Zakat only for families) */
  off?: string;
}

/** One choice from a few, as big buttons. */
export function Chips({
  name,
  legend,
  hint,
  options,
  defaultValue,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: Choice[];
  defaultValue?: string;
  value?: string;
  onChange?: (v: string) => void;
}) {
  const err = useError(name);
  return (
    <fieldset className={`${styles.chips} ${err ? styles.hasError : ""}`}>
      <legend className={styles.label}>
        {legend}
        {hint && <span className={styles.hint}>{hint}</span>}
      </legend>
      <div className={styles.chipRow}>
        {options.map((o) => (
          <label key={o.value} className={`${styles.chip} ${o.off ? styles.chipOff : ""}`} title={o.off}>
            <input
              type="radio"
              name={name}
              value={o.value}
              disabled={!!o.off}
              {...(value !== undefined
                ? { checked: value === o.value, onChange: () => onChange?.(o.value) }
                : { defaultChecked: defaultValue === o.value, onChange: () => onChange?.(o.value) })}
            />
            <span>
              {o.en}
              {o.hi && o.hi !== o.en && <small>{o.hi}</small>}
            </span>
          </label>
        ))}
      </div>
      {options
        .filter((o) => o.off)
        .map((o) => (
          <p key={o.value} className={styles.chipWhy}>
            🔒 {o.en}: {o.off}
          </p>
        ))}
      {err && <span className={styles.err}>{err}</span>}
    </fieldset>
  );
}

/** The button that sends the form; it says so while it works. */
export function Submit({
  children,
  name,
  value,
  quiet = false,
  danger = false,
  busy = "Saving…",
}: {
  children: React.ReactNode;
  name?: string;
  value?: string;
  quiet?: boolean;
  danger?: boolean;
  /** what the button says while the form is on its way, in the page's language */
  busy?: React.ReactNode;
}) {
  const { pending, locked } = useContext(FormCtx);
  const cls = danger ? styles.btnDanger : quiet ? styles.btnQuiet : styles.btn;
  return (
    <button type="submit" className={cls} name={name} value={value} disabled={pending || locked} aria-busy={pending}>
      {pending ? busy : children}
    </button>
  );
}

/** The same choice, with a box to type what it is when "Other" is picked. */
export function ChoiceWithOther({
  name,
  legend,
  hint,
  options,
  defaultValue,
  value,
  onChange,
  otherLabel,
  otherDefault,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: Choice[];
  defaultValue?: string;
  value?: string;
  onChange?: (v: string) => void;
  otherLabel: string;
  otherDefault?: string | null;
}) {
  const [own, setOwn] = useState(defaultValue ?? "");
  const current = value ?? own;
  return (
    <>
      <Chips
        name={name}
        legend={legend}
        hint={hint}
        options={options}
        value={current}
        onChange={(v) => {
          setOwn(v);
          onChange?.(v);
        }}
      />
      {current === "other" && (
        <Field label={otherLabel} name={`${name}_other`}>
          <input name={`${name}_other`} autoComplete="off" defaultValue={otherDefault ?? ""} autoFocus={!otherDefault} />
        </Field>
      )}
    </>
  );
}
