"use client";
import type { Lang } from "@/lib/lang";
import { GIVE_MORE } from "@/lib/i18n/give-more";
import { GIVE } from "@/lib/i18n/society";

import { useState } from "react";
import { rupees } from "@/lib/rates";
import { UpiButtons } from "@/components/erp/upi-buttons";
import { Copy } from "@/components/site/copy";
import { GREETING, waLink, type Contact } from "@/components/site/contact-links";
import { WhatsAppChooser } from "@/components/site/whatsapp-chooser";
import { PaidForm } from "@/components/site/paid-form";
import pewe from "@/components/pewe/pewe.module.css";
import p from "./pages.module.css";
import g from "./give.module.css";

export const GIVE_FUNDS = {
  zakat: { en: "Zakat", line: "For families in Pewe who qualify: hospital bills, school and college fees, monthly help, a livelihood, an emergency." },
  donation: { en: "Donation", line: "Help that Zakat's rules do not cover, and the Society's running costs. Any time, any amount." },
  development: { en: "Village Work", line: "Water, roads, street lights, wells and walls: the works the village needs." },
} as const;
export type GiveFund = keyof typeof GIVE_FUNDS;

/**
 * Giving, in three steps on one card: what it is for, pay PSWS (UPI or the
 * account, with Copy), and send the screenshot on WhatsApp with the fund
 * already written. The UPI links and the bank details come from the server.
 */
export function GiveBox({
  initial,
  amount,
  bank,
  upi,
  links,
  wa,
  contacts,
  lang = "en",
}: {
  initial: GiveFund;
  /** Zakat worked out on the calculator, in rupees */
  amount?: number;
  bank: { accountName: string; bank: string; accountNo: string; ifsc: string } | null;
  upi: string | null;
  links: Record<GiveFund, { gpay: string; phonepe: string; any: string }> | null;
  /** the office's WhatsApp for screenshots; else the office's numbers to pick from */
  wa: string | null;
  contacts: Contact[];
  lang?: Lang;
}) {
  const t = GIVE[lang];
  const [fund, setFund] = useState<GiveFund>(initial);
  const text = `${GREETING}\n\nI have sent a contribution to PSWS. Here is the screenshot.\nName: \nFor: ${GIVE_FUNDS[fund].en}`;
  return (
    <ol className={g.box}>
      <li className={g.step}>
        <div className={g.stepHead}>
          <span className={g.num} aria-hidden="true">
            1
          </span>
          <h2 className={g.stepTitle}>{t.steps.what}</h2>
        </div>
        <div className={g.stepBody}>
          <div className={g.funds} role="group" aria-label={t.steps.what}>
            {(Object.keys(GIVE_FUNDS) as GiveFund[]).map((k) => (
              <button key={k} type="button" className={g.fund} aria-pressed={fund === k} onClick={() => setFund(k)}>
                {t.funds[k].name}
              </button>
            ))}
          </div>
          <p className={g.fundLine}>{t.funds[fund].line}</p>
        </div>
      </li>

      <li className={g.step}>
        <div className={g.stepHead}>
          <span className={g.num} aria-hidden="true">
            2
          </span>
          <h2 className={g.stepTitle}>{t.steps.pay}</h2>
        </div>
        <div className={g.stepBody}>
          {amount && fund === "zakat" && (
            <p className={g.fromCalc}>
              {t.fromCalc(rupees(amount))} <Copy text={String(Math.round(amount))} what="amount" />
            </p>
          )}
          {bank ? (
            <dl className={p.bankRows}>
              <div>
                <dt>{t.account.name}</dt>
                <dd>{bank.accountName}</dd>
                <span />
              </div>
              <div>
                <dt>{t.account.bank}</dt>
                <dd>{bank.bank}</dd>
                <span />
              </div>
              <div>
                <dt>{t.account.ac}</dt>
                <dd>
                  <span className={p.bankNo}>{bank.accountNo}</span>
                </dd>
                <Copy text={bank.accountNo} what="account number" />
              </div>
              <div>
                <dt>{t.account.ifsc}</dt>
                <dd>
                  <span className={p.bankNo}>{bank.ifsc}</span>
                </dd>
                <Copy text={bank.ifsc} what="IFSC" />
              </div>
            </dl>
          ) : (
            <p className={p.bankAsk}>{t.account.ask}</p>
          )}
          <div style={{ marginTop: 16 }}>
            <UpiButtons upi={upi} links={links ? links[fund] : null} btnClass={pewe.primary} quietClass={pewe.secondary} copyClass={p.copy} words={GIVE_MORE[lang].upi} />
          </div>
        </div>
      </li>

      <li className={g.step}>
        <div className={g.stepHead}>
          <span className={g.num} aria-hidden="true">
            3
          </span>
          <h2 className={g.stepTitle}>{t.steps.send}</h2>
        </div>
        <div className={g.stepBody}>
          <div style={{ marginTop: 14 }}>
            {wa ? (
              <a className={pewe.primary} href={waLink(wa, text)} target="_blank" rel="noopener noreferrer">
                {t.sendWa}
              </a>
            ) : (
              <WhatsAppChooser contacts={contacts} text={text} label={t.sendWa} className={pewe.primary} itemClass={pewe.secondary} />
            )}
          </div>
          <p className={g.after}>
            {t.after}
          </p>
          <details className={g.form}>
            <summary>{t.form}</summary>
            <p className={g.after}>{t.formLine}</p>
            <PaidForm fund={fund} />
          </details>
        </div>
      </li>
    </ol>
  );
}
