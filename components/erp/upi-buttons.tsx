"use client";

import { useState } from "react";

/**
 * One tap to pay PSWS from the phone: GPay, PhonePe, or any UPI app, with
 * the UPI ID beside them to copy. The ID comes from the server
 * (PSWS_UPI_ID), never from this code. On a computer the taps do nothing,
 * so the ID and Copy are always there too.
 */
export function UpiButtons({
  upi,
  links,
  btnClass,
  quietClass,
  copyClass,
  note = "On your phone these open the app with PSWS filled in. Type the amount there.",
}: {
  upi: string;
  links: { gpay: string; phonepe: string; any: string };
  btnClass: string;
  quietClass: string;
  copyClass?: string;
  note?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <a className={btnClass} href={links.gpay}>
          Pay with GPay
        </a>
        <a className={btnClass} href={links.phonepe}>
          Pay with PhonePe
        </a>
        <a className={quietClass} href={links.any}>
          Any UPI app
        </a>
      </div>
      <p style={{ margin: 0, fontSize: 14 }}>
        UPI ID: <b style={{ fontFamily: "var(--mono)" }}>{upi}</b>{" "}
        <button
          type="button"
          className={copyClass}
          onClick={() =>
            navigator.clipboard?.writeText(upi).then(
              () => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              },
              () => setCopied(false),
            )
          }
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </p>
      <p style={{ margin: 0, fontSize: 13, opacity: 0.8 }}>{note}</p>
    </div>
  );
}
