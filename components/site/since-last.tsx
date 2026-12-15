"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/lang";
import s from "./since-last.module.css";

const W: Record<Lang, { since: string; posts: (n: number) => string; gold: string; dirham: string; board: string }> = {
  en: { since: "Since you last came", posts: (n) => (n === 1 ? "1 new post" : `${n} new posts`), gold: "gold", dirham: "dirham", board: "See the board" },
  hn: { since: "Pichhli baar ke baad", posts: (n) => `${n} nayi post`, gold: "sona", dirham: "dirham", board: "Board dekhiye" },
  hi: { since: "पिछली बार के बाद", posts: (n) => `${n} नई पोस्ट`, gold: "सोना", dirham: "दिरहम", board: "बोर्ड देखिए" },
  mr: { since: "मागच्या वेळेनंतर", posts: (n) => `${n} नव्या पोस्ट`, gold: "सोने", dirham: "दिरहम", board: "फलक पहा" },
  ur: { since: "پچھلی بار کے بعد", posts: (n) => `${n} نئی پوسٹ`, gold: "سونا", dirham: "درہم", board: "بورڈ دیکھیے" },
  ar: { since: "منذ زيارتك الأخيرة", posts: (n) => (n === 1 ? "منشور جديد واحد" : n === 2 ? "منشوران جديدان" : n % 100 >= 3 && n % 100 <= 10 ? `${n} منشورات جديدة` : n % 100 >= 11 ? `${n} منشورًا جديدًا` : `${n} منشور جديد`), gold: "الذهب", dirham: "الدرهم", board: "افتح لوحة الإعلانات" },
};

const KEY = "pewe:last";

/**
 * One line for someone who comes back: what changed since this phone last
 * opened the front page (new posts on the board, gold and the dirham up or
 * down). Kept on the phone only; nothing is sent anywhere.
 */
export function SinceLast({ lang, aed, gold10, posts }: { lang: Lang; aed: number | null; gold10: number | null; posts: string[] }) {
  const [line, setLine] = useState<{ posts: number; gold: number | null; aed: number | null } | null>(null);
  useEffect(() => {
    let was: { at: string; aed: number | null; gold10: number | null } | null = null;
    try {
      was = JSON.parse(localStorage.getItem(KEY) ?? "null");
    } catch {}
    const now = new Date().toISOString();
    try {
      // remember this visit once it has been seen for a while, so a quick reload still shows the line
      const keep = () => localStorage.setItem(KEY, JSON.stringify({ at: now, aed, gold10 }));
      if (!was) keep();
      else setTimeout(keep, 8000);
    } catch {}
    if (!was?.at) return;
    const fresh = posts.filter((p) => p > was!.at).length;
    const gold = gold10 != null && was.gold10 != null ? gold10 - was.gold10 : null;
    const d = aed != null && was.aed != null ? Math.round((aed - was.aed) * 100) / 100 : null;
    if (fresh || gold || d) setLine({ posts: fresh, gold: gold || null, aed: d || null });
  }, [aed, gold10, posts]);
  if (!line) return null;
  const w = W[lang];
  const arrow = (v: number) => (v > 0 ? "▲" : "▼");
  const parts: React.ReactNode[] = [];
  if (line.posts)
    parts.push(
      <Go key="p" href="/board">
        {w.posts(line.posts)}
      </Go>,
    );
  if (line.gold)
    parts.push(
      <span key="g">
        {w.gold} <bdi dir="ltr">{arrow(line.gold)} ₹{Math.abs(line.gold).toLocaleString("en-IN")}</bdi>
      </span>,
    );
  if (line.aed)
    parts.push(
      <span key="d">
        {w.dirham} <bdi dir="ltr">{arrow(line.aed)} ₹{Math.abs(line.aed).toFixed(2)}</bdi>
      </span>,
    );
  return (
    <p className={s.line}>
      <b>{w.since}:</b>{" "}
      {parts.map((x, i) => (
        <span key={i}>
          {i > 0 && " · "}
          {x}
        </span>
      ))}
    </p>
  );
}
