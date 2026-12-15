"use client";

import { useCallback, useEffect, useState } from "react";
import { board, joinByCode, leave, lookGroup, makeGroup, mine, share, startWalking } from "@/app/(site)/walk/actions";
import { WALK_GROUPS } from "@/lib/i18n/walk-groups";
import { dateIn, type Lang } from "@/lib/lang";
import { LIVE_URL } from "@/lib/site";
import { WaIcon } from "./contact-buttons";
import g from "./walk-groups.module.css";

type Period = "day" | "week" | "month" | "year";
type Board = NonNullable<Awaited<ReturnType<typeof board>>> & { period: Period };
type Mine = NonNullable<Awaited<ReturnType<typeof mine>>>;

const ME = "psws-walk-me";
const STEPS = "psws-walk-1";
const LOCALE: Record<Lang, string> = { en: "en-GB", hn: "en-GB", hi: "hi-IN-u-nu-latn", mr: "mr-IN-u-nu-latn", ur: "ur-IN-u-nu-latn", ar: "ar-u-nu-latn" };

const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const shift = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);
const n = (x: number) => x.toLocaleString("en-IN");

function readMe(): { token: string } | null {
  try {
    const v = JSON.parse(localStorage.getItem(ME) ?? "null");
    return v && typeof v.token === "string" ? v : null;
  } catch {
    return null;
  }
}

/** The phone's own steps for its last fourteen days, from the Walk counter. */
function lastDays(): Record<string, number> {
  try {
    const s = JSON.parse(localStorage.getItem(STEPS) ?? "null") as { days?: Record<string, number> } | null;
    const oldest = shift(todayIST(), -13);
    return Object.fromEntries(Object.entries(s?.days ?? {}).filter(([d]) => d >= oldest));
  } catch {
    return {};
  }
}

/** The stretch of days a board covers, with its dates written out. */
function stretch(lang: Lang, period: Period, from: string, to: string): string {
  if (period === "day") return dateIn(lang, from, { long: true });
  if (period === "week") return `${dateIn(lang, from, { year: false })} – ${dateIn(lang, to, { year: false })} ${to.slice(0, 4)}`;
  if (period === "month") return new Date(`${from}T00:00:00Z`).toLocaleDateString(LOCALE[lang], { timeZone: "UTC", month: "long", year: "numeric" });
  return from.slice(0, 4);
}

/** One step back or forward: a day, a week, a month or a year. */
function move(period: Period, anchor: string, by: -1 | 1): string {
  if (period === "day") return shift(anchor, by);
  if (period === "week") return shift(anchor, 7 * by);
  const [y, m] = anchor.split("-").map(Number);
  if (period === "month") return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 10);
  return `${y + by}-01-01`;
}

/**
 * Walking groups: start one or join with a code (or the link sent on
 * WhatsApp), then the group's board for today, the week, the month or the
 * year, with the dates written out and earlier ones a tap away. The phone
 * shares its steps after each walk.
 */
export function WalkGroups({ lang }: { lang: Lang }) {
  const w = WALK_GROUPS[lang];
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [me, setMe] = useState<Mine | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>("week");
  const [anchor, setAnchor] = useState(todayIST());
  const [b, setB] = useState<Board | null>(null);
  const [form, setForm] = useState<"none" | "make" | "join">("none");
  const [invite, setInvite] = useState<{ code: string; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadMine = useCallback(async (t: string) => {
    const m = await mine(t);
    setMe(m);
    setCode((c) => (m?.groups.some((x) => x.code === c) ? c : (m?.groups[0]?.code ?? null)));
  }, []);

  // who this phone is, and an invitation in the address
  useEffect(() => {
    const m = readMe();
    setToken(m?.token ?? null);
    setReady(true);
    const join = new URLSearchParams(window.location.search).get("join")?.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (join && join.length === 6)
      lookGroup(join).then((name) => {
        if (name) {
          setInvite({ code: join, name });
          setForm("join");
        }
      });
  }, []);

  // the steps go to the groups now, and after every walk
  useEffect(() => {
    if (!token) return;
    const send = () => share(token, lastDays()).then(() => loadMine(token));
    send();
    window.addEventListener("psws:walk", send);
    return () => window.removeEventListener("psws:walk", send);
  }, [token, loadMine]);

  useEffect(() => {
    if (!token || !code) return setB(null);
    let gone = false;
    // the board remembers which stretch it is for, so its dates are never written as another
    board(token, code, period, anchor).then((x) => !gone && setB(x ? { ...x, period } : null));
    return () => {
      gone = true;
    };
  }, [token, code, period, anchor, me]);

  const fail = (e: string) => setError(w.errors[e as keyof typeof w.errors] ?? w.errors.down);

  const submit = async (data: FormData) => {
    setError(null);
    setBusy(true);
    try {
      const groupName = String(data.get("group") ?? "");
      const joinCode = String(data.get("code") ?? invite?.code ?? "");
      if (!token) {
        const r = await startWalking(data.get("name"), form === "make" ? { make: groupName } : { join: joinCode });
        if ("error" in r) return fail(r.error);
        try {
          localStorage.setItem(ME, JSON.stringify({ token: r.token }));
        } catch {
          // kept for this visit only
        }
        // the group shows at once; its board follows
        setMe({ name: String(data.get("name") ?? ""), groups: [{ code: r.code, name: r.group, members: 1 }] });
        setToken(r.token);
        setCode(r.code);
      } else {
        const r = form === "make" ? await makeGroup(token, groupName) : await joinByCode(token, joinCode);
        if ("error" in r) return fail(r.error);
        setCode("code" in r ? r.code : joinCode.toUpperCase());
        await loadMine(token);
      }
      setForm("none");
      setInvite(null);
      // the invitation is used: the address goes back to plain /walk
      if (window.location.search.includes("join=")) window.history.replaceState(null, "", window.location.pathname);
    } finally {
      setBusy(false);
    }
  };

  if (!ready) return null;
  const group = me?.groups.find((x) => x.code === code) ?? null;
  const top = Math.max(1, ...(b?.rows.map((r) => r.steps) ?? [1]));
  const later = move(period, anchor, 1);
  // a later day, week, month or year only once it has begun
  const canLater = !!b && b.to < todayIST();
  const inviteHref = group
    ? `https://wa.me/?text=${encodeURIComponent(w.inviteMsg(group.name, group.code, `${LIVE_URL}/walk?join=${group.code}`))}`
    : "#";

  const theForm = form !== "none" && (
    <form
      className={g.form}
      onSubmit={(e) => {
        e.preventDefault();
        submit(new FormData(e.currentTarget));
      }}
    >
      {invite && <p className={g.invited}>{w.invited(invite.name)}</p>}
      {!token && (
        <label>
          <span>
            {w.yourName} <small>{w.yourNameHint}</small>
          </span>
          <input name="name" autoComplete="given-name" maxLength={40} required />
        </label>
      )}
      {form === "make" ? (
        <label>
          <span>
            {w.groupName} <small>{w.groupHint}</small>
          </span>
          <input name="group" autoComplete="off" maxLength={50} required />
        </label>
      ) : (
        !invite && (
          <label>
            <span>
              {w.code} <small>{w.codeHint}</small>
            </span>
            <input name="code" autoComplete="off" autoCapitalize="characters" maxLength={7} required className={g.codeInput} />
          </label>
        )
      )}
      {error && (
        <p className={g.error} role="alert">
          {error}
        </p>
      )}
      <div className={g.row}>
        <button type="submit" className={g.main} disabled={busy}>
          {busy ? w.working : form === "make" ? w.make : w.joinIt}
        </button>
        <button
          type="button"
          className={g.quiet}
          onClick={() => {
            setForm("none");
            setError(null);
            setInvite(null);
          }}
        >
          {w.back}
        </button>
      </div>
    </form>
  );

  return (
    <section className={g.groups} aria-labelledby="walk-together">
      <h2 id="walk-together" className={g.title}>
        {w.title}
      </h2>
      {!group && <p className={g.line}>{w.line}</p>}

      {me && me.groups.length > 1 && (
        <div className={g.tabs} role="group">
          {me.groups.map((x) => (
            <button key={x.code} type="button" aria-pressed={x.code === code} onClick={() => setCode(x.code)}>
              {x.name}
            </button>
          ))}
        </div>
      )}

      {group && !b && (
        <div className={g.board}>
          <div className={g.boardHead}>
            <p className={g.groupName}>{group.name}</p>
            <p className={g.small}>
              {w.members(group.members)} · {w.codeIs} <b className={g.code}>{group.code}</b>
            </p>
          </div>
          <p className={g.small}>{w.working}</p>
        </div>
      )}
      {group && b && (
        <div className={g.board}>
          <div className={g.boardHead}>
            <p className={g.groupName}>{group.name}</p>
            <p className={g.small}>
              {w.members(group.members)} · {w.codeIs} <b className={g.code}>{group.code}</b>
            </p>
          </div>
          <div className={g.periods} role="group">
            {(["day", "week", "month", "year"] as Period[]).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={p === period}
                onClick={() => {
                  setPeriod(p);
                  setAnchor(todayIST());
                }}
              >
                {w.periods[p]}
              </button>
            ))}
          </div>
          <div className={g.when}>
            <button type="button" onClick={() => setAnchor(move(period, anchor, -1))} aria-label={w.earlier}>
              ‹
            </button>
            <p>{stretch(lang, b.period, b.from, b.to)}</p>
            <button type="button" onClick={() => setAnchor(later)} disabled={!canLater} aria-label={w.later}>
              ›
            </button>
          </div>
          {b.rows.some((r) => r.steps > 0) ? (
            <ol className={g.rows}>
              {b.rows.map((r, i) => (
                <li key={`${r.name}-${i}`} className={r.me ? g.me : undefined}>
                  <span className={g.rank}>{r.steps > 0 ? i + 1 : "–"}</span>
                  <span className={g.who}>
                    <b>
                      {r.name}
                      {r.me && <small> · {w.you}</small>}
                    </b>
                    {period !== "day" && r.days > 0 && <small>{w.daysWalked(r.days)}</small>}
                    <span className={g.bar} aria-hidden="true">
                      <i style={{ width: `${Math.round((r.steps / top) * 100)}%` }} />
                    </span>
                  </span>
                  <span className={g.steps}>
                    {n(r.steps)} <small>{w.steps}</small>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className={g.empty}>{w.empty}</p>
          )}
          <p className={g.total}>
            {w.total}: <b>{n(b.rows.reduce((a, r) => a + r.steps, 0))}</b> {w.steps}
          </p>
          <div className={g.row}>
            <a className={g.wa} href={inviteHref} target="_blank" rel="noopener noreferrer">
              <WaIcon /> {w.invite}
            </a>
          </div>
          <p className={g.small}>{w.shared}</p>
        </div>
      )}

      {form === "none" ? (
        <div className={g.row}>
          <button type="button" className={group ? g.quiet : g.main} onClick={() => setForm("make")}>
            {group ? w.another : w.start}
          </button>
          <button type="button" className={g.quiet} onClick={() => setForm("join")}>
            {w.join}
          </button>
          {group && token && (
            <button
              type="button"
              className={g.link}
              onClick={async () => {
                if (!window.confirm(w.leaveSure)) return;
                await leave(token, group.code);
                setCode(null);
                await loadMine(token);
              }}
            >
              {w.leave}
            </button>
          )}
        </div>
      ) : (
        theForm
      )}
    </section>
  );
}
