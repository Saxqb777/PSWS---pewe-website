import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import c from "./check-note.module.css";

/** The "i" in a ring that marks a note to check before relying on what is above it. */
function Mark() {
  return (
    <svg className={c.mark} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.6v.2" strokeLinecap="round" />
    </svg>
  );
}

/** One short "please check" line, in the reader's language. */
export function CheckNote({ lang, text, className }: { lang: Lang; text: string; className?: string }) {
  return (
    <p className={`${c.note} ${className ?? ""}`} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <Mark />
      <span>{text}</span>
    </p>
  );
}

/** The full box: a heading and the words under it (the Shipping & Clearance guide's warning). */
export function CheckBox({ lang, title, body, id }: { lang: Lang; title: string; body: string; id?: string }) {
  return (
    <aside id={id} className={c.box} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined} aria-label={title}>
      <p className={c.boxTitle}>
        <Mark />
        <span>{title}</span>
      </p>
      <p className={c.boxBody}>{body}</p>
    </aside>
  );
}
