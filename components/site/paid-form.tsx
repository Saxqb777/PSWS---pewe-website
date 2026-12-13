"use client";

import { PAID_FUNDS, type PaidFund } from "@/lib/paid";
import { ErpForm, Field, Submit, AmountInput } from "@/components/erp/form";
import { FileInput } from "@/components/erp/file-input";
import { CountryPhone } from "@/components/erp/country-phone";
import { sendPaidNote } from "@/app/(site)/give/actions";

/**
 * "I have paid": instead of WhatsApp, the donor writes the payment's details
 * for the PSWS Accountant, who finds it in the bank and sends the receipt.
 */
export function PaidForm({ fund }: { fund: PaidFund }) {
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  return (
    <ErpForm action={sendPaidNote} resetOnDone>
      <Field label="Your name" hint="As it should be on the receipt" name="name" wide>
        <input name="name" autoComplete="name" maxLength={80} />
      </Field>
      <Field label="Your mobile" hint="With WhatsApp, for the receipt" name="phone">
        <CountryPhone />
      </Field>
      <Field label="What it is for" name="fund">
        <select name="fund" defaultValue={fund} key={fund}>
          {(Object.keys(PAID_FUNDS) as PaidFund[]).map((k) => (
            <option key={k} value={k}>
              {PAID_FUNDS[k].en}
            </option>
          ))}
        </select>
      </Field>
      <AmountInput name="amount" label="Amount paid" hint="In rupees" />
      <Field label="UPI reference or UTR" hint="12 digits for UPI, as on your payment screen" name="reference" wide>
        <input name="reference" autoComplete="off" maxLength={40} style={{ textTransform: "uppercase" }} />
      </Field>
      <Field label="The day you paid" name="paid_on">
        <input name="paid_on" type="date" defaultValue={today} max={today} />
      </Field>
      <FileInput
        name="shot"
        label="The payment screenshot"
        hint="Optional. Helps the Accountant find it"
        words={{ add: "Add the screenshot", another: "Choose another", remove: "Remove", readying: "Getting it ready…", bad: "Choose a photo or a PDF.", big: "This file is too big (3 MB at most). Add a photo of it instead." }}
      />
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", insetInlineStart: 0, width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", opacity: 0, pointerEvents: "none" }}
      />
      <Submit busy="Sending…">Send to the Accountant</Submit>
    </ErpForm>
  );
}
