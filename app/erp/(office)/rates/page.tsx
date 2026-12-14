import { requireUser } from "@/lib/erp/auth";
import { fuelPrices, goldFactor, market } from "@/lib/erp/rates";
import { FUELS, rupees } from "@/lib/rates";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { checkCricketNowAction, checkMarketNowAction, checkNowAction, checkPropertyNowAction, saveFuelAction, saveMarketAction, savePropertyAction, saveShippingAction } from "./actions";
import { marketRates } from "@/lib/erp/market";
import { propertyRates } from "@/lib/erp/property";
import { MARKET_ITEMS } from "@/lib/market";
import { RATE_ROWS, rateText } from "@/lib/property";
import { cricket } from "@/lib/erp/cricket";
import { BUNKER_FUELS, BUNKER_PORTS, ROUTES, shippingDesk } from "@/lib/erp/shipping";
import { SHIP_FORM } from "@/lib/erp/shipping-form";

export const metadata = { title: "Rates" };
// "Ask the AI to check now" searches the web: give it the time it needs
export const maxDuration = 300;

/** The office's side of the Rates page: the fuel prices the AI found each month, and a box to correct them. */
export default async function OfficeRatesPage() {
  await requireUser("admin");
  const [fuel, factor, m, day, mk, pr, ship] = await Promise.all([fuelPrices(), goldFactor(), market(), cricket(), marketRates(), propertyRates(), shippingDesk()]);
  const range = (b: [number, number] | undefined) => (b ? (b[0] === b[1] ? String(b[0]) : `${b[0]}-${b[1]}`) : "");
  return (
    <>
      <PageHead
        title="Rates"
        sub="Money and gold rates update by themselves each day. Fuel prices are checked by themselves on the 2nd of every month, market rates every week, property rates every month, and cricket every morning. You can correct any of them here."
      />
      <section className={styles.card}>
        <h2 className={styles.h2} style={{ marginTop: 0 }}>
          Fuel now
        </h2>
        {fuel ? (
          <>
            <p className={styles.muted} style={{ marginTop: 0 }}>
              For {fuel.place}, checked {fuel.checked_on} {fuel.by === "ai" ? "by itself" : "by the office"}
              {fuel.as_of ? `; the newest price found was from ${fuel.as_of}` : ""}.
            </p>
            {fuel.note && <p className={`${styles.banner} ${styles.note}`}>Note from the check: {fuel.note}</p>}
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
          <p>No fuel prices yet. Check now, or type them below.</p>
        )}
        <ErpForm action={checkNowAction} className={styles.form}>
          <Submit busy="Searching… (up to a minute)">Check now</Submit>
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
          Checked by itself each morning at about 9 am.
          {day ? ` Last checked ${new Date(day.checked_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}: ${day.today.length} match${day.today.length === 1 ? "" : "es"} that day.` : " Not checked yet."}
        </p>
        <ErpForm action={checkCricketNowAction} className={styles.form}>
          <Submit busy="Searching… (up to a minute)">Check cricket now</Submit>
        </ErpForm>
      </section>

      <section className={styles.card} style={{ marginTop: 16 }}>
        <h2 className={styles.h2} style={{ marginTop: 0 }}>
          Market rates
        </h2>
        <p className={styles.muted} style={{ marginTop: 0 }}>
          On the Rates page, for the Ratnagiri side and Mumbai. Vegetables come by themselves every day from vegetablemarketprice.com. Fish, chicken, mutton and eggs are checked by themselves every week.
          {mk ? ` Last checked ${mk.checked_on} ${mk.by === "ai" ? "by itself" : "by the office"}.` : " Not checked yet."}
        </p>
        {mk?.note && <p className={`${styles.banner} ${styles.note}`}>Note from the check: {mk.note}</p>}
        <ErpForm action={checkMarketNowAction} className={styles.form}>
          <Submit busy="Searching… (up to two minutes)">Check market rates now</Submit>
        </ErpForm>
        <details style={{ marginTop: 14 }}>
          <summary>Correct the market rates</summary>
          <ErpForm action={saveMarketAction} className={styles.form}>
            <p className={styles.muted}>Type a range like 30-40, or one price like 35. Leave a box empty to show nothing.</p>
            {MARKET_ITEMS.filter((x) => x.group !== "veg").map((x) => (
              <div key={x.id} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <Field label={`${x.en}, Ratnagiri side`} hint={`₹ a ${x.unit}`} name={`${x.id}_konkan`}>
                  <input name={`${x.id}_konkan`} defaultValue={range(mk?.rows[x.id]?.konkan)} />
                </Field>
                <Field label={`${x.en}, Mumbai`} hint={`₹ a ${x.unit}`} name={`${x.id}_mumbai`}>
                  <input name={`${x.id}_mumbai`} defaultValue={range(mk?.rows[x.id]?.mumbai)} />
                </Field>
              </div>
            ))}
            <Submit>Save the market rates</Submit>
          </ErpForm>
        </details>
      </section>

      <section className={styles.card} style={{ marginTop: 16 }}>
        <h2 className={styles.h2} style={{ marginTop: 0 }}>
          Property rates
        </h2>
        <p className={styles.muted} style={{ marginTop: 0 }}>
          The rate book on the Property and land page. Checked by itself every month.{" "}
          {pr.by === "start" ? "Showing the starting figures from December 2026." : `Last checked ${pr.checked_on} ${pr.by === "ai" ? "by itself" : "by the office"}.`}
        </p>
        {pr.note && <p className={`${styles.banner} ${styles.note}`}>Note from the check: {pr.note}</p>}
        <ErpForm action={checkPropertyNowAction} className={styles.form}>
          <Submit busy="Searching… (up to two minutes)">Check property rates now</Submit>
        </ErpForm>
        <details style={{ marginTop: 14 }}>
          <summary>Correct the property rates</summary>
          <ErpForm action={savePropertyAction} className={styles.form}>
            <p className={styles.muted}>Type a range like 2500-3200 in rupees, per the unit shown.</p>
            {RATE_ROWS.map((r) => (
              <Field key={r.id} label={r.en} hint={`₹ ${r.unit === "sqft" ? "a sq ft" : r.unit === "acre" ? "an acre" : "a guntha"} · now ${rateText(pr.rows[r.id] ?? r.start)}`} name={r.id}>
                <input name={r.id} defaultValue={range(pr.rows[r.id] ?? r.start)} />
              </Field>
            ))}
            <Submit>Save the property rates</Submit>
          </ErpForm>
        </details>
      </section>

      <section className={styles.card} style={{ marginTop: 16 }}>
        <h2 className={styles.h2} style={{ marginTop: 0 }}>
          Shipping desk
        </h2>
        <p className={styles.muted} style={{ marginTop: 0 }}>
          The &ldquo;This week&rdquo; numbers in the shipping desk on the Gulf &amp; Shipping page (it was on the Rates page). Type them once a week, in US dollars, from the prices your shipping line, agent or a trade report gives. Leave a box empty to show nothing.
          {ship?.week ? ` Last typed for the week of ${ship.week}.` : " Nothing typed yet."}
        </p>
        <ErpForm action={saveShippingAction} className={styles.form}>
          <Field label="For the week of" name="week">
            <input type="date" name="week" defaultValue={ship?.week ?? ""} />
          </Field>
          <p className={styles.muted} style={{ margin: "4px 0 0" }}>
            <b>Ships&rsquo; fuel (bunker)</b>, US$ a tonne
          </p>
          {BUNKER_PORTS.map((port) => (
            <div key={port} style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
              {BUNKER_FUELS.map((fuel) => (
                <Field key={fuel} label={`${SHIP_FORM.fuel[fuel]}, ${SHIP_FORM.port[port]}`} name={`b_${port}_${fuel}`}>
                  <input name={`b_${port}_${fuel}`} inputMode="decimal" defaultValue={ship?.bunker[port][fuel] ?? ""} />
                </Field>
              ))}
            </div>
          ))}
          <Field label="World Container Index (Drewry)" hint="US$ a 40 ft box, the world average" name="wci">
            <input name="wci" inputMode="decimal" defaultValue={ship?.wci ?? ""} />
          </Field>
          <p className={styles.muted} style={{ margin: "4px 0 0" }}>
            <b>Sea freight from Nhava Sheva</b>, US$ a box
          </p>
          {ROUTES.map((route) => (
            <div key={route} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label={`→ ${SHIP_FORM.route[route]}, 20 ft`} name={`r_${route}_20`}>
                <input name={`r_${route}_20`} inputMode="decimal" defaultValue={ship?.lanes[route].c20 ?? ""} />
              </Field>
              <Field label={`→ ${SHIP_FORM.route[route]}, 40 ft`} name={`r_${route}_40`}>
                <input name={`r_${route}_40`} inputMode="decimal" defaultValue={ship?.lanes[route].c40 ?? ""} />
              </Field>
            </div>
          ))}
          <Field label="Rate rises announced (GRI)" hint="A short note, for example a line's rise per box from a date. No names of people." name="gri">
            <textarea name="gri" rows={3} maxLength={400} defaultValue={ship?.gri ?? ""} />
          </Field>
          <Submit>Save the shipping desk</Submit>
        </ErpForm>
      </section>

      <p className={styles.muted} style={{ marginTop: 16 }}>
        Gold: the world price × {factor.toFixed(4)} (India&rsquo;s duty and market premium, set each month from Mumbai&rsquo;s rate).
        {m?.gold24 ? ` Today 24 carat: ${rupees(m.gold24 * 10)} for 10 grams.` : ""}
      </p>
    </>
  );
}
