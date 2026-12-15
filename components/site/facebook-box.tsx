"use client";

import { useEffect, useRef, useState } from "react";
import { FACEBOOK_URL, SOCIETY } from "@/lib/site";
import { FACEBOOK } from "@/lib/i18n/facebook";
import type { Lang } from "@/lib/lang";
import fb from "./facebook.module.css";

const HEIGHT = 640;

/** The Facebook icon, in the button's own colour. */
export function FacebookIcon({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
    </svg>
  );
}

/**
 * Facebook's own page box: the cover, the bio, the Follow button and the latest
 * posts, scrolling inside. It is sized to its column (Facebook draws it 180 to
 * 500 wide) and loads only when someone scrolls near it. Behind it sits our own
 * card with the bio in the reader's language, which is what shows if a phone
 * blocks Facebook.
 */
export function FacebookBox({ lang }: { lang: Lang }) {
  const t = FACEBOOK[lang];
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  // Facebook loads only when someone scrolls near the box: no data spent, and nothing from Facebook, for those who never do
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || near) return;
    const io = new IntersectionObserver((seen) => seen.some((x) => x.isIntersecting) && setNear(true), { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const w = Math.max(180, Math.min(500, Math.floor(el.clientWidth)));
      // only a real change (a turned phone), so Facebook is not loaded twice for a pixel
      setWidth((old) => (Math.abs(old - w) > 24 ? w : old));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const src =
    near && width > 0
      ? `https://www.facebook.com/plugins/page.php?${new URLSearchParams({
          href: FACEBOOK_URL,
          tabs: "timeline",
          width: String(width),
          height: String(HEIGHT),
          small_header: "false",
          adapt_container_width: "true",
          hide_cover: "false",
          show_facepile: "false",
        })}`
      : "";
  return (
    <div ref={box} className={fb.box} style={{ height: HEIGHT }}>
      <div className={fb.behind} dir={lang === "ur" || lang === "ar" ? "rtl" : undefined}>
        <img src="/images/psws-seal.jpg" alt="" width={72} height={72} />
        <b>{SOCIETY.name}</b>
        <p>{t.bio}</p>
        <span className={fb.loading}>{t.loading}</span>
      </div>
      {src && (
        <iframe
          key={width}
          title={t.title}
          src={src}
          width={width}
          height={HEIGHT}
          allow="encrypted-media; picture-in-picture; web-share"
          className={fb.frame}
        />
      )}
    </div>
  );
}
