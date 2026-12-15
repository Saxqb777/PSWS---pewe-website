"use client";

import { Go } from "@/components/site/go";
import { usePathname } from "next/navigation";
import { BAR_WORDS, familyOf, tabOf } from "@/lib/nav";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import t from "./family-tabs.module.css";

/**
 * The rooms of one door: pages that belong together (the board and its
 * marriage dates, the bus and the rest of travel, Donate and the Zakat
 * calculator...) share a row of tabs under the top bar, so moving between
 * them is one tap and the menu stays short.
 */
export function FamilyTabs({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? "/";
  const family = familyOf(pathname);
  if (!family) return null;
  const current = tabOf(pathname, family.tabs);
  return (
    <nav className={t.band} aria-label={BAR_WORDS[lang].pages} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <div className={t.row}>
        {family.tabs.map((x) => (
          <Go key={x.href} href={x.href} className={t.tab} aria-current={x.href === current ? (x.href === pathname ? "page" : "true") : undefined}>
            {x.name[lang]}
          </Go>
        ))}
      </div>
    </nav>
  );
}
