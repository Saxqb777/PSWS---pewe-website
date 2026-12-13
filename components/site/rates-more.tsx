import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { rupees } from "@/lib/rates";
import { MARKETS } from "@/lib/i18n/markets";
import { SHIPPING } from "@/lib/i18n/shipping";
import type { CoinQuote, IndexQuote } from "@/lib/markets";
import type { ShippingDesk } from "@/lib/erp/shipping";
import pewe from "@/components/pewe/pewe.module.css";
import r from "./rates.module.css";
import m from "./rates-more.module.css";

const IST = 330 * 60000;
/** "3:30 pm, Fri 12 Dec" in Pewe's time */
function when(lang: Lang, ms: number): string {
  const d = new Date(ms + IST);
  const h = d.getUTCHours();
  const t = `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
  return `${t}, ${dateIn(lang, d.toISOString().slice(0, 10), { year: false })}`;
}

function Change({ v }: { v: number | null }) {
  if (v == null) return null;
  const up = v >= 0;
  return (
    <small className={`${m.change} ${up ? m.up : m.down}`} dir="ltr">
      <span aria-hidden="true">{up ? "▲" : "▼"}</span> {`${up ? "+" : "−"}${Math.abs(v).toFixed(2)}%`}
    </small>
  );
}

/** Shares and crypto: Sensex and Nifty when the feed answers, the coins in rupees, and the warning. */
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
          {indices.length > 0 && (
            <div className={r.group}>
              <h3 className={r.groupName}>{w.indices}</h3>
              <ul className={m.indexList}>
                {indices.map((x) => (
                  <li key={x.id} className={m.index}>
                    <span className={m.indexName}>{x.name}</span>
                    <b className={m.indexPrice} dir="ltr">
                      {x.price.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </b>
                    <Change v={x.change} />
                  </li>
                ))}
              </ul>
              <p className={r.note}>{w.indicesAt(when(lang, Math.max(...indices.map((x) => x.at))))}</p>
            </div>
          )}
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

const usd = (n: number) => `$${n.toLocaleString("en-IN")}`;

/** Shipping: this week's numbers when the office has typed them, then how goods travel and how customs clearance works. */
export function ShippingPart({ lang, desk }: { lang: Lang; desk: ShippingDesk | null }) {
  const w = SHIPPING[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const rows: [string, string, number | null][] = desk
    ? [
        [w.desk.vlsfo, w.desk.vlsfoSub, desk.vlsfo],
        [w.desk.wci, w.desk.wciSub, desk.wci],
        [w.desk.lane, w.desk.lane20, desk.lane20],
        [w.desk.lane, w.desk.lane40, desk.lane40],
      ]
    : [];
  const shown = rows.filter((x) => x[2] != null);
  return (
    <section id="shipping" className={`${pewe.section} ${pewe.sectionAlt}`}>
      <div {...say}>
        <h2 className={pewe.sectionTitle}>{w.title}</h2>
        <p className={r.note}>{w.line}</p>

        {desk && (shown.length > 0 || desk.gri) && (
          <div className={m.desk}>
            <h3 className={r.groupName}>{w.desk.title}</h3>
            {shown.length > 0 && (
              <dl className={m.deskList}>
                {shown.map(([name, sub, v], i) => (
                  <div key={i}>
                    <dt>
                      {name}
                      <small>{sub}</small>
                    </dt>
                    <dd dir="ltr">{usd(v!)}</dd>
                  </div>
                ))}
              </dl>
            )}
            {desk.gri && (
              <div className={m.gri}>
                <b>{w.desk.gri}</b>
                <p dir="auto">{desk.gri}</p>
              </div>
            )}
            {desk.week && <p className={r.note}>{w.desk.asOf(dateIn(lang, desk.week))}</p>}
          </div>
        )}

        <h3 className={m.h3}>{w.ways.title}</h3>
        <div className={m.ways}>
          {w.ways.items.map((x) => (
            <article key={x.k} className={m.way}>
              <h4 className={m.wayName}>
                <WayIcon k={x.k} />
                {x.name}
              </h4>
              <dl>
                <dt>{w.waysWords.when}</dt>
                <dd>{x.when}</dd>
                <dt>{w.waysWords.time}</dt>
                <dd>{x.time}</dd>
                <dt>{w.waysWords.paper}</dt>
                <dd>{x.paper}</dd>
              </dl>
            </article>
          ))}
        </div>

        <div className={m.folds}>
          <Fold title={w.boxes.title} items={w.boxes.items} />
          <Fold title={w.price.title} items={w.price.items} />
          <Fold title={w.terms.title} line={w.terms.line} items={w.terms.items} />
          <Fold title={w.exp.title} items={w.exp.steps} steps />
          <Fold title={w.imp.title} items={w.imp.steps} steps />
          <Fold title={w.watch.title} items={w.watch.items} />
        </div>
        <p className={r.note}>{w.note}</p>
      </div>
    </section>
  );
}

function Fold({ title, line, items, steps }: { title: string; line?: string; items: { t: string; s: string }[]; steps?: boolean }) {
  const List = steps ? "ol" : "ul";
  return (
    <details className={m.fold}>
      <summary>{title}</summary>
      {line && <p className={m.foldLine}>{line}</p>}
      <List className={steps ? m.steps : m.facts}>
        {items.map((x) => (
          <li key={x.t}>
            <b>{x.t}</b>
            <span>{x.s}</span>
          </li>
        ))}
      </List>
    </details>
  );
}

function WayIcon({ k }: { k: "air" | "sea" | "land" }) {
  const d =
    k === "air"
      ? "M2.5 13.5 21 6l-3.2 9.3-6.3-1.8-2.6 4.3-1.1-5.2-5.3-1.1Z"
      : k === "sea"
        ? "M3 15h18l-2.4 4.5H5.4L3 15Zm3-1V9h5v5m1 0V6h5v8M4 21.5c1.4 0 1.4-1 2.8-1s1.4 1 2.8 1 1.4-1 2.8-1 1.4 1 2.8 1 1.4-1 2.8-1 1.4 1 2.8 1"
        : "M2.5 7h11v9h-11zM13.5 10h4l3 3v3h-7zM6 18.5a1.6 1.6 0 1 0 0-.01M17 18.5a1.6 1.6 0 1 0 0-.01";
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
