import { isDemo } from "@/lib/erp/auth";
import { readerOn } from "@/lib/erp/screenshot";
import { BankBox } from "./bank-box";
import { bankDetails, shareText, upiId, upiLinks } from "@/lib/erp/bank";
import { UpiButtons } from "./upi-buttons";
import p from "./portal.module.css";
import styles from "./erp.module.css";

export async function PayTo() {
  const upi = upiId();
  const bank = bankDetails();
  const demo = await isDemo();
  return (
    <>
      <div className={p.payTo}>
        {demo ? (
          <>
            <p>
              <b>In the real portal, members pay PSWS the usual way, then record it here.</b>
            </p>
            <p>In this demo, do not send any money. Just fill in the form below as if you had paid.</p>
          </>
        ) : (
          <>
            {bank || upi ? (
              <details className={p.bankFold}>
                <summary>Show PSWS bank details</summary>
                {bank && <BankBox bank={bank} share={shareText(bank)} />}
                {upi && (
                  <>
                    <p>{bank ? "Or from GPay or PhonePe, one tap:" : "Pay PSWS from your own GPay or PhonePe, one tap:"}</p>
                    <UpiButtons upi={upi} links={upiLinks(upi)} btnClass={styles.btn} quietClass={styles.btnQuiet} copyClass={p.copy} />
                  </>
                )}
                <p className={p.payRule}>PSWS never asks you to pay into a person&apos;s account.</p>
                <p className={p.payRule}>
                  <b>Living abroad?</b> Give it to a PSWS member in India. They pay it in here and record it in your name.
                </p>
              </details>
            ) : (
              <p>Ask the office for PSWS&apos;s bank details if you need them.</p>
            )}
            <p className={p.payRule}>Only from an Indian bank account or UPI: PSWS cannot take money from foreign bank accounts.</p>
          </>
        )}
      </div>
      <ol className={p.steps}>
        <li>Pay PSWS: bank transfer, GPay or PhonePe, cash or cheque.</li>
        {readerOn() ? (
          <li>Add the payment screenshot below (it is needed): the form fills itself. Then say whose money it is.</li>
        ) : (
          <li>Add the payment screenshot below (it is needed) and tell us whose money it is.</li>
        )}
        <li>The PSWS Accountant finds it in the bank and the receipt is made in the giver&apos;s name. Only then does it count.</li>
      </ol>
    </>
  );
}
