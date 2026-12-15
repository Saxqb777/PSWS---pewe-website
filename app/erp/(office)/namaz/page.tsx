import { Fragment } from "react";
import { requireNamazKeeper } from "@/lib/erp/auth";
import { JAMAAT_LABEL, JAMAAT_NAMES, jamaatTimes } from "@/lib/erp/jamaat";
import { namazTimes } from "@/lib/namaz";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { saveNamaz } from "./actions";

export const metadata = { title: "Namaz times" };

/** The azaan and jamaat times at the village, as the masjid gives them. An empty azaan falls back to the start time the sun gives. */
export default async function NamazPage() {
  await requireNamazKeeper();
  const j = await jamaatTimes();
  const t = namazTimes();
  const starts: Record<string, string> = { fajr: t.fajr, zuhr: t.zuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha, jumuah: t.zuhr };
  return (
    <>
      <PageHead title="Namaz times" sub="The azaan and jamaat times as the masjid gives them. An empty azaan shows the start time the sun gives each day." />
      <ErpForm action={saveNamaz}>
        <div className={styles.grid}>
          {JAMAAT_NAMES.map((name) => (
            <Fragment key={name}>
              <Field label={`${JAMAAT_LABEL[name]} · azaan`} hint={name === "jumuah" ? "Optional" : `Empty: the start time, today ${starts[name]}`} name={`azaan_${name}`}>
                <input name={`azaan_${name}`} defaultValue={j.azaan?.[name] ?? ""} placeholder={starts[name]} autoComplete="off" inputMode="numeric" />
              </Field>
              {name === "jumuah" && (
                <Field label={`${JAMAAT_LABEL.jumuah} · khutba`} hint="Optional: when the khutba starts" name="khutba_jumuah">
                  <input name="khutba_jumuah" defaultValue={j.khutba ?? ""} autoComplete="off" inputMode="numeric" />
                </Field>
              )}
              <Field label={`${JAMAAT_LABEL[name]} · jamaat`} hint={name === "maghrib" ? "Empty: straight after the azaan" : name === "jumuah" ? "Optional" : "The namaz itself"} name={name}>
                <input name={name} defaultValue={j[name] ?? ""} autoComplete="off" inputMode="numeric" />
              </Field>
            </Fragment>
          ))}
        </div>
        <p className={styles.muted}>Type 5:55 or 5:55 am. Change these when the board changes, with the season.</p>
        <div className={styles.actions}>
          <Submit>Save</Submit>
        </div>
      </ErpForm>
    </>
  );
}
