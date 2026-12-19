"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, useState } from "react";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { LIVE_URL } from "@/lib/site";
import { WaMark, waText } from "./share-wa";
import { VAN_WORDS } from "@/lib/i18n/van-card";
import v from "./van-card.module.css";

/**
 * A driver's visiting card: the picture (drawn by the site from his listing),
 * then Save and Send. On a phone, Send hands the picture itself to WhatsApp;
 * elsewhere it sends the card's link, which WhatsApp shows with the picture.
 */
export function VanCardBlock({ lang, id, name, link = true }: { lang: Lang; id: number; name: string; link?: boolean }) {
  const w = VAN_WORDS[lang];
  const img = `/transport/card/${id}/image`;
  const page = `/transport/card/${id}`;
  const [busy, setBusy] = useState(false);

  const block = useRef<HTMLDivElement>(null);
  /**
   * The picture as a file, fetched ahead of the tap. A phone lets a page hand
   * over a file only during a tap, with nothing waited for first: so it is
   * fetched when the card comes on the screen, and the tap only sends it.
   */
  const made = useRef<File | null>(null);
  /** fetched after a tap that came too early: a second button sends it */
  const [late, setLate] = useState(false);
  /** the phone would not take the picture: a plain link to it instead */
  const [open, setOpen] = useState(false);

  const fetchNow = useRef(async (): Promise<File> => {
    if (made.current) return made.current;
    const res = await fetch(img);
    if (!res.ok) throw new Error(String(res.status));
    const file = new File([await res.blob()], `${name.replace(/[^A-Za-z0-9]+/g, "-")}-card.png`, { type: "image/png" });
    made.current = file;
    return file;
  });

  useEffect(() => {
    const el = block.current;
    // only a phone that can hand a file on needs it
    if (!el || !navigator.canShare || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((seen) => {
      if (!seen.some((x) => x.isIntersecting)) return;
      io.disconnect();
      void fetchNow.current().catch(() => null);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** Hand the picture to WhatsApp in the same tap; where no file can be handed on, the card's link. */
  const hand = (file: File | null) => {
    let can = false;
    try {
      can = !!file && !!navigator.share && !!navigator.canShare?.({ files: [file] });
    } catch {
      can = false;
    }
    if (!can || !file) {
      window.open(waText(name, page), "_blank", "noopener,noreferrer");
      return;
    }
    let going: Promise<void>;
    try {
      going = navigator.share({ files: [file], text: `${name} · ${LIVE_URL}${page}` });
    } catch (e) {
      going = Promise.reject(e);
    }
    going.then(
      () => setLate(false),
      (e: unknown) => {
        // the person closed the share sheet: nothing more to do
        if (e instanceof DOMException && e.name === "AbortError") return;
        // the phone refused: the picture in a new tab, to keep or send from there; a link when that is stopped too
        if (!window.open(img, "_blank")) setOpen(true);
      },
    );
  };

  const send = () => {
    setOpen(false);
    // a computer: the card's link on WhatsApp, at once
    if (!navigator.canShare || made.current) return hand(made.current);
    // tapped before the picture came: fetch it, then a second button sends it
    setBusy(true);
    fetchNow
      .current()
      .then(
        () => setLate(true),
        () => setOpen(true),
      )
      .finally(() => setBusy(false));
  };

  return (
    <div ref={block} className={v.block} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <p className={v.title}>{w.title}</p>
      {link ? (
        <Go href={page} className={v.pic} aria-label={`${w.open}: ${name}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={w.alt(name)} width={1050} height={600} loading="lazy" decoding="async" />
        </Go>
      ) : (
        <div className={v.pic}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={w.alt(name)} width={1050} height={600} decoding="async" />
        </div>
      )}
      <div className={v.actions}>
        <a className={v.save} href={`${img}?download=1`} download>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          {w.save}
        </a>
        <button type="button" className={v.send} onClick={send} disabled={busy}>
          <WaMark size={19} />
          {w.send}
        </button>
      </div>
      {late && (
        <button type="button" className={v.send} style={{ width: "100%", marginTop: 8 }} onClick={send} lang="en" dir="ltr">
          <WaMark size={19} />
          Picture ready: tap to send
        </button>
      )}
      {open && (
        <a className={v.save} style={{ width: "100%", marginTop: 8 }} href={img} target="_blank" rel="noopener" lang="en" dir="ltr">
          Open the picture
        </a>
      )}
    </div>
  );
}
