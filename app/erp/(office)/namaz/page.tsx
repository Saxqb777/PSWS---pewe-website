import { requireNamazKeeper } from "@/lib/erp/auth";
import { JAMAAT_LABEL, JAMAAT_NAMES, jamaatTimes } from "@/lib/erp/jamaat";
import { namazTimes } from "@/lib/namaz";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { saveNamaz } from "./actions";

export const metadata = { title: "Namaz times" };

/** The jamaat times at the village, as the board says them. The start times come from the sun on their own. */
export default async function NamazPage() {
  await requireNamazKeeper();
  const j = await jamaatTimes();
  const t = namazTimes();
  const starts: Record<string, string> = { fajr: t.fajr, zuhr: t.zuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha, jumuah: t.zuhr };
  return (
    <>
      <PageHead title="Namaz times" sub="The jamaat times as the board at the village says them. The front page shows these beside the start times, which the sun gives each day." />
      <ErpForm action={saveNamaz}>
        <div className={styles.grid}>
          {JAMAAT_NAMES.map((name) => (
            <Field key={name} label={JAMAAT_LABEL[name]} hint={name === "maghrib" ? `Leave empty to follow the sun (today ${starts[name]})` : name === "jumuah" ? "Optional" : `Starts today at ${starts[name]}`} name={name}>
              <input name={name} defaultValue={j[name] ?? ""} placeholder={name === "maghrib" ? "" : starts[name]} autoComplete="off" inputMode="numeric" />
            </Field>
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
