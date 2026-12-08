import type { Metadata } from "next";
import { SeeAlso } from "@/components/site/see-also";
import { PLACES_NAV } from "@/lib/nav";
import { after } from "next/server";
import { ensureRatesFresh, fuelPrices, market } from "@/lib/erp/rates";
import { ensureMarketFresh, marketRates } from "@/lib/erp/market";
import { VEG_SOURCE, vegPrices } from "@/lib/erp/veg-prices";
import { MARKET_ITEMS, bandText } from "@/lib/market";
import { MARKET } from "@/lib/i18n/market";
import { FUELS, RATE_GROUPS, rupees } from "@/lib/rates";
import { holidayDate } from "@/lib/holidays";
import { HTML_LANG, RTL, dateIn } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { RATES, SILVER } from "@/lib/i18n/rates";
import { PageTools } from "@/components/site/page-tools";
import { RatesCalculator } from "@/components/site/rates-calculator";
import dl from "@/components/site/daily.module.css";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import r from "@/components/site/rates.module.css";

export const metadata: Metadata = {
  title: "Rates: money, gold and fuel",
  description: "The Gulf currencies, Tanzania and Rwanda, the dollar, euro, pound and Canadian dollar in rupees; gold per 10 grams, 24 and 22 carat; and fuel prices in Maharashtra.",
};
export const dynamic = "force-dynamic";
// the background fuel check (when the prices are missing or old) needs time after the page is sent
export const maxDuration = 300;

/** "2026-12-05" → "Sat 5 Dec 2026"; anything else as it is. */
const day = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? holidayDate(iso) : iso);

/** Rates: today's dirham, riyal and gold first; the calculator; then every rate. */
export default async function RatesPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = RATES[lang];
  const sv = SILVER[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const [m, fuel, saved, veg] = await Promise.all([market(), fuelPrices(), marketRates(), vegPrices()]);
  // vegetables from today's page, fish and meat from the weekly check
  const mk = saved || veg ? { ...(saved ?? { checked_on: veg!.date, by: "ai" as const, sources: [] }), rows: { ...(saved?.rows ?? {}), ...(veg?.rows ?? {}) } } : null;
  const mt = MARKET[lang];
  // missing or old fuel prices, or market rates a week old: fetch them after the page has gone out
  after(() => Promise.all([ensureRatesFresh(), ensureMarketFresh()]));
  const rate = (code: string) => m?.inr[code] ?? null;
  const currencies = RATE_GROUPS.flatMap((g) => g.currencies.map((x) => ({ code: x.code, name: x.name })));
  return (
    <>
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div {...say} className={r.headPair}>
          <div>
          <p className={pewe.eyebrow}>{t.eyebrow}</p>
          <h1 className={p.title}>
            {t.title} <em>{t.titleEm}</em>
          </h1>
          <div className={`${pewe.plate} ${p.plateBody} ${r.today}`}>
            <p className={p.plateTitle}>
              {t.today}
              {m ? ` · ${dateIn(lang, m.date)}` : ""}
            </p>
            {m ? (
              <ul className={r.big}>
                <li>
                  {t.aed} <b>{rate("AED") ? rupees(rate("AED")!, true) : "—"}</b>
                </li>
                <li>
                  {t.sar} <b>{rate("SAR") ? rupees(rate("SAR")!, true) : "—"}</b>
                </li>
                <li>
                  {t.gold10} <b>{m.gold24 ? rupees(m.gold24 * 10) : "—"}</b>
                </li>
                <li>
                  {sv.plate} <b>{m.silverKg ? rupees(m.silverKg) : "—"}</b>
                </li>
              </ul>
            ) : (
              <p className={r.note}>{t.noRates}</p>
            )}
          </div>
          </div>
          {m && (
            <div id="calculator" className={r.calcCol}>
              <h2 className={`${pewe.sectionTitle} ${r.calcTitle}`}>{t.calc.title}</h2>
              <RatesCalculator lang={lang} inr={m.inr} currencies={currencies} gold24={m.gold24} silverKg={m.silverKg} dubaiGold24Aed={m.dubaiGold24Aed} dubaiSilverKgAed={m.dubaiSilverKgAed} />
            </div>
          )}
        </div>
      </section>

      <section id="money" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.money}</h2>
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
            {m ? `${dateIn(lang, m.date)}. ` : ""}
            {t.moneyNote}
          </p>
        </div>
      </section>

      <section id="gold" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.metals}</h2>
          {m?.gold24 ? (
            <div className={r.metals}>
              <div className={r.metal}>
                <p className={r.metalName}>{t.k24}</p>
                <p className={r.metalPrice}>{rupees(m.gold24 * 10)}</p>
                <p className={r.metalUnit}>
                  {t.per10} · {rupees(m.gold24)} {t.perGram}
                </p>
              </div>
              <div className={r.metal}>
                <p className={r.metalName}>{t.k22}</p>
                <p className={r.metalPrice}>{rupees(m.gold24 * 0.916 * 10)}</p>
                <p className={r.metalUnit}>
                  {t.per10} · {rupees(m.gold24 * 0.916)} {t.perGram}
                </p>
              </div>
              {m.silverKg && (
                <>
                  <div className={r.metal}>
                    <p className={r.metalName}>{sv.s999}</p>
                    <p className={r.metalPrice}>{rupees(m.silverKg)}</p>
                    <p className={r.metalUnit}>
                      {t.perKg} · {rupees(m.silverKg / 100)} {t.per10} · {rupees(m.silverKg / 1000, true)} {t.perGram}
                    </p>
                  </div>
                  <div className={r.metal}>
                    <p className={r.metalName}>{sv.s925}</p>
                    <p className={r.metalPrice}>{rupees((m.silverKg * 0.925) / 100)}</p>
                    <p className={r.metalUnit}>
                      {t.per10} · {rupees((m.silverKg * 0.925) / 1000, true)} {t.perGram}
                    </p>
                  </div>
                </>
              )}
            </div>
          ) : (
            <p className={r.note}>The gold rate could not be reached just now.</p>
          )}
          <div className={r.dubaiPair}>
          {m?.gold24 && m.dubaiGold24Aed && m.inr.AED ? (
            <div className={r.metal}>
              <p className={r.metalName}>{t.dubai}</p>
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
          {m?.silverKg && m.dubaiSilverKgAed && m.inr.AED ? (
            <div className={r.metal}>
              <p className={r.metalName}>{sv.dubai}</p>
              <ul className={r.rows} style={{ marginTop: 8 }}>
                <li className={r.row}>
                  <span>
                    Dubai
                    <span className={r.sub}>AED {m.dubaiSilverKgAed.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                  </span>
                  <span className={r.price}>{rupees(m.dubaiSilverKgAed * m.inr.AED)}</span>
                </li>
                <li className={r.row}>
                  <span>India</span>
                  <span className={r.price}>{rupees(m.silverKg)}</span>
                </li>
              </ul>
              {(() => {
                const dubai = m.dubaiSilverKgAed * m.inr.AED;
                const diff = m.silverKg - dubai;
                const pct = Math.abs((diff / dubai) * 100).toFixed(1);
                return <p className={r.metalUnit} style={{ marginTop: 10 }}>{diff >= 0 ? sv.dearer(rupees(Math.abs(diff)), pct) : sv.cheaper(rupees(Math.abs(diff)), pct)}</p>;
              })()}
            </div>
          ) : null}
          </div>
          <p className={r.note}>{sv.note}</p>
          <p className={r.note}>
            {t.goldNote}{" "}
            <a href="https://ibjarates.com/" target="_blank" rel="noopener noreferrer">
              IBJA ↗
            </a>
          </p>
          <SeeAlso lang={lang} items={[{ href: lang === "en" ? "/zakat" : `/zakat?lang=${lang}`, label: PLACES_NAV.zakat.name[lang], icon: "zakat" }]} />
        </div>
      </section>

      <section id="fuel" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{fuel?.mumbai ? t.fuelBoth : t.fuel(fuel?.place ?? "Maharashtra")}</h2>
          {fuel ? (
            <>
              {/* Guhagar side and Mumbai, side by side; Mumbai once a check has found it */}
              <div className={r.fuelTable} style={{ marginTop: 22 }}>
                {fuel.mumbai && (
                  <div className={r.fuelHead}>
                    <span />
                    <span>{t.nearUs}</span>
                    <span>{t.mumbai}</span>
                  </div>
                )}
                {FUELS.filter((f) => fuel.prices[f.key] != null || fuel.mumbai?.[f.key] != null).map((f) => (
                  <div key={f.key} className={fuel.mumbai ? r.fuelRow : r.fuelRowOne}>
                    <span>
                      {f.name}
                      <small>a {f.unit}</small>
                    </span>
                    <b>{fuel.prices[f.key] != null ? rupees(fuel.prices[f.key]!, true) : "—"}</b>
                    {fuel.mumbai && <b>{fuel.mumbai[f.key] != null ? rupees(fuel.mumbai[f.key]!, true) : "—"}</b>}
                  </div>
                ))}
              </div>
              <p className={r.note}>{t.fuelSeen(day(fuel.checked_on))}</p>
            </>
          ) : (
            <p className={r.note}>{t.fuelWait}</p>
          )}
        </div>
      </section>

      <section id="market" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{mt.title}</h2>
          <p className={r.note}>{mt.line}</p>
          {mk ? (
            <>
              {(["veg", "fish", "meat"] as const).map((g) => {
                const items = MARKET_ITEMS.filter((x) => x.group === g && (mk.rows[x.id]?.konkan || mk.rows[x.id]?.mumbai));
                if (!items.length) return null;
                return (
                  <div key={g} className={`${r.fuelTable} ${r.market}`} style={{ marginTop: 22 }}>
                    <div className={r.fuelHead}>
                      <span>{mt.groups[g]}</span>
                      <span>{t.nearUs}</span>
                      <span>{t.mumbai}</span>
                    </div>
                    {items.map((x) => (
                      <div key={x.id} className={r.fuelRow}>
                        <span>
                          {mt.names[x.id]}
                          <small>{x.unit === "dozen" ? mt.dozen : mt.kg}</small>
                        </span>
                        <b>{mk.rows[x.id]?.konkan ? bandText(mk.rows[x.id]!.konkan!) : "—"}</b>
                        <b>{mk.rows[x.id]?.mumbai ? bandText(mk.rows[x.id]!.mumbai!) : "—"}</b>
                      </div>
                    ))}
                  </div>
                );
              })}
              {veg && (
                <p className={r.note}>
                  {mt.vegSeen(day(veg.date))}{" "}
                  <a href={VEG_SOURCE} target="_blank" rel="noopener noreferrer">
                    vegetablemarketprice.com
                  </a>
                </p>
              )}
              {saved && <p className={r.note}>{mt.seen(day(saved.checked_on))}</p>}
            </>
          ) : (
            <p className={r.note}>{mt.wait}</p>
          )}
          <SeeAlso
            lang={lang}
            items={[
              { href: lang === "en" ? "/property" : `/property?lang=${lang}`, label: PLACES_NAV.property.name[lang], icon: "property" },
              { href: lang === "en" ? "/zakat" : `/zakat?lang=${lang}`, label: PLACES_NAV.zakat.name[lang], icon: "zakat" },
            ]}
          />
        </div>
      </section>
    </>
  );
}
