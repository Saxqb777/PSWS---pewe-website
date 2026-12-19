"use client";

import { useState, useTransition } from "react";
import { newCardPinAction } from "@/app/erp/(office)/cards/actions";
import { waLink } from "@/lib/erp/form-state";
import { GREETING, LIVE_URL } from "@/lib/site";
import type { CardPinState } from "@/lib/erp/cards";
import styles from "./erp.module.css";

/**
 * On a made card in the office: give its owner a PIN to change the card
 * themselves, or a new one when they forgot it. The PIN shows once, with a
 * button to send it to them on WhatsApp; after that nobody can read it back.
 * A plain button, not a form, so it can sit inside or beside any form.
 */
export function CardPinButton({ id, name, phone, hasPin }: { id: number; name: string; phone: string | null; hasPin: boolean }) {
  const [state, setState] = useState<CardPinState>(null);
  const [pending, start] = useTransition();
  const give = () => {
    // a new PIN stops the old one working, so ask first
    if ((hasPin || state?.pin) && !window.confirm(`Give ${name} a new PIN? The old PIN stops working.`)) return;
    const data = new FormData();
    data.set("id", String(id));
    start(async () => {
      try {
        setState(await newCardPinAction(null, data));
      } catch (err) {
        // a move to the sign-in page is not a failure
        if (err && typeof err === "object" && "digest" in err && String(err.digest).startsWith("NEXT_")) throw err;
        setState({ error: "It did not go. Try again." });
      }
    });
  };
  const text = state?.pin
    ? `${GREETING} ${name},\n\nYour PIN to change your PSWS card is ${state.pin}. Keep it to yourself.\n\nTo change your card, open this link and type your mobile number and this PIN:\n${LIVE_URL}/card/edit`
    : "";
  return (
    <div>
      <button type="button" className={styles.btnQuiet} onClick={give} disabled={pending} aria-busy={pending}>
        {pending ? "Making…" : hasPin || state?.pin ? "New PIN" : "Give a PIN"}
      </button>
      {state?.error && (
        <p role="alert" className={styles.formError}>
          {state.error}
        </p>
      )}
      {state?.pin && (
        <div className={styles.share} role="status">
          <p className={styles.shareUrl}>
            PIN for {name}: <b dir="ltr">{state.pin}</b>
          </p>
          <p className={styles.hint}>Shown only once. Send it to them now.</p>
          <div className={styles.actions}>
            <a className={styles.btn} href={waLink(phone ? phone.replace(/\D/g, "") : null, text)} target="_blank" rel="noopener noreferrer">
              Send on WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
