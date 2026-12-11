"use client";

import { useEffect, useState } from "react";
import { Digits } from "./digits";
import l from "./shell.module.css";

const clockNow = () => {
  const m = Math.floor((Date.now() + 330 * 60000) / 60000) % 1440;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/** Pewe's clock in the footer, in the big-number face; drawn after the page wakes, so it is never a minute out. */
export function FootClock() {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    setT(clockNow());
    const id = window.setInterval(() => setT(clockNow()), 15000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className="live-clock" style={{ margin: 0, fontFamily: "var(--l-num)", fontWeight: 600, fontSize: 40, lineHeight: 1, color: "var(--l-acc)", direction: "ltr", minHeight: 40 }}>
      <span aria-hidden="true">
        <Digits text={t ?? "--:--"} />
      </span>
      <span className={l.sr}>{t ?? ""}</span>
    </p>
  );
}
