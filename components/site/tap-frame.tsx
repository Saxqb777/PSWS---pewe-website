"use client";

import { useState } from "react";
import s from "./gulf.module.css";

/** A big page shown inside ours only when tapped, so nothing heavy loads for those who never want it. */
export function TapFrame({ src, title, label, line }: { src: string; title: string; label: string; line: string }) {
  const [on, setOn] = useState(false);
  return on ? (
    <iframe className={s.frame} src={src} title={title} loading="eager" referrerPolicy="strict-origin-when-cross-origin" allow="fullscreen" />
  ) : (
    <button type="button" className={s.tap} onClick={() => setOn(true)}>
      <b>{label}</b>
      <span>{line}</span>
    </button>
  );
}
