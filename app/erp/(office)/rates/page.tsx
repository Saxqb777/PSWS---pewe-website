import { requireUser } from "@/lib/erp/auth";
import { fuelPrices, fuelSet, goldFactor, market } from "@/lib/erp/rates";
import { FUELS, rupees } from "@/lib/rates";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { checkCricketNowAction, checkMarketNowAction, checkNowAction, checkPropertyNowAction, checkShippingNowAction, saveFuelAction, saveLocalMeatAction, saveMarketAction, savePropertyAction, saveShippingAction } from "./actions";
import { marketRates } from "@/lib/erp/market";
import { propertyRates } from "@/lib/erp/property";
import { todayIST } from "@/lib/erp/web-check";
import { CHECK_PLACES, CHECK_PLACE_EN, LOCAL_MEAT, MARKET_ITEMS, whoOf, type MarketId, type MarketPlace } from "@/lib/market";
import { RATE_ROWS, rateText } from "@/lib/property";
import { cricket } from "@/lib/erp/cricket";
import { BUNKER_FUELS, BUNKER_PORTS, ROUTES, shippingDesk } from "@/lib/erp/shipping";
import { shippingAuto } from "@/lib/erp/shipping-check";
import { SHIP_FORM } from "@/lib/erp/shipping-form";

export const metadata = { title: "Rates" };
// "Ask the AI to check now" searches the web: give it the time it needs
export const maxDuration = 300;

/** The office's side of the Rates page: this week's meat prices on the Guhagar side, the fuel prices the checks found, and boxes to correct them. */
export default async function OfficeRatesPage() {
  await requireUser("admin");
  const [fuel, factor, m, day, mk, pr, ship, shipAuto] = await Promise.all([
    fuelPrices(),
    goldFactor(),
    market(),
    cricket(),
    marketRates(),
    propertyRates(),
    shippingDesk(),
    shippingAuto(),
  ]);
  const range = (b: [number, number] | undefined) => (b ? (b[0] === b[1] ? String(b[0]) : `${b[0]}-${b[1]}`) : "");
  const today = todayIST();
  /** "now ₹220-240, typed by the office at Guhagar market on 2026-12-07" or "now ₹460, found by the check (2026-11-29)" */
  const nowText = (id: MarketId, place: MarketPlace) => {
    const b = mk?.rows[id]?.[place];
    const who = mk ? whoOf(mk, id, place) : null;
    if (!b || !who) return "nothing shown now";
    const how = who.by === "office" ? `typed by the office${who.at ? ` at ${CHECK_PLACE_EN[who.at]}` : ""} on ${who.on}` : `found by the check, from ${who.on}`;
    return `now ₹${range(b)}, ${how}`;
  };
  const fuelWho = (side: "here" | "mumbai", key: (typeof FUELS)[number]["key"]) => {
    const set = fuel ? fuelSet(fuel, side, key) : null;
    return set ? (set.by === "office" ? `typed by the office on ${set.on}` : `found by the check, for ${set.on}`) : "";
  };
  return (
    <>
      <PageHead
        title="Rates"
        sub="Money and gold rates update by themselves each day. Petrol and diesel are checked by themselves every morning, and all fuel and gas prices with the gold check on the 2nd of every month. Market rates are checked every week (Mumbai's cooking oil every three days), property rates every month, and cricket every morning. Type the Guhagar side's meat prices once a week just below. You can correct any of them here."
      />

      {/* the one job each week: quick, at the top */}
      <section className={styles.card}>
        <h2 className={styles.h2} style={{ marginTop: 0 }}>
          This week&rsquo;s meat prices, Guhagar side
        </h2>
        <p className={styles.muted} style={{ marginTop: 0 }}>
          Once a week, ask at the shop and type the price: for 1 kg, and eggs for 12. A range like 220-240 is fine. Leave a box empty to keep what is shown now. The Rates page then says where and when each price was checked, and the weekly check on the web never puts an older price over yours.
        </p>
        <ErpForm action={saveLocalMeatAction} className={styles.form}>
          <div className={styles.grid}>
            <Field label="Where you asked" name="at">
              <select name="at" defaultValue="guhagar">
                {CHECK_PLACES.filter((x) => x !== "mumbai").map((x) => (
                  <option key={x} value={x}>
                    {CHECK_PLACE_EN[x]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="The day you asked" name="on">
              <input type="date" name="on" defaultValue={today} max={today} />
            </Field>
            {LOCAL_MEAT.map((id) => {
              const item = MARKET_ITEMS.find((x) => x.id === id)!;
              return (
                <Field key={id} label={item.en} hint={`₹ ${id === "eggs" ? "for 12 eggs" : "a kg"} · ${nowText(id, "konkan")}`} name={id}>
                  <input name={id} inputMode="decimal" placeholder={id === "eggs" ? "84" : "220-240"} autoComplete="off" />
                </Field>
              );
            })}
          </div>
          <Submit>Save this week&rsquo;s prices</Submit>
        </ErpForm>
      </section>

      <section className={styles.card} style={{ marginTop: 16 }}>
        <h2 className={styles.h2} style={{ marginTop: 0 }}>
          Fuel now
        </h2>
        {fuel ? (
          <>
            <p className={styles.muted} style={{ marginTop: 0 }}>
              For {fuel.place} and Mumbai. Last change {fuel.checked_on} {fuel.by === "ai" ? "by a check" : "by the office"}; petrol and diesel last checked{" "}
              {fuel.daily_at ? new Date(fuel.daily_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : fuel.checked_on}; the full check last on {fuel.monthly_on ?? fuel.checked_on}. A price you type stays until a check finds one for a later day.
            </p>
            {fuel.daily_note && <p className={`${styles.banner} ${styles.note}`}>Note from this morning&rsquo;s check: {fuel.daily_note}</p>}
            {fuel.note && <p className={`${styles.banner} ${styles.note}`}>Note from the monthly check: {fuel.note}</p>}
            <ul>
              {FUELS.map((f) => (
                <li key={f.key}>
                  {f.name}: <b>{fuel.prices[f.key] != null ? `${rupees(fuel.prices[f.key]!, true)} a ${f.unit}` : "not found"}</b>
                  {fuel.prices[f.key] != null && <span className={styles.muted}> ({fuelWho("here", f.key)})</span>}
                  {fuel.mumbai?.[f.key] != null && (
                    <span className={styles.muted}>
                      {" "}
                      · Mumbai {rupees(fuel.mumbai[f.key]!, true)} ({fuelWho("mumbai", f.key)})
                    </span>
                  )}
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
          <Submit busy="Searching… (up to a minute)">Check all fuel and gold now</Submit>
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
          On the Rates page, for the Ratnagiri side and Mumbai. Vegetables come by themselves every day from vegetablemarketprice.com. Fish, chicken, mutton and eggs are checked by themselves every week, other groceries every week, and Mumbai&rsquo;s cooking oil every three days. A price the office typed is never replaced by an older one from the web.
          {mk
            ? ` Fish and meat last checked ${mk.checked_on || "not yet"}; groceries ${mk.grocery_on ?? "not yet"}; Mumbai's oil ${mk.oil_on ?? "not yet"}.`
            : " Not checked yet."}
        </p>
        {mk?.note && <p className={`${styles.banner} ${styles.note}`}>Note from the check: {mk.note}</p>}
        <ErpForm action={checkMarketNowAction} className={styles.form}>
          <Submit busy="Searching… (up to two minutes)">Check market rates now</Submit>
        </ErpForm>
        <details style={{ marginTop: 14 }}>
          <summary>Correct the market rates</summary>
          <ErpForm action={saveMarketAction} className={styles.form}>
            <p className={styles.muted}>
              Type a range like 30-40, or one price like 35. Leave a box empty to show nothing. Only the boxes you change are marked as the office&rsquo;s, dated today; the rest keep where they came from.
            </p>
            <Field label="Where the Ratnagiri side's prices you change were asked" name="at">
              <select name="at" defaultValue="guhagar">
                {CHECK_PLACES.filter((x) => x !== "mumbai").map((x) => (
                  <option key={x} value={x}>
                    {CHECK_PLACE_EN[x]}
                  </option>
                ))}
              </select>
            </Field>
            {MARKET_ITEMS.filter((x) => x.group !== "veg").map((x) => (
              <div key={x.id} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 10 }}>
                <Field label={`${x.en}, Ratnagiri side`} hint={`₹ a ${x.unit} · ${nowText(x.id, "konkan")}`} name={`${x.id}_konkan`}>
                  <input name={`${x.id}_konkan`} defaultValue={range(mk?.rows[x.id]?.konkan)} />
                </Field>
                <Field label={`${x.en}, Mumbai`} hint={`₹ a ${x.unit} · ${nowText(x.id, "mumbai")}`} name={`${x.id}_mumbai`}>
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
        <p className={styles.muted}>
          It also fills itself once a week from published prices (fuel, the container index, freight, rate rises, and berthing delays at Nhava Sheva and Mundra). The page shows, number by number, whichever is newer: what you typed or what the check found.{" "}
          {shipAuto ? `Last checked ${shipAuto.checked_on}.` : "Not checked yet."}
        </p>
        {shipAuto?.note && <p className={`${styles.banner} ${styles.note}`}>Note from the check: {shipAuto.note}</p>}
        {shipAuto && shipAuto.sources.length > 0 && (
          <details>
            <summary>Where the check found them ({shipAuto.sources.length})</summary>
            <ul className={styles.muted}>
              {shipAuto.sources.slice(0, 8).map((x) => (
                <li key={x.url}>
                  <a href={x.url} target="_blank" rel="noopener noreferrer">
                    {x.title}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
        <ErpForm action={checkShippingNowAction} className={styles.form}>
          <Submit busy="Searching… (up to three minutes)">Check shipping prices now</Submit>
        </ErpForm>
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
        {m ? ` Silver: the world price × ${m.silverFactor.toFixed(4)}, set each month from IBJA's silver rate.` : ""}
        {m?.silverKg ? ` Today: ${rupees(m.silverKg)} a kilo.` : ""}
      </p>
    </>
  );
}
