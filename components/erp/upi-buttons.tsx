"use client";

import { useEffect, useState } from "react";

/**
 * One tap to pay PSWS from the phone. With the Society's UPI ID set
 * (PSWS_UPI_ID, never in this code): GPay, PhonePe or any UPI app opens
 * with PSWS filled in and only the amount to type. Without it: the buttons
 * open GPay or PhonePe, and the person pays to the account shown above.
 * On a computer the taps do nothing, so the ID and Copy are there too.
 */
export function UpiButtons({
  upi,
  links,
  btnClass,
  quietClass,
  copyClass,
  words,
}: {
  /** the page's words for "Open GPay" and "Pay with GPay"; English when not given */
  words?: { open: (app: string) => string; pay: (app: string) => string; hint?: string };
  upi: string | null;
  links: { gpay: string; phonepe: string; any: string } | null;
  btnClass: string;
  quietClass: string;
  copyClass?: string;
}) {
  const say: { open: (a: string) => string; pay: (a: string) => string; hint?: string } = words ?? { open: (a: string) => `Open ${a}`, pay: (a: string) => `Pay with ${a}` };
  const [copied, setCopied] = useState(false);
  const [android, setAndroid] = useState(false);
  useEffect(() => setAndroid(/android/i.test(navigator.userAgent)), []);
  // just the app, nobody filled in: Android goes by the package (and to the Play Store without it), iPhone by the scheme
  const open = {
    gpay: android
      ? "intent://pay#Intent;scheme=tez;package=com.google.android.apps.nbu.paisa.user;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.google.android.apps.nbu.paisa.user;end"
      : "gpay://",
    phonepe: android
      ? "intent://pay#Intent;scheme=phonepe;package=com.phonepe.app;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.phonepe.app;end"
      : "phonepe://",
  };
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <a className={btnClass} href={links ? links.gpay : open.gpay}>
          {links ? say.pay("GPay") : say.open("GPay")}
        </a>
        <a className={btnClass} href={links ? links.phonepe : open.phonepe}>
          {links ? say.pay("PhonePe") : say.open("PhonePe")}
        </a>
        {links && (
          <a className={quietClass} href={links.any}>
            Any UPI app
          </a>
        )}
      </div>
      {upi ? (
        <>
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
          <p style={{ margin: 0, fontSize: 13, opacity: 0.8 }}>On your phone these open the app with PSWS filled in. Type the amount there.</p>
        </>
      ) : (
        <p style={{ margin: 0, fontSize: 14, opacity: 0.8 }}>{say.hint ?? "Opens the app on your phone. Pay to PSWS\u2019s account above, then send the screenshot on WhatsApp."}</p>
      )}
    </div>
  );
}
