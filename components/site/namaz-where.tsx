import type { CSSProperties } from "react";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { NAMAZ_WORDS } from "@/lib/i18n/namaz-words";
import s from "./namaz-where.module.css";

/**
 * The small, quiet line under namaz times: "Times for Pewe, India (IST)".
 * Many who read the site live in the Gulf, so every place that shows a
 * namaz, jamaat, Sehri or Iftar time says whose clock it is. The times are
 * never turned into another country's: a namaz time belongs to its place.
 *
 * A part that has small, muted words of its own passes their class, so the
 * line looks like the rest of that part; else it is drawn small, in the
 * colour around it, a little faded. It is its own line, in plain letters,
 * whatever the words around it are dressed in.
 */
export function NamazWhere({ lang, className, style }: { lang: Lang; className?: string; style?: CSSProperties }) {
  return (
    <small className={`${s.where} ${className ?? s.quiet}`} style={style} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : "ltr"}>
      {NAMAZ_WORDS[lang].where}
    </small>
  );
}
