"use client";

import { useEffect, useState } from "react";
import { NotifyCard } from "@/components/erp/notify";

// the same key NotifyCard keeps its "Not now" under
const NOT_NOW = "psws-notify-not-now";

/**
 * The notifications card, on a page people go to on purpose. Ghar puts it
 * away for a week after "Not now"; here it shows anyway, so there is always
 * a place to turn notifications on. The week's "Not now" is kept for Ghar.
 */
export function NotifyHere(props: { className: string; button: string; publicKey: string | null; line: string }) {
  const [kept, setKept] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let v: string | null = null;
    try {
      v = localStorage.getItem(NOT_NOW);
      localStorage.removeItem(NOT_NOW);
    } catch {}
    setKept(v);
  }, []);
  // once the card has read the cleared key, put the old "Not now" back
  useEffect(() => {
    if (kept === undefined || kept === null) return;
    try {
      if (!localStorage.getItem(NOT_NOW)) localStorage.setItem(NOT_NOW, kept);
    } catch {}
  }, [kept]);
  if (kept === undefined) return null;
  return <NotifyCard {...props} />;
}
