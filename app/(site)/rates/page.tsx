import type { Metadata } from "next";
import { fuelPrices, market } from "@/lib/erp/rates";
import { FUELS, RATE_GROUPS, rupees } from "@/lib/rates";
import { holidayDate } from "@/lib/holidays";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import r from "@/components/site/rates.module.css";

export const metadata: Metadata = {
  title: "Rates: money, gold and fuel",
  description: "The Gulf currencies, Tanzania and Rwanda, the dollar, pound and Canadian dollar in rupees; gold per 10 grams, 24 and 22 carat; and fuel prices in Maharashtra.",
};
export const dynamic = "force-dynamic";

/** "2026-12-05" → "Sat 5 Dec 2026"; anything else as it is. */
const day = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? holidayDate(iso) : iso);

/** Rates: what the money people earn abroad is worth in rupees, gold the way the jeweller says it, and fuel. */
export default async function RatesPage() {
  const [m, fuel] = await Promise.all([market(), fuelPrices()]);
  const rate = (code: string) => m?.inr[code] ?? null;
  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div style={{ minWidth: 0 }}>
            <p className={pewe.eyebrow}>Rates · Aaj ka bhaav</p>
            <h1 className={p.title}>
              Today&rsquo;s <em>rates</em>
            </h1>
            <p className={pewe.text}>
              Exchange rates in rupees, gold and silver rates, and fuel prices in Ratnagiri.
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="#money">
                Exchange rates
              </a>
              <a className={pewe.secondary} href="#gold">
                Gold
              </a>
              <a className={pewe.secondary} href="#fuel">
                Fuel
              </a>
            </div>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>Today{m ? ` · ${day(m.date)}` : ""}</p>
            {m ? (
              <ul className={r.big}>
                <li>
                  1 UAE dirham <b>{rate("AED") ? rupees(rate("AED")!) : "—"}</b>
                </li>
                <li>
                  1 Saudi riyal <b>{rate("SAR") ? rupees(rate("SAR")!) : "—"}</b>
                </li>
                <li>
                  24 carat gold, 10 g <b>{m.gold24 ? rupees(m.gold24 * 10) : "—"}</b>
                </li>
              </ul>
            ) : (
              <p className={r.note}>The rates could not be reached just now. Please look again in a little while.</p>
            )}
          </div>
        </div>
      </section>

      <section id="money" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>Exchange rates · Kitne rupaye</p>
          <h2 className={pewe.sectionTitle}>Exchange rates</h2>
          <div className={r.groups}>
            {RATE_GROUPS.map((g) => (
              <div key={g.name} className={r.group}>
                <h3 className={r.groupName}>{g.name}</h3>
                <ul className={r.rows}>
                  {g.currencies.map((c) => {
                    const v = rate(c.code);
                    const per = c.per ?? 1;
                    return (
                      <li key={c.code} className={r.row}>
                        <span>
                          {per > 1 ? `${per.toLocaleString("en-IN")} ` : "1 "}
                          {c.name}
                          <span className={r.code}>{c.code}</span>
                        </span>
                        <span className={r.price}>{v ? rupees(v * per) : "—"}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <p className={r.note}>
            Mid-market rates{m ? ` for ${day(m.date)}` : ""}, from an open daily rates feed. Banks, exchange houses and
            money-transfer apps give a little less.
          </p>
        </div>
      </section>

      <section id="gold" className={pewe.section}>
        <div>
          <p className={pewe.eyebrow}>Gold and silver · Sone ka bhaav</p>
          <h2 className={pewe.sectionTitle}>Gold and silver rates</h2>
          {m?.gold24 ? (
            <div className={r.metals}>
              <div className={r.metal}>
                <p className={r.metalName}>24 carat · 999</p>
                <p className={r.metalPrice}>{rupees(m.gold24 * 10)}</p>
                <p className={r.metalUnit}>for 10 grams · {rupees(m.gold24)} a gram</p>
              </div>
              <div className={r.metal}>
                <p className={r.metalName}>22 carat · 916, for jewellery</p>
                <p className={r.metalPrice}>{rupees(m.gold24 * 0.916 * 10)}</p>
                <p className={r.metalUnit}>for 10 grams · {rupees(m.gold24 * 0.916)} a gram</p>
              </div>
              {m.silverKg && (
                <div className={r.metal}>
                  <p className={r.metalName}>Silver</p>
                  <p className={r.metalPrice}>{rupees(m.silverKg)}</p>
                  <p className={r.metalUnit}>for 1 kilo · {rupees(m.silverKg / 100)} for 10 grams</p>
                </div>
              )}
            </div>
          ) : (
            <p className={r.note}>The gold rate could not be reached just now.</p>
          )}
          {m?.gold24 && m.dubaiGold24Aed && m.inr.AED ? (
            <div className={r.metal} style={{ marginTop: 14, maxWidth: 640 }}>
              <p className={r.metalName}>Dubai and India · 24 carat, 10 grams</p>
              <ul className={r.rows} style={{ marginTop: 8 }}>
                <li className={r.row}>
                  <span>
                    Dubai
                    <span className={r.sub}>AED {(m.dubaiGold24Aed * 10).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                  </span>
                  <span className={r.price}>{rupees(m.dubaiGold24Aed * 10 * m.inr.AED)}</span>
                </li>
                <li className={r.row}>
                  <span>India</span>
                  <span className={r.price}>{rupees(m.gold24 * 10)}</span>
                </li>
              </ul>
              {(() => {
                const dubai = m.dubaiGold24Aed * 10 * m.inr.AED;
                const india = m.gold24 * 10;
                const diff = india - dubai;
                return (
                  <p className={r.metalUnit} style={{ marginTop: 10 }}>
                    Gold in India is <b>{rupees(Math.abs(diff))}</b> ({Math.abs((diff / dubai) * 100).toFixed(1)}%){" "}
                    {diff >= 0 ? "dearer" : "cheaper"} than in Dubai for 10 grams, before GST, VAT and making charges.
                    Bringing gold into India has customs limits and duty: check the rules before you buy.
                  </p>
                );
              })()}
            </div>
          ) : null}
          <p className={r.note}>
            These are approximate rates, worked out from today&rsquo;s world gold price and checked each month against
            the IBJA rate. GST (3%) and making charges are extra. Your jeweller&rsquo;s rate is final. The official daily
            rate is on{" "}
            <a href="https://ibjarates.com/" target="_blank" rel="noopener noreferrer">
              IBJA ↗
            </a>
            .
          </p>
        </div>
      </section>

      <section id="fuel" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>Fuel · Petrol, diesel, gas</p>
          <h2 className={pewe.sectionTitle}>Fuel prices in {fuel?.place ?? "Maharashtra"}</h2>
          {fuel ? (
            <>
              <ul className={r.rows} style={{ maxWidth: 640, marginTop: 22 }}>
                {FUELS.filter((f) => fuel.prices[f.key] != null).map((f) => (
                  <li key={f.key} className={r.row}>
                    <span>{f.name}</span>
                    <span className={r.price}>
                      {rupees(fuel.prices[f.key]!, true)}
                      <span className={r.sub}>a {f.unit}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className={r.note}>
                Checked {day(fuel.checked_on)}
                {fuel.by === "ai" ? " by AI from fuel price websites, once a month" : " by the office"}
                {fuel.as_of ? `; the newest price found was from ${day(fuel.as_of)}` : ""}.
                {fuel.sources.length > 0 && (
                  <>
                    {" "}
                    From:{" "}
                    {fuel.sources.slice(0, 3).map((s, i) => (
                      <span key={s.url}>
                        {i > 0 && " · "}
                        <a href={s.url} target="_blank" rel="noopener noreferrer">
                          {(() => {
                            try {
                              return new URL(s.url).hostname.replace(/^www\./, "");
                            } catch {
                              return "source";
                            }
                          })()}{" "}
                          ↗
                        </a>
                      </span>
                    ))}
                    .
                  </>
                )}{" "}
                The price at the pump is final. LPG prices change on the 1st of each month.
              </p>
            </>
          ) : (
            <p className={r.note}>Fuel prices are checked on the 2nd of each month. The first check is on its way.</p>
          )}
        </div>
      </section>
    </>
  );
}
