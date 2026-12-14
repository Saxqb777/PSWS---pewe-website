import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { rupees } from "@/lib/rates";
import { SHIPPING } from "@/lib/i18n/shipping";
import { SHIPPING_MORE } from "@/lib/i18n/shipping-more";
import type { ShipQuote } from "@/lib/markets";
import { SHIP_LIVE } from "@/lib/i18n/ship-live";
import { PORT_DELAYS } from "@/lib/i18n/port-delays";
import { ShareWA } from "./share-wa";
import { Change, when } from "./rates-more";
import { BUNKER_FUELS, BUNKER_PORTS, ROUTES, deskNumbers, type ShippingDesk } from "@/lib/erp/shipping";
import pewe from "@/components/pewe/pewe.module.css";
import r from "./rates.module.css";
import m from "./rates-more.module.css";

/**
 * The shipping desk, on Live in Shipping & Clearance (/logistics/live#shipping):
 * this week's bunker fuel and freight numbers when the office has typed them,
 * and the live prices. The calculators are on /logistics/tools; how goods
 * travel and how clearance works are "In simple words" under the guide's topics.
 */

const usd = (n: number) => `$${n.toLocaleString("en-IN")}`;

const PRICE: Record<ShipQuote["currency"], (n: number) => string> = {
  USD: (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  INR: (n) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  DKK: (n) => `DKK ${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
  EUR: (n) => `€${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  HKD: (n) => `HK$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  TWD: (n) => `NT$${n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 2 })}`,
  KRW: (n) => `₩${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
  JPY: (n) => `¥${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`,
  SAR: (n) => `SAR ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
};

/** Live in Shipping: the dollar and dirham in rupees, oil, the freight market, and shipping shares. Prices only, never advice. */
function ShipLive({ lang, live, usdInr, aedInr }: { lang: Lang; live: ShipQuote[]; usdInr: number | null; aedInr: number | null }) {
  const L = SHIP_LIVE[lang];
  if (!live.length && !usdInr && !aedInr) return null;
  const groups = (["oil", "freight", "in", "world", "asia", "gulf"] as const).map((g) => ({ g, list: live.filter((q) => q.group === g) })).filter((q) => q.list.length);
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
            {g === "world" && <p className={m.liveNote}>{PORT_DELAYS[lang].privateLines}</p>}
          </div>
        ))}
      </div>
      {live.length > 0 && <p className={r.note}>{L.at(when(lang, Math.max(...live.map((q) => q.at))))}</p>}
    </div>
  );
}

/** Shipping: this week's fuel and freight numbers when the office has typed them, and the live prices. */
export function ShippingDeskPart({
  lang,
  desk,
  autoOn = null,
  live = [],
  usdInr = null,
  aedInr = null,
}: {
  lang: Lang;
  desk: ShippingDesk | null;
  /** some of the desk's numbers came from the weekly check of published prices, on this day */
  autoOn?: string | null;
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
  const showDesk = !!desk && (has || !!desk.gri);
  const showLive = live.length > 0 || !!usdInr || !!aedInr;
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
        `${SHIP_LIVE[lang].share}${desk.week || autoOn ? ` · ${dateIn(lang, (desk.week || autoOn) as string)}` : ""} · Pewe`,
        ...ports.flatMap((p) => fuels.map((f) => (desk.bunker[p][f] != null ? `${x.bunkerTable.port[p]} ${f.toUpperCase()}: ${usd(desk.bunker[p][f] as number)}` : null))),
        desk.wci != null ? `${x.wci.name}: ${usd(desk.wci)}` : null,
        ...routes.map((rt) => `${x.routeTable.port[rt]}: ${both(rt)}`),
        brent ? `Brent: ${PRICE.USD(brent.price)}` : null,
      ]
        .filter(Boolean)
        .join("\n")
    : "";
  return (
    <>
      <section id="shipping" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{w.title}</h2>
          <p className={r.note}>{has ? x.lineDesk : x.lineNoDesk}</p>

          {/* this week's numbers and the live prices: side by side on a wide screen */}
          <div className={showDesk && showLive ? m.deskPair : undefined}>
            {showDesk && desk && (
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
                {autoOn && <p className={r.note}>{PORT_DELAYS[lang].deskAuto(dateIn(lang, autoOn))}</p>}
                {has && <ShareWA lang={lang} big text={deskText} path="/logistics/live#shipping" label={SHIP_LIVE[lang].share} />}
              </div>
            )}

            <ShipLive lang={lang} live={live} usdInr={usdInr} aedInr={aedInr} />
          </div>
        </div>
      </section>

    </>
  );
}

/** The three ways goods travel, drawn small: used by "In simple words" on topic 5 of Shipping & Clearance. */
export function WayIcon({ k }: { k: "air" | "sea" | "land" }) {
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
