import type { Metadata } from "next";
import { rateMoves } from "@/lib/erp/rate-moves";
import { Move } from "@/components/site/move";
import { SeeAlso } from "@/components/site/see-also";
import { PLACES_NAV } from "@/lib/nav";
import { after } from "next/server";
import { ensureRatesFresh, fuelPrices, market } from "@/lib/erp/rates";
import { ensureMarketFresh, marketRates } from "@/lib/erp/market";
import { VEG_SOURCE, vegPrices } from "@/lib/erp/veg-prices";
import { inTime } from "@/lib/in-time";
import { MARKET_ITEMS, OLD_AFTER_DAYS, bandText, daysFrom, whoOf } from "@/lib/market";
import { MARKET } from "@/lib/i18n/market";
import { FUELS, RATE_GROUPS, rupees, type FuelKey } from "@/lib/rates";
import { fuelSet, type FuelSide } from "@/lib/erp/rates-merge";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { CRUDE, MARKET_MORE, RATES, SILVER } from "@/lib/i18n/rates";
import { CHECK } from "@/lib/i18n/check";
import { CheckNote } from "@/components/site/check-note";
import { PageHead } from "@/components/site/page-head";
import { ShareWA } from "@/components/site/share-wa";
import { RatesCalculator } from "@/components/site/rates-calculator";
import { Change, MarketsPart, ShippingPart, when } from "@/components/site/rates-more";
import { brentQuote, coinQuotes, indexQuotes } from "@/lib/markets";
import { MARKETS } from "@/lib/i18n/markets";
import { SHIPPING } from "@/lib/i18n/shipping";
import dl from "@/components/site/daily.module.css";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import r from "@/components/site/rates.module.css";

export const metadata: Metadata = {
  title: "Rates: money, gold and fuel",
  description: "The Gulf currencies, Tanzania and Rwanda, the dollar, euro, pound and Canadian dollar in rupees; gold per 10 grams, 24 and 22 carat; and fuel prices in Maharashtra.",
};
// the background fuel check (when the prices are missing or old) needs time after the page is sent
export const maxDuration = 300;

/** GST on gold and silver bought in India: 3% of the price, on top of the rate (which already holds the import duty). */
const GST = 1.03;
/** litres in a barrel of crude oil */
const BARREL_LITRES = 158.987;
/** the money feed is daily: a day older than this is said to be late */
const MONEY_LATE_DAYS = 2;
/** fuel checked each morning is marked with its day after a week; fuel checked each month, after five weeks */
const DAILY_FUEL: FuelKey[] = ["petrol", "diesel"];
const fuelOldAfter = (k: FuelKey) => (DAILY_FUEL.includes(k) ? OLD_AFTER_DAYS : 35);
const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

/** Rates: today's dirham, riyal and gold first; the calculator; then every rate. */
/** the jump buttons under today's rates, and "Show all" on the long lists */
const JUMP: Record<Lang, { money: string; gold: string; fuel: string; market: string; all: (n: number) => string }> = {
  en: { money: "Money", gold: "Gold and silver", fuel: "Fuel", market: "Vegetables, fish, meat, groceries", all: (n) => `Show all ${n}` },
  hn: { money: "Paisa", gold: "Sona chaandi", fuel: "Petrol", market: "Sabzi, machhli, gosht, kirana", all: (n) => `Sab ${n} dikhaiye` },
  hi: { money: "पैसा", gold: "सोना चाँदी", fuel: "पेट्रोल", market: "सब्ज़ी, मछली, गोश्त, किराना", all: (n) => `सभी ${n} दिखाइए` },
  mr: { money: "पैसे", gold: "सोने चांदी", fuel: "इंधन", market: "भाजी, मासे, मटण, किराणा", all: (n) => `सर्व ${n} दाखवा` },
  ur: { money: "پیسہ", gold: "سونا چاندی", fuel: "پیٹرول", market: "سبزی، مچھلی، گوشت، کریانہ", all: (n) => `سب ${n} دکھائیے` },
  ar: { money: "العملات", gold: "الذهب والفضة", fuel: "الوقود", market: "خضار، سمك، لحم، بقالة", all: (n) => `اعرض الكل (${n})` },
};

/** beside a price: "wholesale" when that is what was found; under a vegetable, the market price */
const WHOLESALE: Record<Lang, string> = { en: "wholesale", hn: "wholesale", hi: "थोक", mr: "घाऊक", ur: "تھوک", ar: "بالجملة" };
const MARKET_PRICE: Record<Lang, (n: number) => string> = {
  en: (n) => `market ₹${n}`,
  hn: (n) => `mandi ₹${n}`,
  hi: (n) => `मंडी ₹${n}`,
  mr: (n) => `बाजार ₹${n}`,
  ur: (n) => `منڈی ₹${n}`,
  ar: (n) => `سعر السوق ₹${n}`,
};

export default async function RatesPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = RATES[lang];
  const sv = SILVER[lang];
  const mm = MARKET_MORE[lang];
  const cr = CRUDE[lang];
  const today = todayIST();
  /** "2026-12-05" → "Sat 5 Dec 2026", in the page's language; anything else as it is */
  const day = (iso: string) => dateIn(lang, iso);
  /** "2026-12-05" → "5 Dec", for the small lines under a price */
  const short = (iso: string) => dateIn(lang, iso, { year: false, weekday: false });
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  // an outside price page that is slow is left out this time, never waited on
  const [m, fuel, saved, veg, indices, coins, brent] = await Promise.all([
    inTime(market(), 3000, null),
    inTime(fuelPrices(), 3000, null),
    inTime(marketRates(), 3000, null),
    inTime(vegPrices(), 3000, null),
    inTime(indexQuotes(), 3000, []),
    inTime(coinQuotes(), 3000, null),
    inTime(brentQuote(), 3000, null),
  ]);
  // vegetables only from today's page (an old weekly check's vegetables, still in the saved rates, are never shown);
  // fish, meat and groceries from their checks and the office
  const savedRows = Object.fromEntries(Object.entries(saved?.rows ?? {}).filter(([id]) => MARKET_ITEMS.find((x) => x.id === id)?.group !== "veg"));
  const mk = saved || veg ? { rows: { ...savedRows, ...(veg?.rows ?? {}) } as NonNullable<typeof saved>["rows"] } : null;
  const mt = MARKET[lang];
  // missing or old fuel prices, or market rates a week old: fetch them after the page has gone out
  after(() => Promise.all([ensureRatesFresh(), ensureMarketFresh()]));
  const rate = (code: string) => m?.inr[code] ?? null;
  const moves = await rateMoves({ aed: rate("AED"), sar: rate("SAR"), usd: rate("USD"), gold24: m?.gold24 ?? null });
  // the date at the top follows the newest prices on the page (money, petrol and diesel, vegetables), never a day ahead
  const isoIST = (ms: number) => new Date(ms + 330 * 60000).toISOString().slice(0, 10);
  const headDate =
    [m?.date, fuel?.daily_at ? isoIST(fuel.daily_at) : null, veg?.date]
      .filter((d): d is string => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today)
      .sort()
      .at(-1) ?? null;
  // today's rates as one WhatsApp message, in the page's language
  const fuelLine = (k: "petrol" | "diesel") => {
    const v = fuel?.prices[k];
    return v != null ? `${t.fuelNames[k]}: ${rupees(v, true)}` : null;
  };
  const todayText = m
    ? [
        `${t.today} · ${dateIn(lang, headDate ?? m.date)} · Pewe`,
        rate("AED") ? `${t.aed}: ${rupees(rate("AED")!, true)}` : null,
        rate("SAR") ? `${t.sar}: ${rupees(rate("SAR")!, true)}` : null,
        m.gold24 ? `${t.gold10}: ${rupees(m.gold24 * 10)}` : null,
        m.silverKg ? `${sv.plate}: ${rupees(m.silverKg)}` : null,
        fuelLine("petrol"),
        fuelLine("diesel"),
      ]
        .filter(Boolean)
        .join("\n")
    : "";
  const currencies = RATE_GROUPS.flatMap((g) => g.currencies.map((x) => ({ code: x.code, name: x.name })));
  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say} className={r.headPair}>
          <div>
          <div className={`${pewe.plate} ${p.plateBody} ${r.today}`}>
            <p className={p.plateTitle}>
              {t.today}
              {headDate ? ` · ${dateIn(lang, headDate)}` : ""}
            </p>
            {m ? (
              <ul className={r.big}>
                <li>
                  {t.aed}{" "}
                  <b>
                    {rate("AED") ? rupees(rate("AED")!, true) : "—"}
                    <Move v={moves.aed} className={r.move} />
                  </b>
                </li>
                <li>
                  {t.sar}{" "}
                  <b>
                    {rate("SAR") ? rupees(rate("SAR")!, true) : "—"}
                    <Move v={moves.sar} className={r.move} />
                  </b>
                </li>
                <li>
                  {t.gold10}{" "}
                  <b>
                    {m.gold24 ? rupees(m.gold24 * 10) : "—"}
                    <Move v={moves.gold10} className={r.move} />
                  </b>
                </li>
                <li>
                  {sv.plate} <b>{m.silverKg ? rupees(m.silverKg) : "—"}</b>
                </li>
              </ul>
            ) : (
              <p className={r.note}>{t.noRates}</p>
            )}
            {m && daysFrom(m.date, today) > MONEY_LATE_DAYS && <p className={r.late}>{t.oldRates(day(m.date))}</p>}
            <CheckNote lang={lang} text={CHECK[lang].rates} />
          </div>
          {m && <ShareWA lang={lang} big text={todayText} path="/rates" label={t.today} />}
          {/* one tap to each part of this long page */}
          <nav className={r.jumps} aria-label={t.eyebrow}>
            <a href="#money">{JUMP[lang].money}</a>
            <a href="#gold">{JUMP[lang].gold}</a>
            {(fuel || brent) && <a href="#fuel">{JUMP[lang].fuel}</a>}
            <a href="#market">{JUMP[lang].market}</a>
            {(indices.length > 0 || coins) && <a href="#shares">{MARKETS[lang].jump}</a>}
            <a href="#shipping">{SHIPPING[lang].jump}</a>
          </nav>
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
                {(() => {
                  const row = (c: (typeof g.currencies)[number]) => {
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
                  };
                  return (
                    <>
                      <ul className={r.rows}>{g.currencies.slice(0, 4).map(row)}</ul>
                      {g.currencies.length > 4 && (
                        <details className={r.more}>
                          <summary>{JUMP[lang].all(g.currencies.length)}</summary>
                          <ul className={r.rows}>{g.currencies.slice(4).map(row)}</ul>
                        </details>
                      )}
                    </>
                  );
                })()}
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
                <p className={r.withGst}>
                  <span className={r.withGstLabel}>{t.withGst}</span>
                  <span className={r.withGstPrice}>{rupees(m.gold24 * 10 * GST)}</span>
                  <span className={r.withGstUnit}>{rupees(m.gold24 * GST)} {t.perGram}</span>
                </p>
              </div>
              <div className={r.metal}>
                <p className={r.metalName}>{t.k22}</p>
                <p className={r.metalPrice}>{rupees(m.gold24 * 0.916 * 10)}</p>
                <p className={r.metalUnit}>
                  {t.per10} · {rupees(m.gold24 * 0.916)} {t.perGram}
                </p>
                <p className={r.withGst}>
                  <span className={r.withGstLabel}>{t.withGst}</span>
                  <span className={r.withGstPrice}>{rupees(m.gold24 * 0.916 * 10 * GST)}</span>
                  <span className={r.withGstUnit}>{rupees(m.gold24 * 0.916 * GST)} {t.perGram}</span>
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
                    <p className={r.withGst}>
                      <span className={r.withGstLabel}>{t.withGst}</span>
                      <span className={r.withGstPrice}>{rupees(m.silverKg * GST)}</span>
                      <span className={r.withGstUnit}>{t.perKg} · {rupees((m.silverKg * GST) / 1000, true)} {t.perGram}</span>
                    </p>
                  </div>
                  <div className={r.metal}>
                    <p className={r.metalName}>{sv.s925}</p>
                    <p className={r.metalPrice}>{rupees((m.silverKg * 0.925) / 100)}</p>
                    <p className={r.metalUnit}>
                      {t.per10} · {rupees((m.silverKg * 0.925) / 1000, true)} {t.perGram}
                    </p>
                    <p className={r.withGst}>
                      <span className={r.withGstLabel}>{t.withGst}</span>
                      <span className={r.withGstPrice}>{rupees(((m.silverKg * 0.925) / 100) * GST)}</span>
                      <span className={r.withGstUnit}>{t.per10} · {rupees(((m.silverKg * 0.925) / 1000) * GST, true)} {t.perGram}</span>
                    </p>
                  </div>
                </>
              )}
            </div>
          ) : (
            <p className={r.note}>{t.noGold}</p>
          )}
          <div className={r.dubaiPair}>
          {m?.gold24 && m.dubaiGold24Aed && m.inr.AED ? (
            <div className={r.metal}>
              <p className={r.metalName}>{t.dubai}</p>
              <ul className={r.rows} style={{ marginTop: 8 }}>
                <li className={r.row}>
                  <span>
                    {t.dubaiName}
                    <span className={r.sub} dir="ltr">AED {(m.dubaiGold24Aed * 10).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                  </span>
                  <span className={r.price}>{rupees(m.dubaiGold24Aed * 10 * m.inr.AED)}</span>
                </li>
                <li className={r.row}>
                  <span>{t.indiaName}</span>
                  <span className={r.price}>{rupees(m.gold24 * 10)}</span>
                </li>
              </ul>
              {(() => {
                const dubai = m.dubaiGold24Aed * 10 * m.inr.AED;
                const india = m.gold24 * 10;
                const diff = india - dubai;
                const pct = Math.abs((diff / dubai) * 100).toFixed(1);
                return (
                  <p className={r.metalUnit} style={{ marginTop: 10 }}>
                    {diff >= 0 ? t.goldDearer(rupees(Math.abs(diff)), pct) : t.goldCheaper(rupees(Math.abs(diff)), pct)} {t.goldCustoms}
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
                    {t.dubaiName}
                    <span className={r.sub} dir="ltr">AED {m.dubaiSilverKgAed.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                  </span>
                  <span className={r.price}>{rupees(m.dubaiSilverKgAed * m.inr.AED)}</span>
                </li>
                <li className={r.row}>
                  <span>{t.indiaName}</span>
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
          {m?.gold24 ? <p className={r.taxLine}>{t.taxLine}</p> : null}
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

      {/* side by side on a wide or opened-out screen; one after the other on a phone */}
      <div className={p.sectionPair}>
        {/* fuel once there is a price, and world crude oil beside it; no empty box (Fable review 2) */}
        {(fuel || brent) && (
        <section id="fuel" className={pewe.section}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{fuel && !fuel.mumbai ? t.fuel(fuel.place) : t.fuelBoth}</h2>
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
                  {FUELS.filter((f) => fuel.prices[f.key] != null || fuel.mumbai?.[f.key] != null).map((f) => {
                    // a price for an older day says which day
                    const cell = (side: FuelSide) => {
                      const v = side === "here" ? fuel.prices[f.key] : fuel.mumbai?.[f.key];
                      if (v == null) return <b key={side}>—</b>;
                      const set = fuelSet(fuel, side, f.key);
                      const old = set && daysFrom(set.on, today) > fuelOldAfter(f.key);
                      return (
                        <b key={side}>
                          {rupees(v, true)}
                          {old && <small className={r.kind}>{t.priceFrom(short(set.on))}</small>}
                        </b>
                      );
                    };
                    return (
                      <div key={f.key} className={fuel.mumbai ? r.fuelRow : r.fuelRowOne}>
                        <span>
                          {t.fuelNames[f.key]}
                          <small>{t.fuelUnit[f.unit]}</small>
                        </span>
                        {cell("here")}
                        {fuel.mumbai && cell("mumbai")}
                      </div>
                    );
                  })}
                </div>
                {(() => {
                  const f = fuel;
                  const daily = f.daily_at ? new Date(f.daily_at + 330 * 60000).toISOString().slice(0, 10) : f.checked_on;
                  return (
                    <p className={r.note}>
                      {t.fuelDaily(day(daily))} {t.fuelMonthly(day(f.monthly_on ?? f.checked_on))}
                    </p>
                  );
                })()}
              </>
            ) : null}
            {/* world crude oil (Brent), the shipping desk's own quote, in dollars and roughly in rupees */}
            {brent && (
              <div className={r.crude}>
                <p className={r.metalName}>
                  {cr.title} · <bdi dir="ltr">Brent</bdi>
                </p>
                <p className={r.crudePrice}>
                  <b dir="ltr">${brent.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>
                  <span className={r.crudeUnit}>{cr.barrel}</span>
                  <Change v={brent.change} />
                </p>
                {m?.inr.USD ? (
                  <p className={r.metalUnit}>
                    {cr.inRupees(rupees(brent.price * m.inr.USD), rupees((brent.price * m.inr.USD) / BARREL_LITRES, true))}
                    <span className={r.crudeUsd}>{cr.usd(rupees(m.inr.USD, true))}</span>
                  </p>
                ) : null}
                <p className={r.crudeNote}>
                  {cr.note} {cr.at(when(lang, brent.at))}
                </p>
              </div>
            )}
          </div>
        </section>
        )}

        <section id="market" className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{mt.title}</h2>
            <p className={r.note}>{mt.line}</p>
            {mk ? (
              <>
                {(["veg", "fish", "meat", "grocery"] as const).map((g) => {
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
                            <small>{x.unit === "dozen" ? mt.dozen : x.unit === "litre" ? mt.litre : x.unit === "piece" ? mt.piece : mt.kg}</small>
                          </span>
                          {(["konkan", "mumbai"] as const).map((place) => {
                            const band = mk.rows[x.id]?.[place];
                            const fromWeb = x.group !== "veg";
                            const kind = fromWeb ? saved?.kinds?.[x.id]?.[place] : undefined;
                            // who set it: the office's price says where and when it was asked; a check's older price says its day
                            const who = fromWeb && saved ? whoOf(saved, x.id, place) : null;
                            const avg = veg?.market?.[x.id]?.[place];
                            return (
                              <b key={place}>
                                {band ? bandText(band) : "—"}
                                {band && kind === "wholesale" && <small className={r.kind}>{WHOLESALE[lang]}</small>}
                                {band && who?.by === "office" && who.at ? (
                                  <small className={r.checked}>{mm.checkedAt(mm.places[who.at], short(who.on))}</small>
                                ) : band && who && daysFrom(who.on, today) > OLD_AFTER_DAYS ? (
                                  <small className={r.kind}>{mm.from(short(who.on))}</small>
                                ) : null}
                                {band && x.group === "veg" && avg ? <small className={r.kind}>{MARKET_PRICE[lang](avg)}</small> : null}
                              </b>
                            );
                          })}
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
                {saved?.checked_on && <p className={r.note}>{mt.seen(day(saved.checked_on))}</p>}
                {saved?.grocery_on && <p className={r.note}>{mt.grocerySeen(day(saved.grocery_on))}</p>}
                {saved?.oil_on && <p className={r.note}>{mm.oilSeen(day(saved.oil_on))}</p>}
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

        <MarketsPart lang={lang} indices={indices} coins={coins} />
        <ShippingPart lang={lang} />
      </div>
    </>
  );
}
