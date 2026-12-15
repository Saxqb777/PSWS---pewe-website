import { Go } from "@/components/site/go";
import type { Lang } from "@/lib/lang";
import { NAV_GROUPS, PLACES_NAV } from "@/lib/nav";
import { PlaceIcon, type IconName } from "@/components/site/place-icon";
import s from "./sections.module.css";

/** Every place on Pewe in its four groups, as big icon tiles in a ruled grid: the directory on the page, and the menu. */
export function DirGrid({ lang, headingLevel = 3 }: { lang: Lang; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className={s.groups}>
      {NAV_GROUPS.map((g) => (
        <div key={g.id}>
          <H className={s.groupH}>
            {g.name[lang]}
            {lang === "en" && <small>{g.line}</small>}
          </H>
          <ul className={s.dir}>
            {g.places.map((k) => {
              const x = PLACES_NAV[k];
              return (
                <li key={k}>
                  <Go className={s.dirTile} href={x.href}>
                    <PlaceIcon name={k as IconName} size={30} />
                    <b>{x.name[lang]}</b>
                    {lang === "en" && "line" in x && x.line && <small>{x.line}</small>}
                  </Go>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
