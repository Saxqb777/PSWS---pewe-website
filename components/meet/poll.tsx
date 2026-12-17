"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { MEET_WORDS, type MeetLang } from "@/lib/i18n/meet";
import { POLL_WORDS } from "@/lib/i18n/meet-poll";
import { PhoneField } from "./live";
import m from "./meet.module.css";
import q from "./poll.module.css";

type M = "varcha" | "madhla" | "sheri" | "bahar";
const MOHALLAS: M[] = ["varcha", "madhla", "sheri", "bahar"];

export interface DayView {
  date: string;
  dd: string;
  mon: string;
  day: string;
}

function SendButton({ label, busy }: { label: string; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={m.send} disabled={pending}>
      {pending ? busy : label}
    </button>
  );
}

/** The answer, on the page itself: every day they can come, then who and which mohalla. */
export function PollForm({
  lang,
  days,
  action,
  mine,
}: {
  lang: MeetLang;
  days: DayView[];
  action: (data: FormData) => void | Promise<void>;
  mine: { name: string; mohalla: M; dates: string[]; phone: string | null } | null;
}) {
  const w = MEET_WORDS[lang];
  const t = POLL_WORDS[lang];
  const [picked, setPicked] = useState<string[]>(mine?.dates ?? []);
  const [missing, setMissing] = useState(false);
  const firstRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  // the phone's own check: at least one day, before anything is sent
  useEffect(() => {
    firstRef.current?.setCustomValidity(picked.length ? "" : t.errors.bad);
    if (picked.length) setMissing(false);
  }, [picked, t.errors.bad]);

  return (
    <form action={action} className={m.form} onInvalid={() => setMissing(picked.length === 0)}>
      <input type="hidden" name="lang" value={lang} />
      <fieldset style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
        <legend style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t.askTitle}</legend>
        <div className={q.days} data-missing={missing ? "1" : undefined}>
          {days.map((d, i) => (
            <div key={d.date} className={q.dayPick}>
              <input
                ref={i === 0 ? firstRef : undefined}
                type="checkbox"
                id={`day-${d.date}`}
                name="dates"
                value={d.date}
                checked={picked.includes(d.date)}
                onChange={(e) => {
                  const on = e.target.checked;
                  setPicked((was) => (on ? [...was, d.date] : was.filter((x) => x !== d.date)));
                  if (on && !nameRef.current?.value) window.setTimeout(() => nameRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 60);
                }}
              />
              <label htmlFor={`day-${d.date}`}>
                <span className={q.pickDd}>{d.dd}</span>
                <span className={q.pickMon}>{d.mon}</span>
                <span className={q.pickDay}>{d.day}</span>
                <span className={q.tick} aria-hidden="true">
                  ✓
                </span>
                <span className={q.pickYes}>{t.canCome}</span>
              </label>
            </div>
          ))}
        </div>
        {missing && <p className={`${m.msg} ${m.msgBad}`} style={{ marginTop: 10 }}>{t.errors.bad}</p>}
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

      {/* left empty by people; filled only by robots */}
      <label className={m.trap} aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <SendButton label={mine ? t.change : t.send} busy={w.sending} />
    </form>
  );
}

export interface PollHostReply {
  id: number;
  name: string;
  mohalla: M;
  dates: string[];
  phone: string | null;
}

type PollHostApi = {
  load: (key: string) => Promise<{ ok: false } | { ok: true; replies: PollHostReply[] }>;
  remove: (key: string, id: number) => Promise<{ ok: boolean }>;
};

/** The organiser's page for the poll: every answer with its number, a list for WhatsApp, and taking down a wrong one. */
export function PollHost({ lang, title, days, page, api }: { lang: MeetLang; title: string; days: DayView[]; page: string; api: PollHostApi }) {
  const w = MEET_WORDS[lang];
  const t = POLL_WORDS[lang];
  const [key, setKey] = useState<string | null>(null);
  const [state, setState] = useState<"wait" | "nokey" | "bad" | "ok">("wait");
  const [replies, setReplies] = useState<PollHostReply[]>([]);
  const [copied, setCopied] = useState(false);

  const reload = async (k: string) => {
    const r = await api.load(k);
    if (!r.ok) return setState("bad");
    setState("ok");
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

  const label = (date: string) => {
    const d = days.find((x) => x.date === date);
    return d ? `${d.dd} Dec` : date;
  };
  const list = () =>
    [
      title,
      "",
      ...days.flatMap((d) => {
        const rs = replies.filter((r) => r.dates.includes(d.date));
        return [`*${d.dd} Dec · ${d.day}* (${rs.length})`, ...rs.map((r, i) => `${i + 1}. ${r.name} · ${w.mohallas[r.mohalla]}`), ""];
      }),
    ].join("\n");

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <div className={m.tiles} style={{ gridTemplateColumns: `repeat(${days.length}, 1fr)` }}>
        {days.map((d) => (
          <div key={d.date} className={m.tile} data-a="in">
            <b>{replies.filter((r) => r.dates.includes(d.date)).length}</b>
            <span>
              {d.dd} Dec · {d.day}
            </span>
          </div>
        ))}
      </div>
      <div>
        <h2 className={`${m.h2} ${m.display}`}>
          {t.host.list} ({replies.length})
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
          {copied ? t.host.copiedList : t.host.copyList}
        </button>
        {replies.map((r) => (
          <div key={r.id} className={m.hostRow}>
            <span>
              <b>{r.name}</b>{" "}
              <small>
                · {w.mohallas[r.mohalla]} · {r.dates.map(label).join(", ")}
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
                await api.remove(key, r.id);
                await reload(key);
              }}
            >
              {w.host.remove}
            </button>
          </div>
        ))}
      </div>
      <Go className={m.btn} href={page}>
        {t.host.open}
      </Go>
    </div>
  );
}
