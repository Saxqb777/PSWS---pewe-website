import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { BOARD_SIGN_IN } from "@/lib/board";
import { PEWE_ONLY } from "@/lib/i18n/pewe-only";
import pewe from "@/components/pewe/pewe.module.css";
import o from "./pewe-only.module.css";

/** A small lock: what is behind it opens for members. */
function Lock() {
  return (
    <svg className={o.lock} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2.2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </svg>
  );
}

/**
 * On the board, for anyone not signed in as a member: how many notices are up,
 * the sign-in, and the way in for the committee. A plain link (not the site's
 * quick one): the sign-in is a hop through the office's address.
 */
export function PeweOnlyCard({ lang, hidden }: { lang: Lang; hidden: number }) {
  const t = PEWE_ONLY[lang];
  return (
    <aside className={o.card} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined} aria-label={t.title}>
      <p className={o.title}>
        <Lock />
        <span>{t.title}</span>
      </p>
      {hidden > 0 && <p className={o.count}>{t.up(hidden)}</p>}
      <p className={o.line}>{t.line}</p>
      <div className={o.actions}>
        <a className={pewe.primary} href={BOARD_SIGN_IN}>
          {t.signIn}
        </a>
        <a className={o.office} href="/erp/board">
          {t.committee}
        </a>
      </div>
      <p className={o.open}>{t.open}</p>
    </aside>
  );
}

/** Where a notice would be, for anyone not signed in: "2 new Pewe notices · Sign in to read". */
export function PeweOnlyLine({ lang, n, fresh = false, className = "" }: { lang: Lang; n: number; fresh?: boolean; className?: string }) {
  const t = PEWE_ONLY[lang];
  return (
    <p className={`${o.row} ${className}`} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <Lock />
      <span>
        {fresh ? t.fresh(n) : t.up(n)} · <a href={BOARD_SIGN_IN}>{t.read}</a>
      </span>
    </p>
  );
}
