import { Go } from "@/components/site/go";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { rupees } from "@/lib/rates";
import { MARKETS } from "@/lib/i18n/markets";
import { SHIPPING } from "@/lib/i18n/shipping";
import type { CoinQuote, IndexQuote, ShipQuote } from "@/lib/markets";
import type { ShippingDesk } from "@/lib/erp/shipping";
import { PlaceIcon } from "./place-icon";
import pewe from "@/components/pewe/pewe.module.css";
import r from "./rates.module.css";
import m from "./rates-more.module.css";

const IST = 330 * 60000;
/** "3:30 pm, Fri 12 Dec" in Pewe's time (also the shipping desk's, components/site/shipping-desk.tsx) */
export function when(lang: Lang, ms: number): string {
  const d = new Date(ms + IST);
  const h = d.getUTCHours();
  const t = `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
  return `${t}, ${dateIn(lang, d.toISOString().slice(0, 10), { year: false })}`;
}

/** A day's move, green up or red down. */
export function Change({ v }: { v: number | null }) {
  if (v == null) return null;
  const up = v >= 0;
  return (
    <small className={`${m.change} ${up ? m.up : m.down}`} dir="ltr">
      <span aria-hidden="true">{up ? "▲" : "▼"}</span> {`${up ? "+" : "−"}${Math.abs(v).toFixed(2)}%`}
    </small>
  );
}

/** Shares and crypto: Sensex and Nifty, and the US's Nasdaq, Dow and S&P 500, when the feed answers; the coins in rupees; and the warning. */
export function MarketsPart({ lang, indices, coins }: { lang: Lang; indices: IndexQuote[]; coins: { coins: CoinQuote[]; at: number } | null }) {
  if (!indices.length && !coins) return null;
  const w = MARKETS[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <section id="shares" className={pewe.section}>
      <div {...say}>
        <h2 className={pewe.sectionTitle}>{w.title}</h2>
        <p className={m.warn} role="note">
          {w.warn}
        </p>
        <div className={m.pair}>
          {(["in", "us"] as const).map((mk) => {
            const list = indices.filter((x) => x.market === mk);
            if (!list.length) return null;
            const at = when(lang, Math.max(...list.map((x) => x.at)));
            return (
              <div key={mk} className={r.group}>
                <h3 className={r.groupName}>{mk === "in" ? w.indices : w.us}</h3>
                <ul className={m.indexList}>
                  {list.map((x) => (
                    <li key={x.id} className={m.index}>
                      <span className={m.indexName} dir="ltr">
                        {x.name}
                      </span>
                      <b className={m.indexPrice} dir="ltr">
                        {x.price.toLocaleString(mk === "in" ? "en-IN" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </b>
                      <Change v={x.change} />
                    </li>
                  ))}
                </ul>
                <p className={r.note}>{mk === "in" ? w.indicesAt(at) : w.usAt(at)}</p>
              </div>
            );
          })}
          {coins && (
            <div className={r.group}>
              <h3 className={r.groupName}>{w.crypto}</h3>
              <ul className={r.rows}>
                {coins.coins.map((c) => (
                  <li key={c.id} className={r.row}>
                    <span>
                      {c.name}
                      <span className={r.code}>{c.symbol}</span>
                    </span>
                    <span className={m.coinPrice}>
                      <span className={r.price}>{rupees(c.inr, c.inr < 1000)}</span>
                      <Change v={c.change} />
                    </span>
                  </li>
                ))}
              </ul>
              <p className={r.note}>{w.cryptoAt(when(lang, coins.at))}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Where Shipping was on the Rates page: a short card to the shipping desk, which
 * now sits on Live in Shipping & Clearance (/logistics/live#shipping). It keeps
 * id="shipping", so old links to /rates#shipping still land on something that
 * says where to go. The desk's numbers are not needed here; the props the Rates
 * page used to pass are still taken, and left unused.
 */
export function ShippingPart({
  lang,
}: {
  lang: Lang;
  desk?: ShippingDesk | null;
  live?: ShipQuote[];
  usdInr?: number | null;
  aedInr?: number | null;
}) {
  const w = SHIPPING[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const href = lang === "en" ? "/logistics/live#shipping" : `/logistics/live?lang=${lang}#shipping`;
  return (
    <section id="shipping" className={`${pewe.section} ${pewe.sectionAlt}`}>
      <div {...say}>
        <h2 className={pewe.sectionTitle}>{w.title}</h2>
        <Go className={m.moved} href={href}>
          <span className={m.movedIcon} aria-hidden="true">
            <PlaceIcon name="gulf" size={30} />
          </span>
          <span className={m.movedText}>
            <b>{w.moved.title}</b>
            <span>{w.moved.line}</span>
          </span>
          <span className={m.movedGo}>
            {w.moved.open}
            <span className="fwd" aria-hidden="true">
              →
            </span>
          </span>
        </Go>
      </div>
    </section>
  );
}
