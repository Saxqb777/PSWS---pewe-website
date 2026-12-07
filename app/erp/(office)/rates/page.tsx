import { requireUser } from "@/lib/erp/auth";
import { fuelPrices, goldFactor, market } from "@/lib/erp/rates";
import { FUELS, rupees } from "@/lib/rates";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { checkCricketNowAction, checkNowAction, saveFuelAction } from "./actions";
import { cricket } from "@/lib/erp/cricket";

export const metadata = { title: "Rates" };
// "Ask the AI to check now" searches the web: give it the time it needs
export const maxDuration = 300;

/** The office's side of the Rates page: the fuel prices the AI found each month, and a box to correct them. */
export default async function OfficeRatesPage() {
  await requireUser("admin");
  const [fuel, factor, m, day] = await Promise.all([fuelPrices(), goldFactor(), market(), cricket()]);
  return (
    <>
      <PageHead
        title="Rates"
        sub="Money and gold rates update by themselves each day. Fuel prices are checked by the AI on the 2nd of every month, and cricket every morning. You can correct any fuel price here."
      />
      <section className={styles.card}>
        <h2 className={styles.h2} style={{ marginTop: 0 }}>
          Fuel now
        </h2>
        {fuel ? (
          <>
            <p className={styles.muted} style={{ marginTop: 0 }}>
              For {fuel.place}, checked {fuel.checked_on} {fuel.by === "ai" ? "by the AI" : "by the office"}
              {fuel.as_of ? `; the newest price found was from ${fuel.as_of}` : ""}.
            </p>
            {fuel.note && <p className={`${styles.banner} ${styles.note}`}>AI&rsquo;s note: {fuel.note}</p>}
            <ul>
              {FUELS.map((f) => (
                <li key={f.key}>
                  {f.name}: <b>{fuel.prices[f.key] != null ? `${rupees(fuel.prices[f.key]!, true)} a ${f.unit}` : "not found"}</b>
                </li>
              ))}
            </ul>
            {fuel.sources.length > 0 && (
              <p className={styles.muted}>
                From:{" "}
                {fuel.sources.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && " · "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.title || new URL(s.url).hostname}
                    </a>
                  </span>
                ))}
              </p>
            )}
          </>
        ) : (
          <p>No fuel prices yet. Ask the AI now, or type them below.</p>
        )}
        <ErpForm action={checkNowAction} className={styles.form}>
          <Submit busy="The AI is searching… (up to a minute)">Ask the AI to check now</Submit>
        </ErpForm>
      </section>

      <section className={styles.card} style={{ marginTop: 16 }}>
        <h2 className={styles.h2} style={{ marginTop: 0 }}>
          Correct the fuel prices
        </h2>
        <ErpForm action={saveFuelAction} className={styles.form}>
          <Field label="For which place" name="place">
            <input name="place" defaultValue={fuel?.place ?? "Ratnagiri"} maxLength={40} />
          </Field>
          {FUELS.map((f) => (
            <Field key={f.key} label={f.name} hint={`Rupees a ${f.unit}`} name={f.key}>
              <input name={f.key} inputMode="decimal" defaultValue={fuel?.prices[f.key] ?? ""} />
            </Field>
          ))}
          <Submit>Save the prices</Submit>
        </ErpForm>
      </section>

      <section className={styles.card} style={{ marginTop: 16 }}>
        <h2 className={styles.h2} style={{ marginTop: 0 }}>
          Cricket
        </h2>
        <p className={styles.muted} style={{ marginTop: 0 }}>
          Checked by the AI each morning at about 9 am.
          {day ? ` Last checked ${new Date(day.checked_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}: ${day.today.length} match${day.today.length === 1 ? "" : "es"} that day.` : " Not checked yet."}
        </p>
        <ErpForm action={checkCricketNowAction} className={styles.form}>
          <Submit busy="The AI is searching… (up to a minute)">Check cricket now</Submit>
        </ErpForm>
      </section>

      <p className={styles.muted} style={{ marginTop: 16 }}>
        Gold: the world price × {factor.toFixed(4)} (India&rsquo;s duty and market premium, set each month from Mumbai&rsquo;s rate).
        {m?.gold24 ? ` Today 24 carat: ${rupees(m.gold24 * 10)} for 10 grams.` : ""}
      </p>
    </>
  );
}
