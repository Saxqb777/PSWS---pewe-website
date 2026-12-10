"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { CHAT } from "@/lib/i18n/chat";
import { WADIS, wadiName } from "@/lib/wadis";
import type { ChatMessage } from "@/lib/erp/chat";
import { PALETTE } from "@/lib/palette";
import s from "./pewe-chat.module.css";

type Me = { name: string; wadi: string };
type Failed = { key: number; body: string; why: keyof (typeof CHAT)["en"]["why"] };
const ME_KEY = "pewe_chat_me";
const EVERY = 6000;

function loadMe(): Me | null {
  try {
    const v = JSON.parse(localStorage.getItem(ME_KEY) ?? "null");
    return v && typeof v.name === "string" && typeof v.wadi === "string" ? v : null;
  } catch {
    return null;
  }
}

/** A soft colour for a name's first letter, the same every time for the same name.
 *  Six that stay apart and keep white letters readable (6:1 or more): no green, no wine. */
const TONES = [PALETTE.lead, PALETTE.goldInk, PALETTE.ink2, PALETTE.ink3, "#2f5d7a", "#5d4a7a"];
const toneOf = (name: string) => TONES[[...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % TONES.length];

/**
 * The Pewe chat: one open room. Anyone reads; to write, a name and a wadi
 * once (the phone keeps them). New messages come in by themselves while the
 * page is open. A message that is stopped stays only on the writer's own
 * screen, with a gentle note.
 */
export function PeweChat({ lang, first, firstMod }: { lang: Lang; first: ChatMessage[]; firstMod: boolean }) {
  const t = CHAT[lang];
  const id = useId();
  const [messages, setMessages] = useState<ChatMessage[]>(first);
  const [mod, setMod] = useState(firstMod);
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState<Failed[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [reported, setReported] = useState<number[]>([]);
  const [behind, setBehind] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true);
  const lastId = useRef(first.at(-1)?.id ?? 0);

  useEffect(() => {
    setMe(loadMe());
    setReady(true);
  }, []);

  const pull = useCallback(async () => {
    try {
      const r = await fetch("/api/chat", { cache: "no-store" });
      if (!r.ok) return;
      const j = (await r.json()) as { messages: ChatMessage[]; mod: boolean };
      setMessages(j.messages);
      setMod(j.mod);
    } catch {}
  }, []);

  // new messages while the page is open; resting while it is in the background
  useEffect(() => {
    pull();
    let timer = window.setInterval(() => document.visibilityState === "visible" && pull(), EVERY);
    const back = () => {
      if (document.visibilityState !== "visible") return;
      pull();
      window.clearInterval(timer);
      timer = window.setInterval(() => document.visibilityState === "visible" && pull(), EVERY);
    };
    document.addEventListener("visibilitychange", back);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", back);
    };
  }, [pull]);

  // stay at the newest message unless the reader has scrolled up to read older ones
  useLayoutEffect(() => {
    const el = log.current;
    if (!el) return;
    const newest = messages.at(-1)?.id ?? 0;
    const grew = newest > lastId.current;
    lastId.current = newest;
    if (atEnd.current || messages.at(-1)?.mine) {
      el.scrollTop = el.scrollHeight;
      setBehind(false);
    } else if (grew) setBehind(true);
  }, [messages, failed]);

  const onScroll = () => {
    const el = log.current;
    if (!el) return;
    atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    if (atEnd.current) setBehind(false);
  };
  const toEnd = () => {
    const el = log.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!me || sending) return;
    const body = draft.trim();
    if (!body) return setNote(t.why.short);
    setSending(true);
    setNote(null);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: me.name, wadi: me.wadi, body }) });
      const j = (await r.json().catch(() => ({ ok: false, why: "net" }))) as { ok: boolean; why?: Failed["why"] };
      if (j.ok) {
        setDraft("");
        atEnd.current = true;
        await pull();
      } else if (j.why === "words" || j.why === "rules") {
        // stopped: it stays on this screen only, marked as not sent
        setFailed((f) => [...f, { key: Date.now(), body, why: j.why! }]);
        setDraft("");
        atEnd.current = true;
      } else setNote(t.why[j.why ?? "net"] ?? t.why.net);
    } catch {
      setNote(t.why.net);
    } finally {
      setSending(false);
    }
  }

  async function report(m: ChatMessage) {
    setReported((r) => [...r, m.id]);
    try {
      await fetch("/api/chat/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: m.id }) });
    } catch {}
  }

  async function moderate(m: ChatMessage, action: "show" | "remove" | "mute1" | "mute7" | "muteAll") {
    if (action !== "show" && !window.confirm(`${t.mod.sure}\n\n${m.name}: ${m.body.slice(0, 120)}`)) return;
    try {
      await fetch("/api/chat/mod", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: m.id, action }) });
    } catch {}
    pull();
  }

  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  // India time on the server and in the phone alike, so the first paint and the page agree
  const day = new Intl.DateTimeFormat(HTML_LANG[lang], { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  const time = new Intl.DateTimeFormat(HTML_LANG[lang], { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const ymd = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Kolkata" });
  const dayOf = (iso: string) => ymd.format(new Date(iso));
  const today = ymd.format(new Date());
  const yesterday = ymd.format(new Date(Date.now() - 86400000));
  const dayName = (iso: string) => (dayOf(iso) === today ? t.today : dayOf(iso) === yesterday ? t.yesterday : day.format(new Date(iso)));
  const wadiOf = (w: string | null) => (w === "out" ? t.wadiOther : w ? wadiName(w, lang) : null);

  return (
    <div className={s.room} {...say} data-tour="chat">
      {mod && <p className={s.modNote}>{t.mod.note}</p>}
      <div className={s.logWrap}>
        <div ref={log} className={s.log} role="log" aria-label={t.title + " " + t.titleEm} onScroll={onScroll} tabIndex={0}>
          {messages.length === 0 && failed.length === 0 && <p className={s.empty}>{t.empty}</p>}
          {messages.map((m, i) => {
            const newDay = i === 0 || dayOf(messages[i - 1].at) !== dayOf(m.at);
            const sameAsBefore = !newDay && i > 0 && messages[i - 1].name === m.name && messages[i - 1].mine === m.mine;
            const where = wadiOf(m.wadi);
            return (
              <div key={m.id} className={s.item}>
                {newDay && (
                  <p className={s.day}>
                    <span>{dayName(m.at)}</span>
                  </p>
                )}
                <article className={`${s.msg} ${m.mine ? s.mine : ""} ${m.hidden ? s.hidden : ""} ${sameAsBefore ? s.follow : ""}`}>
                  {!m.mine && !sameAsBefore && (
                    <span className={s.face} style={{ background: toneOf(m.name) }} aria-hidden="true">
                      {[...m.name][0]?.toUpperCase()}
                    </span>
                  )}
                  <div className={s.bubble}>
                    {!sameAsBefore && (
                      <p className={s.who}>
                        <b dir="auto">{m.mine ? t.you : m.name}</b>
                        {where && <span className={s.wadi}>{where}</span>}
                      </p>
                    )}
                    <p className={s.body} dir="auto">
                      {m.body}
                    </p>
                    <p className={s.meta}>
                      <time dateTime={m.at}>{time.format(new Date(m.at))}</time>
                      {m.hidden && <span className={s.hiddenNote}>{m.mine ? t.hiddenMine : t.hiddenMod}</span>}
                      {!m.mine && !mod && (reported.includes(m.id) ? <span className={s.done}>{t.reported}</span> : (
                        <button type="button" className={s.report} onClick={() => report(m)}>
                          {t.report}
                        </button>
                      ))}
                      {/* a moderator's tools stay folded until a message needs them; a hidden one shows them at once */}
                      {mod && !m.hidden && (
                        <button type="button" className={s.report} aria-expanded={open === m.id} onClick={() => setOpen(open === m.id ? null : m.id)}>
                          {t.mod.manage}
                        </button>
                      )}
                    </p>
                    {mod && (m.hidden || open === m.id) && (
                      <p className={s.mod}>
                        {m.hidden && (
                          <button type="button" onClick={() => moderate(m, "show")}>
                            {t.mod.show}
                          </button>
                        )}
                        <button type="button" onClick={() => moderate(m, "remove")}>
                          {t.mod.remove}
                        </button>
                        {!m.mine && (
                          <>
                            <button type="button" onClick={() => moderate(m, "mute1")}>
                              {t.mod.mute1}
                            </button>
                            <button type="button" onClick={() => moderate(m, "mute7")}>
                              {t.mod.mute7}
                            </button>
                            <button type="button" className={s.hard} onClick={() => moderate(m, "muteAll")}>
                              {t.mod.muteAll}
                            </button>
                          </>
                        )}
                      </p>
                    )}
                  </div>
                </article>
              </div>
            );
          })}
          {failed.map((f) => (
            <article key={f.key} className={`${s.msg} ${s.mine} ${s.failed}`}>
              <div className={s.bubble}>
                <p className={s.body} dir="auto">
                  {f.body}
                </p>
                <p className={s.meta}>
                  <span className={s.notSent}>{t.notSent}</span>
                </p>
                <p className={s.failNote}>{t.why[f.why]}</p>
              </div>
            </article>
          ))}
        </div>
        {behind && (
          <button type="button" className={s.newer} onClick={toEnd}>
            {t.newer} ↓
          </button>
        )}
      </div>

      {!ready ? null : me ? (
        <form className={s.write} onSubmit={send}>
          <p className={s.as}>
            <span>
              {me.name}
              {wadiOf(me.wadi) ? ` · ${wadiOf(me.wadi)}` : ""}
            </span>
            <button type="button" onClick={() => setMe(null)}>
              {t.change}
            </button>
          </p>
          <div className={s.line}>
            <label htmlFor={`${id}-body`} className={s.hide}>
              {t.write}
            </label>
            <textarea
              id={`${id}-body`}
              className={s.box}
              value={draft}
              rows={1}
              maxLength={500}
              placeholder={t.write}
              dir="auto"
              onChange={(e) => {
                setDraft(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
              }}
              onKeyDown={(e) => {
                // Enter sends on a computer; on a phone the button does
                if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(pointer: fine)").matches) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <button type="submit" className={s.send} disabled={sending}>
              {sending ? t.sending : t.send}
            </button>
          </div>
          {note && (
            <p className={s.note} role="status">
              {note}
            </p>
          )}
        </form>
      ) : (
        <Setup lang={lang} onDone={(m) => setMe(m)} />
      )}
    </div>
  );
}

/** Name and wadi, once; the phone keeps them. */
function Setup({ lang, onDone }: { lang: Lang; onDone: (m: Me) => void }) {
  const t = CHAT[lang];
  const id = useId();
  const before = loadMe();
  const [name, setName] = useState(before?.name ?? "");
  const [wadi, setWadi] = useState(before?.wadi ?? "");
  const [bad, setBad] = useState(false);

  function go(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim().replace(/\s+/g, " ");
    if (n.length < 2 || n.length > 40) return setBad(true);
    const m = { name: n, wadi };
    try {
      localStorage.setItem(ME_KEY, JSON.stringify(m));
    } catch {}
    onDone(m);
  }

  return (
    <form className={s.setup} onSubmit={go}>
      {/* the rules, right where someone starts to write; on a wide screen they sit beside the room instead */}
      <div className={s.setupRules}>
        <p className={s.setupTitle}>{t.rulesTitle}</p>
        <ol>
          {t.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </div>
      <div className={s.fields}>
        <label htmlFor={`${id}-name`}>
          <span>{t.name}</span>
          <input id={`${id}-name`} value={name} maxLength={40} autoComplete="name" dir="auto" onChange={(e) => (setName(e.target.value), setBad(false))} aria-invalid={bad || undefined} />
        </label>
        <label htmlFor={`${id}-wadi`}>
          <span>{t.wadi}</span>
          <select id={`${id}-wadi`} value={wadi} onChange={(e) => setWadi(e.target.value)}>
            <option value="">—</option>
            {WADIS.map((w) => (
              <option key={w.id} value={w.id}>
                {lang === "mr" || lang === "hi" ? w.mr : w.en}
              </option>
            ))}
            <option value="out">{t.wadiOther}</option>
          </select>
        </label>
      </div>
      {bad && <p className={s.note}>{t.why.name}</p>}
      <label className={s.agree}>
        <input type="checkbox" required />
        <span>{t.agree}</span>
      </label>
      <button type="submit" className={s.start}>
        {t.start}
      </button>
    </form>
  );
}
