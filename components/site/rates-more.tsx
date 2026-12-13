import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { rupees } from "@/lib/rates";
import { MARKETS } from "@/lib/i18n/markets";
import { SHIPPING } from "@/lib/i18n/shipping";
import { GLOSSARY, SHIPPING_MORE, type GlossaryGroup } from "@/lib/i18n/shipping-more";
import type { CoinQuote, IndexQuote, ShipQuote } from "@/lib/markets";
import { SHIP_LIVE } from "@/lib/i18n/ship-live";
import { ShareWA } from "./share-wa";
import { ShipTools } from "./ship-tools";
import { BUNKER_FUELS, BUNKER_PORTS, ROUTES, deskNumbers, type ShippingDesk } from "@/lib/erp/shipping";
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

const usd = (n: number) => `$${n.toLocaleString("en-IN")}`;

const PRICE: Record<ShipQuote["currency"], (n: number) => string> = {
  USD: (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  INR: (n) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  DKK: (n) => `DKK ${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
  EUR: (n) => `€${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
};

/** Live in Shipping: the dollar and dirham in rupees, oil, the freight market, and shipping shares. Prices only, never advice. */
function ShipLive({ lang, live, usdInr, aedInr }: { lang: Lang; live: ShipQuote[]; usdInr: number | null; aedInr: number | null }) {
  const L = SHIP_LIVE[lang];
  if (!live.length && !usdInr && !aedInr) return null;
  const groups = (["oil", "freight", "in", "world"] as const).map((g) => ({ g, list: live.filter((q) => q.group === g) })).filter((q) => q.list.length);
  return (
    <div className={m.live}>
      <h3 className={m.h3}>{L.title}</h3>
      <p className={r.note}>{L.line}</p>
      <div className={m.liveGrid}>
        {(usdInr || aedInr) && (
          <div className={r.group}>
            <h4 className={r.groupName}>{L.groups.fx}</h4>
            <ul className={m.indexList}>
              {usdInr && (
                <li className={m.index}>
                  <span className={m.indexName}>{L.usd}</span>
                  <b className={m.indexPrice} dir="ltr">
                    {rupees(usdInr, true)}
                  </b>
                </li>
              )}
              {aedInr && (
                <li className={m.index}>
                  <span className={m.indexName}>{L.aed}</span>
                  <b className={m.indexPrice} dir="ltr">
                    {rupees(aedInr, true)}
                  </b>
                </li>
              )}
            </ul>
          </div>
        )}
        {groups.map(({ g, list }) => (
          <div key={g} className={r.group}>
            <h4 className={r.groupName}>{L.groups[g]}</h4>
            <ul className={m.indexList}>
              {list.map((q) => (
                <li key={q.id} className={m.index}>
                  <span className={m.indexName}>
                    <bdi dir="ltr">{q.name}</bdi>
                    {g === "oil" && <small className={m.liveUnit}>{L.barrel}</small>}
                  </span>
                  <b className={m.indexPrice} dir="ltr">
                    {PRICE[q.currency](q.price)}
                  </b>
                  <Change v={q.change} />
                </li>
              ))}
            </ul>
            {g === "freight" && <p className={m.liveNote}>{L.bdryNote}</p>}
          </div>
        ))}
      </div>
      {live.length > 0 && <p className={r.note}>{L.at(when(lang, Math.max(...live.map((q) => q.at))))}</p>}
    </div>
  );
}

/** Shipping: this week's fuel and freight numbers when the office has typed them, then how goods travel, what goes into the price, and how customs clearance works in India and Dubai. */
export function ShippingPart({
  lang,
  desk,
  live = [],
  usdInr = null,
  aedInr = null,
}: {
  lang: Lang;
  desk: ShippingDesk | null;
  live?: ShipQuote[];
  usdInr?: number | null;
  aedInr?: number | null;
}) {
  const w = SHIPPING[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const x = SHIPPING_MORE[lang];
  const has = desk ? deskNumbers(desk).length > 0 : false;
  const ports = desk ? BUNKER_PORTS.filter((p) => BUNKER_FUELS.some((f) => desk.bunker[p][f] != null)) : [];
  const fuels = desk ? BUNKER_FUELS.filter((f) => BUNKER_PORTS.some((p) => desk.bunker[p][f] != null)) : [];
  const routes = desk ? ROUTES.filter((rt) => desk.lanes[rt].c20 != null || desk.lanes[rt].c40 != null) : [];
  const cell = (v: number | null) => (v == null ? "—" : usd(v));
  // this week's numbers as one WhatsApp message, in the page's language
  const brent = live.find((q) => q.id === "brent");
  const both = (rt: (typeof routes)[number]) =>
    [
      desk?.lanes[rt].c20 != null ? `${x.routeTable.c20} ${usd(desk.lanes[rt].c20)}` : null,
      desk?.lanes[rt].c40 != null ? `${x.routeTable.c40} ${usd(desk.lanes[rt].c40)}` : null,
    ]
      .filter(Boolean)
      .join(" · ");
  const deskText = desk
    ? [
        `${SHIP_LIVE[lang].share}${desk.week ? ` · ${dateIn(lang, desk.week)}` : ""} · Pewe`,
        ...ports.flatMap((p) => fuels.map((f) => (desk.bunker[p][f] != null ? `${x.bunkerTable.port[p]} ${f.toUpperCase()}: ${usd(desk.bunker[p][f] as number)}` : null))),
        desk.wci != null ? `${x.wci.name}: ${usd(desk.wci)}` : null,
        ...routes.map((rt) => `${x.routeTable.port[rt]}: ${both(rt)}`),
        brent ? `Brent: ${PRICE.USD(brent.price)}` : null,
      ]
        .filter(Boolean)
        .join("\n")
    : "";
  return (
    <section id="shipping" className={`${pewe.section} ${pewe.sectionAlt}`}>
      <div {...say}>
        <h2 className={pewe.sectionTitle}>{w.title}</h2>
        <p className={r.note}>{has ? x.lineDesk : x.lineNoDesk}</p>

        {desk && (has || desk.gri) && (
          <div className={m.desk}>
            <h3 className={r.groupName}>{w.desk.title}</h3>
            {ports.length > 0 && (
              <div className={m.tableWrap}>
                <table className={m.table}>
                  <caption>
                    {x.bunkerTable.title}
                    <small>{x.bunkerTable.sub}</small>
                  </caption>
                  <thead>
                    <tr>
                      <td />
                      {fuels.map((f) => (
                        <th key={f} scope="col" dir="ltr">
                          {f.toUpperCase()}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ports.map((p) => (
                      <tr key={p}>
                        <th scope="row">{x.bunkerTable.port[p]}</th>
                        {fuels.map((f) => (
                          <td key={f} dir="ltr">
                            {cell(desk.bunker[p][f])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {desk.wci != null && (
              <dl className={m.deskList}>
                <div>
                  <dt>
                    {x.wci.name}
                    <small>{x.wci.sub}</small>
                  </dt>
                  <dd dir="ltr">{usd(desk.wci)}</dd>
                </div>
              </dl>
            )}
            {routes.length > 0 && (
              <div className={m.tableWrap}>
                <table className={m.table}>
                  <caption>
                    {x.routeTable.title}
                    <small>{x.routeTable.sub}</small>
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">{x.routeTable.to}</th>
                      <th scope="col">{x.routeTable.c20}</th>
                      <th scope="col">{x.routeTable.c40}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {routes.map((rt) => (
                      <tr key={rt}>
                        <th scope="row">{x.routeTable.port[rt]}</th>
                        <td dir="ltr">{cell(desk.lanes[rt].c20)}</td>
                        <td dir="ltr">{cell(desk.lanes[rt].c40)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {desk.gri && (
              <div className={m.gri}>
                <b>{w.desk.gri}</b>
                <p dir="auto">{desk.gri}</p>
              </div>
            )}
            {desk.week && <p className={r.note}>{w.desk.asOf(dateIn(lang, desk.week))}</p>}
            {has && <ShareWA lang={lang} big text={deskText} path="/rates#shipping" label={SHIP_LIVE[lang].share} />}
          </div>
        )}

        <ShipLive lang={lang} live={live} usdInr={usdInr} aedInr={aedInr} />

        <ShipTools lang={lang} desk={desk} usdInr={usdInr} aedInr={aedInr} />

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
          <Fold title={x.bunker.title} line={x.bunker.line} items={x.bunker.items} />
          <Fold title={x.bill.title} line={x.bill.line} items={x.bill.items} />
          <Fold title={w.terms.title} line={w.terms.line} items={w.terms.items} />
          <Fold title={x.papers.title} line={x.papers.line} items={x.papers.items} />
          <Fold title={x.routes.title} line={x.routes.line} items={x.routes.items} />
          <Fold title={w.exp.title} items={w.exp.steps} steps />
          <Fold title={w.imp.title} items={w.imp.steps} steps />
          <Fold title={x.dubai.title} line={x.dubai.line} items={x.dubai.steps} steps more={{ title: x.dubai.moreTitle, items: x.dubai.more }} />
          <Fold title={w.watch.title} items={w.watch.items} />
          <Glossary lang={lang} />
        </div>
        <p className={r.note}>{w.note}</p>
      </div>
    </section>
  );
}

type Facts = { t: string; s: string }[];

function Fold({ title, line, items, steps, more }: { title: string; line?: string; items: Facts; steps?: boolean; more?: { title: string; items: Facts } }) {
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
      {more && (
        <>
          <h4 className={m.foldSub}>{more.title}</h4>
          <ul className={m.facts}>
            {more.items.map((x) => (
              <li key={x.t}>
                <b>{x.t}</b>
                <span>{x.s}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}

const GROUPS: GlossaryGroup[] = ["papers", "charges", "loads", "places", "customs", "fuel", "terms"];

/** The short forms, by group: the letters and their full name as written in English, and the meaning in the reader's language. */
function Glossary({ lang }: { lang: Lang }) {
  const g = SHIPPING_MORE[lang].glossary;
  return (
    <details className={m.fold}>
      <summary>{g.title}</summary>
      <p className={m.foldLine}>{g.line}</p>
      {GROUPS.map((grp) => (
        <section key={grp} className={m.glossGroup}>
          <h4 className={m.foldSub}>{g.groups[grp]}</h4>
          <dl className={m.gloss}>
            {GLOSSARY.filter((t) => t.g === grp).map((t) => (
              <div key={t.k}>
                <dt>
                  <bdi className={m.glossKey}>{t.k}</bdi>
                  {t.full !== t.k && <bdi className={m.glossFull}>{t.full}</bdi>}
                </dt>
                <dd>{g.meaning[t.k]}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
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
