"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { DIAL_ALL, DIAL_TOP, cleanPhone, dialOf, flag, splitPhone } from "@/lib/dial-codes";
import { MEET_WORDS, type MeetLang } from "@/lib/i18n/meet";
import m from "./meet.module.css";

type A = "in" | "online" | "maybe" | "no";
type M = "varcha" | "madhla" | "sheri" | "bahar";
const ANSWERS: A[] = ["in", "online", "maybe", "no"];
const MOHALLAS: M[] = ["varcha", "madhla", "sheri", "bahar"];

/** The answers keep themselves up to date while the page is on screen, but never while someone is typing. */
export function StayLive({ every = 8000 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      const at = document.activeElement;
      if (at && at.closest("form")) return;
      router.refresh();
    };
    const t = window.setInterval(tick, every);
    return () => window.clearInterval(t);
  }, [router, every]);
  return null;
}

/** Days, hours and minutes to the start; then "on now"; then "over". */
export function Countdown({ lang, start, end, now }: { lang: MeetLang; start: string; end: string; now: number }) {
  const w = MEET_WORDS[lang];
  const [t, setT] = useState(now);
  useEffect(() => {
    setT(Date.now());
    const id = window.setInterval(() => setT(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);
  const s = Date.parse(start);
  const e = Date.parse(end);
  if (t >= e) return <p className={m.count}><span className={m.live}>{w.over}</span></p>;
  if (t >= s)
    return (
      <p className={m.count}>
        <span className={m.live}>
          <span className={m.dot} aria-hidden="true" />
          {w.running}
        </span>
      </p>
    );
  const left = Math.max(0, s - t);
  const d = Math.floor(left / 86400000);
  const h = Math.floor((left % 86400000) / 3600000);
  const min = Math.floor((left % 3600000) / 60000);
  return (
    <div className={m.count} role="timer" aria-live="off">
      <span className={m.countLabel}>{w.countLabel}</span>
      <span className={m.unit}>
        <b>{d}</b>
        <span>{w.days}</span>
      </span>
      <span className={m.unit}>
        <b>{h}</b>
        <span>{w.hours}</span>
      </span>
      <span className={m.unit}>
        <b>{min}</b>
        <span>{w.mins}</span>
      </span>
    </div>
  );
}

/** A short burst of paper when someone says they are coming. */
export function Confetti({ fire }: { fire: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!fire) return;
    setOn(true);
    // the "done" mark comes off the address, so a reload does not throw it again
    try {
      const u = new URL(window.location.href);
      u.searchParams.delete("done");
      window.history.replaceState(window.history.state, "", u.toString());
    } catch {}
    const t = window.setTimeout(() => setOn(false), 4200);
    return () => window.clearTimeout(t);
  }, [fire]);
  const bits = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        left: `${(i * 37) % 100}%`,
        bg: ["#f2b441", "#8ec5ff", "#7dd3ae", "#f08a6c", "#c9b8f5", "#fff7e3"][i % 6],
        d: `${2.2 + ((i * 13) % 17) / 10}s`,
        w: `${((i * 7) % 10) / 12}s`,
        x: `${((i * 29) % 160) - 80}px`,
        r: `${360 + ((i * 53) % 540)}deg`,
      })),
    [],
  );
  if (!on) return null;
  return (
    <div className={m.confetti} aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          className={m.bit}
          style={{ left: b.left, background: b.bg, ["--d" as string]: b.d, ["--w" as string]: b.w, ["--x" as string]: b.x, ["--r" as string]: b.r }}
        />
      ))}
    </div>
  );
}

function SendButton({ label, busy }: { label: string; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={m.send} disabled={pending}>
      {pending ? busy : label}
    </button>
  );
}

/** The answer, on the page itself (no pop-up): what, who, which mohalla, how many. */
/**
 * The mobile number: the country from a list (a scroll wheel on a phone),
 * then the rest typed any way. The phone itself says when it cannot be right.
 */
function PhoneField({ lang, saved }: { lang: MeetLang; saved: string | null }) {
  const w = MEET_WORDS[lang];
  const was = splitPhone(saved);
  const [iso, setIso] = useState(was?.iso ?? "IN");
  const numRef = useRef<HTMLInputElement>(null);
  const code = dialOf(iso)?.[2] ?? "91";
  const check = (cc: string) => {
    const el = numRef.current;
    if (!el) return;
    el.setCustomValidity(!el.value.trim() || cleanPhone(cc, el.value) ? "" : w.phoneBad);
  };
  return (
    <div className={m.field}>
      <label className={m.fieldLabel} htmlFor="meet-phone">
        {w.phone}
      </label>
      <div className={m.phone}>
        <span className={m.cc}>
          <span className={m.ccFace} aria-hidden="true">
            {flag(iso)} +{code}
            <i>▾</i>
          </span>
          <select
            name="cc"
            aria-label={w.cc}
            autoComplete="tel-country-code"
            value={iso}
            onChange={(e) => {
              setIso(e.target.value);
              check(e.target.value);
            }}
          >
            <optgroup label={w.ccTop}>
              {DIAL_TOP.map(([i, n, c]) => (
                <option key={`t-${i}`} value={i}>
                  {flag(i)} {n} +{c}
                </option>
              ))}
            </optgroup>
            <optgroup label={w.ccAll}>
              {DIAL_ALL.map(([i, n, c]) => (
                <option key={`a-${i}`} value={i}>
                  {flag(i)} {n} +{c}
                </option>
              ))}
            </optgroup>
          </select>
        </span>
        <input
          ref={numRef}
          id="meet-phone"
          className={m.input}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required
          maxLength={30}
          defaultValue={was?.rest ?? ""}
          placeholder={w.phonePh}
          onInput={() => check(iso)}
          onBlur={() => check(iso)}
        />
      </div>
      <span className={m.phoneNote}>{w.phoneNote}</span>
    </div>
  );
}

export function AnswerForm({
  lang,
  action,
  mine,
}: {
  lang: MeetLang;
  action: (data: FormData) => void | Promise<void>;
  mine: { answer: A; name: string; mohalla: M; people: number; phone: string | null } | null;
}) {
  const w = MEET_WORDS[lang];
  const [answer, setAnswer] = useState<A | null>(mine?.answer ?? null);
  const [people, setPeople] = useState(mine?.people ?? 1);
  const nameRef = useRef<HTMLInputElement>(null);
  const counts = answer === "in" || answer === "online";
  return (
    <form action={action} className={m.form}>
      <input type="hidden" name="lang" value={lang} />
      <fieldset style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
        <legend style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          {w.askTitle}
        </legend>
        <div className={m.choices}>
          {ANSWERS.map((a) => (
            <div key={a} className={m.choice} data-a={a}>
              <input
                type="radio"
                id={`ans-${a}`}
                name="answer"
                value={a}
                required
                checked={answer === a}
                onChange={() => {
                  setAnswer(a);
                  // straight on to the name, so the next step is never hidden
                  if (!nameRef.current?.value) window.setTimeout(() => nameRef.current?.focus({ preventScroll: false }), 60);
                }}
              />
              <label htmlFor={`ans-${a}`}>
                <i aria-hidden="true">{w.answers[a].icon}</i>
                <b>{w.answers[a].label}</b>
                <span>{w.answers[a].line}</span>
              </label>
            </div>
          ))}
        </div>
      </fieldset>

      <label className={m.field}>
        <span className={m.fieldLabel}>{w.name}</span>
        <input
          ref={nameRef}
          className={m.input}
          name="name"
          required
          minLength={2}
          maxLength={40}
          autoComplete="name"
          defaultValue={mine?.name ?? ""}
          placeholder={w.namePh}
        />
      </label>

      <PhoneField lang={lang} saved={mine?.phone ?? null} />

      <fieldset className={m.field} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
        <legend className={m.fieldLabel} style={{ padding: 0, marginBottom: 8 }}>
          {w.mohalla}
        </legend>
        <div className={m.chips}>
          {MOHALLAS.map((x) => (
            <span key={x} className={m.chip}>
              <input type="radio" id={`moh-${x}`} name="mohalla" value={x} required defaultChecked={mine?.mohalla === x} />
              <label htmlFor={`moh-${x}`}>{w.mohallas[x]}</label>
            </span>
          ))}
        </div>
      </fieldset>

      {counts && (
        <div className={m.field}>
          <span className={m.fieldLabel}>
            {w.howMany} <span style={{ fontWeight: 400, color: "var(--chalk-3)" }}>· {w.howManyLine}</span>
          </span>
          <div className={m.stepper}>
            <button type="button" aria-label={w.fewer} disabled={people <= 1} onClick={() => setPeople((n) => Math.max(1, n - 1))}>
              −
            </button>
            <output aria-live="polite">{w.people(people)}</output>
            <button type="button" aria-label={w.more} disabled={people >= 10} onClick={() => setPeople((n) => Math.min(10, n + 1))}>
              +
            </button>
          </div>
        </div>
      )}
      <input type="hidden" name="people" value={counts ? people : 1} />
      {/* left empty by people; filled only by robots */}
      <label className={m.trap} aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <SendButton label={mine ? w.change : w.send} busy={w.sending} />
    </form>
  );
}

/** Send the meeting on to a group, or copy its link. */
export function ShareMeet({ lang, path, title, when }: { lang: MeetLang; path: string; title: string; when: string }) {
  const w = MEET_WORDS[lang];
  const [url, setUrl] = useState(path);
  const [copied, setCopied] = useState(false);
  useEffect(() => setUrl(window.location.origin + path), [path]);
  return (
    <>
      <a
        className={`${m.btn} ${m.wa}`}
        data-no-greeting=""
        href={`https://wa.me/?text=${encodeURIComponent(`${w.shareText(title, when)}\n${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {w.share}
      </a>
      <button
        type="button"
        className={m.btn}
        onClick={() =>
          navigator.clipboard?.writeText(url).then(
            () => setCopied(true),
            () => setCopied(false),
          )
        }
      >
        {copied ? w.copied : w.copy}
      </button>
    </>
  );
}

export interface HostReply {
  id: number;
  name: string;
  mohalla: M;
  answer: A;
  people: number;
  phone: string | null;
}

type HostApi = {
  load: (slug: string, key: string) => Promise<{ ok: false } | { ok: true; online: string | null; replies: HostReply[] }>;
  setOnline: (slug: string, key: string, url: string) => Promise<{ ok: boolean; why?: string }>;
  remove: (slug: string, key: string, id: number) => Promise<{ ok: boolean }>;
};

/** The organiser's page: the key comes from the link's # part, which never reaches a server log. */
export function HostPanel({ lang, slug, title, api }: { lang: MeetLang; slug: string; title: string; api: HostApi }) {
  const w = MEET_WORDS[lang];
  const [key, setKey] = useState<string | null>(null);
  const [state, setState] = useState<"wait" | "nokey" | "bad" | "ok">("wait");
  const [online, setOnlineUrl] = useState("");
  const [replies, setReplies] = useState<HostReply[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const reload = async (k: string) => {
    const r = await api.load(slug, k);
    if (!r.ok) return setState("bad");
    setState("ok");
    setOnlineUrl(r.online ?? "");
    setReplies(r.replies);
  };

  useEffect(() => {
    const k = decodeURIComponent(window.location.hash.slice(1));
    if (!k) return setState("nokey");
    setKey(k);
    reload(k).catch(() => setState("bad"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "wait") return <p className={m.note}>{w.host.loading}</p>;
  if (state === "nokey") return <p className={`${m.msg} ${m.msgBad}`}>{w.host.noKey}</p>;
  if (state === "bad" || !key) return <p className={`${m.msg} ${m.msgBad}`}>{w.host.badKey}</p>;

  const list = () =>
    [
      title,
      "",
      ...ANSWERS.flatMap((a) => {
        const rs = replies.filter((r) => r.answer === a);
        if (!rs.length) return [];
        const heads = rs.reduce((n, r) => n + r.people, 0);
        return [
          `*${w.groups[a]}* (${a === "in" || a === "online" ? heads : rs.length})`,
          ...rs.map((r, i) => `${i + 1}. ${r.name} · ${w.mohallas[r.mohalla]}${r.people > 1 ? ` · ${w.people(r.people)}` : ""}`),
          "",
        ];
      }),
    ].join("\n");

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <form
        className={m.form}
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await api.setOnline(slug, key, online);
          setMsg(r.ok ? { ok: true, text: w.host.onlineSaved } : { ok: false, text: w.host.onlineBad });
        }}
      >
        <label className={m.field}>
          <span className={m.fieldLabel}>{w.host.onlineLabel}</span>
          <input className={m.input} type="url" inputMode="url" value={online} onChange={(e) => setOnlineUrl(e.target.value)} placeholder={w.host.onlinePh} />
        </label>
        <div className={m.actions}>
          <button type="submit" className={m.send}>
            {w.host.onlineSave}
          </button>
          <button
            type="button"
            className={m.btn}
            onClick={async () => {
              setOnlineUrl("");
              const r = await api.setOnline(slug, key, "");
              setMsg(r.ok ? { ok: true, text: w.host.onlineSaved } : { ok: false, text: w.host.onlineBad });
            }}
          >
            {w.host.onlineClear}
          </button>
        </div>
        {msg && <p className={`${m.msg} ${msg.ok ? m.msgOk : m.msgBad}`}>{msg.text}</p>}
      </form>

      <div>
        <h2 className={`${m.h2} ${m.display}`}>
          {w.host.list} ({replies.length})
        </h2>
        <button
          type="button"
          className={`${m.btn} ${m.wa}`}
          style={{ width: "100%", marginBottom: 12 }}
          onClick={() =>
            navigator.clipboard?.writeText(list()).then(
              () => setCopied(true),
              () => setCopied(false),
            )
          }
        >
          {copied ? w.host.copiedList : w.host.copyList}
        </button>
        {replies.map((r) => (
          <div key={r.id} className={m.hostRow}>
            <span>
              <b>{r.name}</b>{" "}
              <small>
                · {w.mohallas[r.mohalla]} · {w.groups[r.answer]}
                {r.people > 1 ? ` · ${w.people(r.people)}` : ""}
              </small>
              {r.phone ? (
                <span className={m.hostPhone}>
                  <span dir="ltr">{r.phone}</span>
                  <a href={`tel:${r.phone.replace(/\s/g, "")}`}>{w.host.call}</a>
                  <a href={`https://wa.me/${r.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" data-no-greeting="">
                    {w.host.whatsapp}
                  </a>
                </span>
              ) : (
                <span className={m.hostPhone}>{w.host.noPhone}</span>
              )}
            </span>
            <button
              type="button"
              className={m.remove}
              onClick={async () => {
                if (!window.confirm(w.host.removeAsk(r.name))) return;
                await api.remove(slug, key, r.id);
                await reload(key);
              }}
            >
              {w.host.remove}
            </button>
          </div>
        ))}
      </div>
      <a className={m.btn} href={`/meet/${slug}${lang === "en" ? "?l=en" : ""}`}>
        {w.host.open}
      </a>
    </div>
  );
}
