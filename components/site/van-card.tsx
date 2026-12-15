"use client";

import { Go } from "@/components/site/go";
import { useState } from "react";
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

  const send = async () => {
    setBusy(true);
    try {
      const blob = await (await fetch(img)).blob();
      const file = new File([blob], `${name.replace(/[^A-Za-z0-9]+/g, "-")}-card.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${name} · ${LIVE_URL}${page}` });
        return;
      }
    } catch (e) {
      // the person closed the share sheet: nothing more to do
      if (e instanceof DOMException && e.name === "AbortError") return;
    } finally {
      setBusy(false);
    }
    window.open(waText(name, page), "_blank", "noopener,noreferrer");
  };

  return (
    <div className={v.block} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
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
    </div>
  );
}
