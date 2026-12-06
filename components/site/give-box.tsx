"use client";

import { useState } from "react";
import { UpiButtons } from "@/components/erp/upi-buttons";
import { Copy } from "@/components/site/copy";
import { SALAM, waLink, type Contact } from "@/components/site/contact-links";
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
  bank,
  upi,
  links,
  wa,
  contacts,
}: {
  initial: GiveFund;
  bank: { accountName: string; bank: string; accountNo: string; ifsc: string } | null;
  upi: string | null;
  links: Record<GiveFund, { gpay: string; phonepe: string; any: string }> | null;
  /** the office's WhatsApp for screenshots; else the office's numbers to pick from */
  wa: string | null;
  contacts: Contact[];
}) {
  const [fund, setFund] = useState<GiveFund>(initial);
  const text = `${SALAM}\n\nI have sent a contribution to PSWS. Here is the screenshot.\nName: \nFor: ${GIVE_FUNDS[fund].en}`;
  return (
    <ol className={g.box}>
      <li className={g.step}>
        <div className={g.stepHead}>
          <span className={g.num} aria-hidden="true">
            1
          </span>
          <h2 className={g.stepTitle}>What is it for?</h2>
        </div>
        <div className={g.stepBody}>
          <div className={g.funds} role="group" aria-label="What is it for?">
            {(Object.keys(GIVE_FUNDS) as GiveFund[]).map((k) => (
              <button key={k} type="button" className={g.fund} aria-pressed={fund === k} onClick={() => setFund(k)}>
                {GIVE_FUNDS[k].en}
              </button>
            ))}
          </div>
          <p className={g.fundLine}>{GIVE_FUNDS[fund].line}</p>
        </div>
      </li>

      <li className={g.step}>
        <div className={g.stepHead}>
          <span className={g.num} aria-hidden="true">
            2
          </span>
          <h2 className={g.stepTitle}>Pay PSWS</h2>
        </div>
        <div className={g.stepBody}>
          {bank ? (
            <dl className={p.bankRows}>
              <div>
                <dt>Account name</dt>
                <dd>{bank.accountName}</dd>
                <span />
              </div>
              <div>
                <dt>Bank</dt>
                <dd>{bank.bank}</dd>
                <span />
              </div>
              <div>
                <dt>Current A/C</dt>
                <dd>
                  <span className={p.bankNo}>{bank.accountNo}</span>
                </dd>
                <Copy text={bank.accountNo} what="account number" />
              </div>
              <div>
                <dt>IFSC</dt>
                <dd>
                  <span className={p.bankNo}>{bank.ifsc}</span>
                </dd>
                <Copy text={bank.ifsc} what="IFSC" />
              </div>
            </dl>
          ) : (
            <p className={p.bankAsk}>Ask the office for the account details on WhatsApp, in step 3.</p>
          )}
          <div style={{ marginTop: 16 }}>
            <UpiButtons upi={upi} links={links ? links[fund] : null} btnClass={pewe.primary} quietClass={pewe.secondary} copyClass={p.copy} />
          </div>
        </div>
      </li>

      <li className={g.step}>
        <div className={g.stepHead}>
          <span className={g.num} aria-hidden="true">
            3
          </span>
          <h2 className={g.stepTitle}>Send the screenshot</h2>
        </div>
        <div className={g.stepBody}>
          <div style={{ marginTop: 14 }}>
            {wa ? (
              <a className={pewe.primary} href={waLink(wa, text)} target="_blank" rel="noopener noreferrer">
                Send the screenshot on WhatsApp
              </a>
            ) : (
              <WhatsAppChooser contacts={contacts} text={text} label="Send the screenshot on WhatsApp" className={pewe.primary} itemClass={pewe.secondary} />
            )}
          </div>
          <p className={g.after}>
            With your name. The PSWS Accountant finds it in the bank and sends you a numbered receipt on WhatsApp.
          </p>
          <details className={g.form}>
            <summary>Or fill in a short form instead</summary>
            <p className={g.after}>Your name, mobile, what it is for, the amount, and the UPI reference from your payment screen.</p>
            <PaidForm fund={fund} />
          </details>
        </div>
      </li>
    </ol>
  );
}
