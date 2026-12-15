"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/lang";
import { GROUP_WORDS } from "@/lib/khatam-groups";
import { ThingIcon } from "./thing-icon";
import s from "./quran-hub.module.css";

type Mine = { code: string; name: string; round: number; done: number; finished: number };

/**
 * Khatam groups, on the Quran page under the village Khatam: make one (a
 * name, then its own page and link to share), and the groups this phone made
 * or reads in, each a tap away.
 */
export function KhatamGroups({ lang }: { lang: Lang }) {
  const w = GROUP_WORDS[lang];
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [mine, setMine] = useState<Mine[]>([]);

  useEffect(() => {
    let gone = false;
    fetch("/api/khatam/g", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((v: { groups?: Mine[] } | null) => !gone && v?.groups && setMine(v.groups))
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, []);

  const make = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      const r = await fetch("/api/khatam/g", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
      const v = (await r.json()) as { ok: boolean; code?: string; why?: "bad" | "slow" };
      if (v.ok && v.code) {
        window.location.assign(`/quran/g/${v.code}${lang === "en" ? "" : `?lang=${lang}`}`);
        return;
      }
      setNote(v.why === "slow" ? w.slow : w.bad);
    } catch {
      setNote(w.net);
    }
    setBusy(false);
  };

  return (
    <div className={`${s.khatam} ${s.khatamFull} ${s.groups}`} id="groups">
      <p className={s.khatamTitle}>
        <b>
          <ThingIcon name="khatam" size={20} />
          {w.title}
        </b>
      </p>
      <p className={s.groupLine}>{w.line}</p>
      <form className={s.groupForm} onSubmit={make}>
        <label htmlFor="khatam-group-name">{w.nameLabel}</label>
        <div>
          <input id="khatam-group-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={w.namePh} maxLength={60} minLength={2} required dir="auto" autoComplete="off" />
          <button type="submit" className={s.take} disabled={busy || name.trim().length < 2} aria-busy={busy}>
            {busy ? w.making : w.make}
          </button>
        </div>
      </form>
      {note && (
        <p className={s.khatamNote} role="status">
          {note}
        </p>
      )}
      {mine.length > 0 && (
        <>
          <p className={s.groupMineH}>{w.yours}</p>
          <ul className={s.groupMine}>
            {mine.map((g) => (
              <li key={g.code}>
                <Go href={`/quran/g/${g.code}${lang === "en" ? "" : `?lang=${lang}`}`}>
                  <b dir="auto">{g.name}</b>
                  <span dir="ltr">{g.done}/30</span>
                </Go>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** On a group's own page: send its link on WhatsApp, or copy it. */
export function GroupShare({ lang, name, url }: { lang: Lang; name: string; url: string }) {
  const w = GROUP_WORDS[lang];
  const [copied, setCopied] = useState(false);
  const text = w.invite(name, url);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {}
  };
  return (
    <div className={s.groupShare}>
      <a className={s.take} href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
        {w.share}
      </a>
      <button type="button" className={s.groupCopy} onClick={copy} aria-live="polite">
        {copied ? w.copied : w.copy}
      </button>
    </div>
  );
}
