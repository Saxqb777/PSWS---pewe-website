import Link from "next/link";
import { counted, type Collect } from "@/lib/erp/collect";
import { inr } from "@/lib/erp/labels";
import { COLLECT_LANGS, type CollectLang, type CollectText } from "@/lib/i18n/collect";
import { upiLinks, upiId, bankDetails } from "@/lib/erp/bank";
import { CollectUpi, CopyRow } from "./collect-form";
import s from "./collect.module.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const day = (d: string) => `\u2066${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}\u2069`;
/** An amount kept in its own order inside Urdu: "₹500", never "500₹". */
const amt = (paise: number) => `\u2066${inr(paise)}\u2069`;

/** The three languages, as links: the page itself in the chosen one. */
export function LangSwitch({ lang, href }: { lang: CollectLang; href: string }) {
  return (
    <nav className={s.langs} aria-label="Language">
      {COLLECT_LANGS.map((l) => (
        <Link key={l.id} href={`${href}?lang=${l.id}`} aria-current={l.id === lang ? "true" : undefined} lang={l.id === "ur" ? "ur" : "en"}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

/** What the collection is, how far it has got, and whether it is still open. */
export function CollectTop({ c, t }: { c: Collect; t: CollectText }) {
  const got = counted(c.totals);
  const pct = c.target_paise ? Math.min(100, Math.round((got / c.target_paise) * 100)) : null;
  return (
    <div className={s.top}>
      <p className={s.eyebrow}>{t.eyebrow}</p>
      <h1 className={s.title}>{c.title}</h1>
      {c.about && <p className={s.about}>{c.about}</p>}
      <div className={s.facts}>
        {c.each_paise && <span>{t.each(amt(c.each_paise))}</span>}
        {c.ends_on && <span>{t.lastDay(day(c.ends_on))}</span>}
      </div>
      <div className={s.meter}>
        <b>{c.target_paise ? t.raised(amt(got), amt(c.target_paise)) : t.raisedNoTarget(amt(got))}</b>
        {pct !== null && (
          <span className={s.bar} aria-hidden="true">
            <span style={{ width: `${pct}%` }} />
          </span>
        )}
        <span className={s.counts}>{t.counts(c.totals.people_paid, c.totals.people_promised)}</span>
      </div>
      {c.status === "closed" && <p className={s.closed}>{t.closed[c.closed_why ?? "office"]}</p>}
    </div>
  );
}

/** Where to pay: the PSWS account, and one tap to a UPI app with the collection in the note. */
export function HowToPay({ c, t, lang }: { c: Collect; t: CollectText; lang: CollectLang }) {
  const bank = bankDetails();
  const upi = upiId();
  return (
    <div className={s.how}>
      <h2>{t.how}</h2>
      <p>{t.howText}</p>
      <CollectUpi
        lang={lang}
        upi={upi}
        links={upi ? upiLinks(upi, `PSWS ${c.title}`.slice(0, 50), c.each_paise ? c.each_paise / 100 : undefined) : null}
        btnClass={s.btn}
        quietClass={s.btnQuiet}
      />
      {bank && (
        <dl className={s.bank}>
          <CopyRow label={t.bank} value={bank.accountName} copy={t.copy} copied={t.copied} />
          <CopyRow label="A/C No." value={bank.accountNo} copy={t.copy} copied={t.copied} />
          <CopyRow label="IFSC" value={bank.ifsc} copy={t.copy} copied={t.copied} />
          <CopyRow label="Bank" value={bank.bank} copy={t.copy} copied={t.copied} />
        </dl>
      )}
    </div>
  );
}
