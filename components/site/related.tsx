"use client";

import { Go } from "@/components/site/go";
import { usePathname } from "next/navigation";
import { NAV_GROUPS, PLACES_NAV, familyOf, type PlaceKey } from "@/lib/nav";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { PlaceIcon } from "./place-icon";
import { iconFor } from "./page-head";
import r from "./related.module.css";

const WORDS: Record<Lang, { more: Record<string, string>; every: string }> = {
  en: { more: { daily: "More for every day", pewe: "More from Pewe", leisure: "More to enjoy", society: "More from the Society" }, every: "Every page on Pewe" },
  hn: { more: { daily: "Roz ke aur page", pewe: "Pewe ke aur page", leisure: "Shauq ke aur page", society: "Society ke aur page" }, every: "Pewe ke saare page" },
  hi: { more: { daily: "रोज़ के और पन्ने", pewe: "पेवे के और पन्ने", leisure: "शौक़ के और पन्ने", society: "सोसाइटी के और पन्ने" }, every: "पेवे के सारे पन्ने" },
  mr: { more: { daily: "रोजची आणखी पाने", pewe: "पेवेची आणखी पाने", leisure: "विरंगुळ्याची आणखी पाने", society: "संस्थेची आणखी पाने" }, every: "पेवेची सर्व पाने" },
  ur: { more: { daily: "روز کے اور صفحات", pewe: "پیوے کے اور صفحات", leisure: "شوق کے اور صفحات", society: "سوسائٹی کے اور صفحات" }, every: "پیوے کے سارے صفحات" },
  ar: { more: { daily: "المزيد لكل يوم", pewe: "المزيد من بيوي", leisure: "المزيد للتسلية", society: "المزيد من الجمعية" }, every: "كل صفحات بيوي" },
};

const placeAt = (href: string): PlaceKey | null =>
  (Object.keys(PLACES_NAV) as PlaceKey[]).find((k) => k !== "home" && PLACES_NAV[k].href === href) ?? null;

/**
 * At the foot of every page: the other pages of its group (the Quran first
 * among the everyday pages), and the way to every page on Pewe last.
 */
export function Related({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? "/";
  if (pathname === "/") return null;
  const fam = familyOf(pathname);
  const key = placeAt(pathname) ?? (fam ? placeAt(fam.tabs[0].href) : null);
  const group = NAV_GROUPS.find((g) => key && g.places.includes(key)) ?? NAV_GROUPS[0];
  const here = new Set([pathname, ...(fam?.tabs.map((t) => t.href) ?? [])]);
  // the Quran only with its own group (every day, where it comes first), never under "More to enjoy"
  const items = group.places.filter((p) => !here.has(PLACES_NAV[p].href)).slice(0, 7);
  const w = WORDS[lang];
  return (
    <section className={r.rel} aria-labelledby="rel-h" lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <div className={r.inner}>
        <h2 id="rel-h" className={r.h}>
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true">
            <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
          </svg>
          {w.more[group.id] ?? w.more.daily}
        </h2>
        <ul className={r.grp}>
          {items.map((p) => (
            <li key={p} className={p === "quran" ? r.first : undefined}>
              <Go href={PLACES_NAV[p].href}>
                <PlaceIcon name={iconFor(PLACES_NAV[p].href)} size={24} />
                <span>{PLACES_NAV[p].name[lang]}</span>
              </Go>
            </li>
          ))}
          {/* the last tile takes what is left of its row, two across on a phone and four on a wide screen, so no row ends in a gap */}
          <li className={r.every} style={{ ["--fill2" as string]: ((2 - ((items.length + 1) % 2)) % 2) + 1, ["--fill4" as string]: ((4 - ((items.length + 1) % 4)) % 4) + 1 }}>
            <Go href="/#all">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h10" />
              </svg>
              <span>{w.every}</span>
            </Go>
          </li>
        </ul>
      </div>
    </section>
  );
}
