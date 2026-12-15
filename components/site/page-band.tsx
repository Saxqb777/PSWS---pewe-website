"use client";

import { Go } from "@/components/site/go";
import { usePathname } from "next/navigation";
import { BAR_WORDS, GROUP_COLOUR, NAV_GROUPS, PLACES_NAV, familyOf, type PlaceKey } from "@/lib/nav";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { PlaceIcon, type IconName } from "./place-icon";
import b from "./page-band.module.css";

/** Pages under a page, with their own picture. */
const SUB_ICON: Record<string, IconName> = { "/board/marriages": "marriages", "/board/send": "send" };

const placeAt = (href: string): PlaceKey | null =>
  (Object.keys(PLACES_NAV) as PlaceKey[]).find((k) => k !== "home" && PLACES_NAV[k].href === href) ?? null;

const iconFor = (href: string): IconName => SUB_ICON[href] ?? ((placeAt(href) ?? "board") as IconName);

/**
 * The band at the top of every page but the front page, in Papa's look: back
 * to Home, the page's group in its colour, the page's own small picture and
 * name, and beside it the other pages of the same family as square tabs.
 */
export function PageBand({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? "/";
  if (pathname === "/") return null;
  const family = familyOf(pathname);
  const key = placeAt(pathname) ?? (family ? placeAt(family.tabs[0].href) : null);
  const group = key ? NAV_GROUPS.find((g) => g.places.includes(key)) : null;
  const colour = GROUP_COLOUR[group?.id ?? "daily"];
  const rtl = RTL[lang];
  const name = key ? (family?.tabs.find((t) => t.href === pathname)?.name[lang] ?? PLACES_NAV[key].name[lang]) : null;
  return (
    <nav className={b.band} aria-label={BAR_WORDS[lang].pages} lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined} style={{ "--g": colour } as React.CSSProperties}>
      <div className={b.inner}>
        <Go className={b.home} href="/">
          <span aria-hidden="true">{rtl ? "→" : "←"}</span> {BAR_WORDS[lang].home}
        </Go>
        {key && name && (
          <span className={b.crumb}>
            <span className={b.mark} aria-hidden="true">
              <PlaceIcon name={iconFor(pathname)} size={18} />
            </span>
            {group && <span className={b.group}>{group.name[lang]}</span>}
            <b className={b.name}>{name}</b>
          </span>
        )}
        {family && family.tabs.length > 1 && (
          <span className={b.tabs}>
            {family.tabs.map((x) => (
              <Go key={x.href} href={x.href} className={b.tab} aria-current={x.href === pathname ? "page" : undefined}>
                <PlaceIcon name={iconFor(x.href)} size={16} />
                {x.name[lang]}
              </Go>
            ))}
          </span>
        )}
      </div>
    </nav>
  );
}
