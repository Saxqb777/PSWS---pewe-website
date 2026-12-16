import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { SHIPPING } from "@/lib/i18n/shipping";
import { SHIPPING_MORE } from "@/lib/i18n/shipping-more";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { WayIcon } from "./shipping-desk";
import { Go } from "@/components/site/go";
import s from "./logistics.module.css";
import m from "./rates-more.module.css";

/**
 * "In simple words": the site's own shipping explainers, in the reader's
 * language, each under the one topic of the guide it explains, so nothing is
 * said twice and nothing is lost: the three ways (5), containers (6),
 * Incoterms (12), the papers (16), clearing goods in Dubai (22), bunker fuel
 * (78), sailing days (107), a freight bill and what moves the price (108),
 * what to watch out for (109), and clearing goods out of and into India (148).
 */

type Facts = { t: string; s: string }[];
type Part = { title: string; line?: string; items: Facts; steps?: boolean; more?: { title: string; items: Facts } };

export const SIMPLE_AT = [5, 6, 12, 16, 22, 78, 107, 108, 109, 148];

function partsOf(n: number, lang: Lang): Part[] {
  const w = SHIPPING[lang];
  const x = SHIPPING_MORE[lang];
  switch (n) {
    case 6:
      return [{ title: w.boxes.title, items: w.boxes.items }];
    case 12:
      return [{ title: w.terms.title, line: w.terms.line, items: w.terms.items }];
    case 16:
      return [{ title: x.papers.title, line: x.papers.line, items: x.papers.items }];
    case 22:
      return [{ title: x.dubai.title, line: x.dubai.line, items: x.dubai.steps, steps: true, more: { title: x.dubai.moreTitle, items: x.dubai.more } }];
    case 78:
      return [{ title: x.bunker.title, line: x.bunker.line, items: x.bunker.items }];
    case 107:
      return [{ title: x.routes.title, line: x.routes.line, items: x.routes.items }];
    case 108:
      return [
        { title: x.bill.title, line: x.bill.line, items: x.bill.items },
        { title: w.price.title, items: w.price.items },
      ];
    case 109:
      return [{ title: w.watch.title, items: w.watch.items }];
    case 148:
      return [
        { title: w.exp.title, items: w.exp.steps, steps: true },
        { title: w.imp.title, items: w.imp.steps, steps: true },
      ];
    default:
      return [];
  }
}

function List({ items, steps }: { items: Facts; steps?: boolean }) {
  const L = steps ? "ol" : "ul";
  return (
    <L className={steps ? m.steps : m.facts}>
      {items.map((x) => (
        <li key={x.t}>
          <b>{x.t}</b>
          <span>{x.s}</span>
        </li>
      ))}
    </L>
  );
}

/** The explainer under topic n, closed until tapped; nothing for a topic without one. */
export function SimpleWords({ n, lang }: { n: number; lang: Lang }) {
  if (!SIMPLE_AT.includes(n)) return null;
  const L = LOGISTICS[lang].w;
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const w = SHIPPING[lang];
  if (n === 5) {
    return (
      <details className={s.simple} {...say}>
        <summary>
          {L.simple}: {w.ways.title}
        </summary>
        <div className={s.ways}>
          {w.ways.items.map((x) => (
            <article key={x.k} className={s.way}>
              <h5>
                <WayIcon k={x.k} />
                {x.name}
              </h5>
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
      </details>
    );
  }
  const parts = partsOf(n, lang);
  const one = parts.length === 1;
  return (
    <details className={s.simple} {...say}>
      <summary>{one ? `${L.simple}: ${parts[0].title}` : L.simple}</summary>
      <div className={s.simpleBody}>
        {parts.map((p) => (
          <div key={p.title}>
            {!one && <h4>{p.title}</h4>}
            {p.line && <p className={m.foldLine}>{p.line}</p>}
            <List items={p.items} steps={p.steps} />
            {p.more && (
              <>
                <h4 className={m.foldSub}>{p.more.title}</h4>
                <List items={p.more.items} />
              </>
            )}
          </div>
        ))}
        {n === 148 && <p className={m.foldLine}>{w.note}</p>}
      </div>
    </details>
  );
}

/** GRI, the line's announced rate rise, in the reader's language: its own card on the Costs page, with its calculator. */
export function GriCard({ lang, href }: { lang: Lang; href: string }) {
  const g = SHIPPING_MORE[lang].gri;
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <article id="gri" className={`${s.topic} ${s.gri}`} {...say}>
      <header className={s.thead}>
        <span className={s.griTag} lang="en" dir="ltr">
          GRI
        </span>
        <h3>{g.title}</h3>
      </header>
      <p className={s.griLine}>{g.line}</p>
      <List items={g.items} />
      <Go className={s.griGo} href={href}>
        {g.go}
        <span aria-hidden="true">{RTL[lang] ? "←" : "→"}</span>
      </Go>
    </article>
  );
}
