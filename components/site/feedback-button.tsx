"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { CountryPhone } from "@/components/erp/country-phone";
import { PHONE_WORDS } from "@/lib/i18n/phone";
import { FEEDBACK } from "@/lib/i18n/feedback";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { sendLike, sendNote } from "@/app/(site)/feedback/actions";
import l from "@/components/live/shell.module.css";
import d from "@/components/site/door.module.css";
import f from "./feedback.module.css";

/** One like a phone, remembered on the phone. */
const LIKED = "pewe_liked";

/**
 * The thumbs-up in the top bar: a sheet with one big "I like it" button and,
 * under it, a note for the website team (what to fix or add). A note is a
 * ticket in the control room; the mobile is only for those who want a reply.
 */
export function FeedbackButton({ lang, closeLabel }: { lang: Lang; closeLabel: string }) {
  const t = FEEDBACK[lang];
  const box = useRef<HTMLDialogElement>(null);
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [liked, setLiked] = useState(false);
  const [pop, setPop] = useState(false);
  useEffect(() => {
    try {
      setLiked(localStorage.getItem(LIKED) === "1");
    } catch {}
  }, []);
  const like = () => {
    if (liked) return;
    setLiked(true);
    setPop(true);
    try {
      localStorage.setItem(LIKED, "1");
    } catch {}
    startTransition(() => {
      sendLike(path, lang).catch(() => {});
    });
  };
  return (
    <>
      <button
        type="button"
        className={l.iconBtn}
        onClick={() => {
          setOpen(true);
          box.current?.showModal();
        }}
        aria-haspopup="dialog"
        aria-label={t.button}
        title={t.button}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M7.5 10.5v9.5H4v-9.5h3.5Z" />
          <path d="M7.5 10.5 11.4 3.6c1.5 0 2.6 1.3 2.3 2.8l-.6 3.1h5.2a2 2 0 0 1 2 2.4l-1.3 6.4a2 2 0 0 1-2 1.7H7.5" />
        </svg>
      </button>
      <dialog
        ref={box}
        className={`${l.sheet} ${f.sheet}`}
        aria-labelledby="live-feedback-h"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === box.current) box.current?.close();
        }}
        lang={HTML_LANG[lang]}
        dir={RTL[lang] ? "rtl" : undefined}
      >
        <div className={l.sheetIn}>
          <div className={l.sheetHead}>
            <h2 id="live-feedback-h">{t.title}</h2>
            <button type="button" className={`${l.iconBtn} ${l.close}`} onClick={() => box.current?.close()} aria-label={closeLabel}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <p className={f.lead}>{t.lead}</p>
          <button type="button" className={`${f.like} ${liked ? f.liked : ""} ${pop ? f.pop : ""}`} onClick={like} aria-pressed={liked}>
            <span className={f.thumb} aria-hidden="true">
              👍
            </span>
            <span>{liked ? t.liked : t.like}</span>
          </button>
          {liked && (
            <p className={f.likedNote} role="status">
              {t.likedNote}
            </p>
          )}
          {open && (
            <div className={`${d.plate} ${f.note}`}>
              <ErpForm action={sendNote} className={d.form} resetOnDone checkText={t.check} failText={t.fail}>
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="page" value={path} />
                <Field label={t.noteLabel} hint={t.noteHint} name="note">
                  <textarea name="note" rows={4} maxLength={2000} />
                </Field>
                <Field label={t.name} hint={t.nameHint} name="name">
                  <input name="name" autoComplete="name" maxLength={60} />
                </Field>
                <Field label={t.mobile} hint={t.mobileHint} name="phone">
                  <CountryPhone words={PHONE_WORDS[lang]} />
                </Field>
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: "absolute", insetInlineStart: 0, width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", opacity: 0, pointerEvents: "none" }}
                />
                <Submit busy={t.sending}>{t.send}</Submit>
              </ErpForm>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
