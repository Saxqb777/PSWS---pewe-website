import type { Lang } from "@/lib/lang";
import { showIndian } from "@/lib/board";
import { NUMBERS } from "@/lib/i18n/numbers";
import { GREETING, waLink } from "@/components/site/contact-links";
import { CallIcon, WaIcon } from "@/components/site/contact-buttons";
import n from "@/components/site/numbers.module.css";

const BILL: Record<Lang, string> = {
  en: "Pay the light bill (Mahavitaran)",
  hn: "Light bill bhariye (Mahavitaran)",
  hi: "बिजली का बिल भरिए (महावितरण)",
  mr: "वीज बिल भरा (महावितरण)",
  ur: "بجلی کا بل بھریں (مہاوترن)",
  ar: "ادفع فاتورة الكهرباء (ماهافيتاران)",
};
const MAHAVITARAN_PAY = "https://wss.mahadiscom.in/wss/wss";

/** One number on one row: who, what, the number, and two buttons. */
export function NumberRow({ name, kind, line, digits, lang, bill = false, from = "I got your number from the Pewe numbers page." }: { name: string; kind: string; line?: string | null; digits: string | null; lang: Lang; bill?: boolean; from?: string }) {
  const t = NUMBERS[lang];
  const mobile = !!digits && /^91[6-9]/.test(digits);
  const hello = `${GREETING}\n\n${from}`;
  return (
    <li className={n.row}>
      <div className={n.who}>
        <b className={n.name}>{name}</b>
        <span className={n.kind}>{kind}</span>
        {line && <span className={n.line}>{line}</span>}
        {digits ? <span className={n.number}>{showIndian(digits)}</span> : <span className={n.line}>{t.toCome}</span>}
        {bill && (
          <a className={n.bill} href={MAHAVITARAN_PAY} target="_blank" rel="noopener noreferrer">
            {BILL[lang]} ↗
          </a>
        )}
      </div>
      {digits && (
        <div className={n.buttons}>
          <a className={n.call} href={`tel:+${digits}`} aria-label={`${t.call} ${name}`}>
            <CallIcon />
            {t.call}
          </a>
          {mobile && (
            <a className={n.wa} href={waLink(digits, hello)} target="_blank" rel="noopener noreferrer" aria-label={`${t.wa} ${name}`}>
              <WaIcon />
              {t.wa}
            </a>
          )}
        </div>
      )}
    </li>
  );
}
