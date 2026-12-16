import { Go } from "@/components/site/go";
import type { ReactNode } from "react";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { LOGISTICS, SECTIONS, REGIONS, FLAG, type SectionSlug, type Region } from "@/lib/i18n/logistics";
import type { Block, Topic } from "@/lib/logistics/topics";
import { SECTION_TOPICS, COUNTRY_TOPICS } from "@/lib/logistics/topics";
import { officialsIn, type Official } from "@/lib/logistics/links";
import { HUB, SEE_RE, textOf, topicHref } from "@/lib/logistics/hub";
import { CALCS_FOR_TOPIC, calcHref } from "@/lib/logistics/calc";
import { KIT } from "@/lib/i18n/logistics-kit";
import { SimpleWords } from "./logistics-simple";
import { CheckBox, CheckNote } from "./check-note";
import { CHECK } from "@/lib/i18n/check";
import s from "./logistics.module.css";

/**
 * Shipping & Clearance's parts: one topic of the guide as a numbered card, the
 * list of a page's topics beside them, the tiles for the sections and the
 * countries, the search box and the guide's own warning. The topics are in
 * English, as the guide wrote them; the labels around them are in the
 * reader's language.
 */

export const sayOf = (lang: Lang) => ({ lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined });

/** The guide's pointers ("see 201–205", "See glossary 248") as links to those topics. */
function linked(text: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(SEE_RE)) {
    const [all, pre, a, sep, b] = m;
    const at = m.index ?? 0;
    out.push(text.slice(last, at), pre, <Go key={`${at}a`} href={topicHref(Number(a))}>{a}</Go>);
    if (sep && b) out.push(sep, <Go key={`${at}b`} href={topicHref(Number(b))}>{b}</Go>);
    last = at + all.length;
  }
  if (!out.length) return text;
  out.push(text.slice(last));
  return out;
}

type Group = { k: "p" | "flow" | "src"; text: string } | { k: "ex" | "ck"; items: string[] };

/** Examples and checks that follow one another are one box each; everything keeps the guide's order. */
function groupsOf(blocks: Block[]): Group[] {
  const out: Group[] = [];
  for (const [k, text] of blocks) {
    const prev = out[out.length - 1];
    if ((k === "ex" || k === "ck") && prev && prev.k === k && "items" in prev) prev.items.push(text);
    else if (k === "ex" || k === "ck") out.push({ k, items: [text] });
    else out.push({ k, text });
  }
  return out;
}

/** One topic: its number and title, its lines, examples and checks, the official sites it names, and the site's own words under it where it has them. */
export function TopicCard({ t, lang }: { t: Topic; lang: Lang }) {
  const L = LOGISTICS[lang].w;
  const say = sayOf(lang);
  const sites = officialsIn(`${t.t} ${textOf(t)}`);
  const calcs = CALCS_FOR_TOPIC.get(t.n) ?? [];
  return (
    <article id={`t${t.n}`} className={s.topic} lang="en" dir="ltr">
      <header className={s.thead}>
        <a className={s.num} href={`#t${t.n}`} title={L.topicOf(t.n)}>
          {t.n}
        </a>
        <h3>{t.t}</h3>
      </header>
      <div className={s.body}>
        {groupsOf(t.b).map((g, i) => {
          if (g.k === "flow")
            return (
              <ol key={i} className={s.flow}>
                {g.text.split("→").map((x) => (
                  <li key={x}>
                    <span>{x.trim()}</span>
                  </li>
                ))}
              </ol>
            );
          if (g.k === "src")
            return (
              <p key={i} className={s.src}>
                <b {...say}>{L.source}:</b> {g.text}
              </p>
            );
          if (g.k === "ex")
            return (
              <div key={i} className={s.ex}>
                <span className={s.tag} {...say}>
                  {L.example}
                </span>
                {g.items.map((x) => (
                  <p key={x}>{linked(x)}</p>
                ))}
              </div>
            );
          if (g.k === "ck")
            return (
              <div key={i} className={s.ck}>
                <span className={s.tag} {...say}>
                  {L.check}
                </span>
                <ul>
                  {g.items.map((x) => (
                    <li key={x}>{linked(x)}</li>
                  ))}
                </ul>
              </div>
            );
          return <p key={i}>{"text" in g ? linked(g.text) : null}</p>;
        })}
      </div>
      {sites.length > 0 && <SiteChips sites={sites} label={L.official} lang={lang} />}
      {calcs.length > 0 && (
        <ul className={s.sites} aria-label={KIT[lang].c.calculator}>
          {calcs.map((c) => (
            <li key={c.slug}>
              <Go className={`${s.site} ${s.calcChip}`} href={calcHref(c.slug)}>
                <span className={s.calcTag} {...say}>
                  {KIT[lang].c.calculator}
                </span>
                {c.title}
              </Go>
            </li>
          ))}
        </ul>
      )}
      <SimpleWords n={t.n} lang={lang} />
    </article>
  );
}

/** Official sites as chips: each opens the organisation's own site in a new tab. */
export function SiteChips({ sites, label, lang }: { sites: Official[]; label: string; lang: Lang }) {
  return (
    <ul className={s.sites} aria-label={label} lang="en" dir="ltr">
      {sites.map((x) => (
        <li key={x.url}>
          <a className={s.site} href={x.url} target="_blank" rel="noopener noreferrer">
            {x.name}
            <span aria-hidden="true">↗</span>
            <span className={s.sr} {...sayOf(lang)}>
              {` (${label})`}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A page's topics with their list beside them (on a phone, the list folds above them). */
export function TopicsLayout({ topics, lang, before }: { topics: Topic[]; lang: Lang; before?: ReactNode }) {
  const L = LOGISTICS[lang].w;
  const say = sayOf(lang);
  const list = (
    <ol className={s.index} lang="en" dir="ltr">
      {topics.map((t) => (
        <li key={t.n}>
          <a className={s.indexLink} href={`#t${t.n}`}>
            <b>{t.n}</b>
            <span>{t.t}</span>
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <div className={s.layout}>
      <nav className={s.aside} aria-label={L.onPage}>
        <p className={s.asideTitle} {...say}>
          {L.onPage}
        </p>
        {list}
      </nav>
      <div className={s.topics}>
        {topics.length > 3 && (
          <details className={s.indexFold}>
            <summary {...say}>
              {L.onPage} · {L.topics(topics.length)}
            </summary>
            {list}
          </details>
        )}
        {before}
        {topics.map((t) => (
          <TopicCard key={t.n} t={t} lang={lang} />
        ))}
      </div>
    </div>
  );
}

/** The twelve sections, each with how many topics it holds. */
export function SectionTiles({ lang }: { lang: Lang }) {
  const t = LOGISTICS[lang];
  return (
    <ul className={s.tiles}>
      {SECTIONS.map((k) => (
        <li key={k}>
          <a className={s.tile} href={`${HUB}/${k}`}>
            <span className={s.count} aria-hidden="true">
              {SECTION_TOPICS[k].length}
            </span>
            <span className={s.tileName}>{t.sections[k].name}</span>
            <span className={s.tileLine}>
              {t.sections[k].line} <span className={s.sr}>({t.w.topics(SECTION_TOPICS[k].length)})</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The twenty countries and regions, by part of the world. */
export function CountryTiles({ lang, only }: { lang: Lang; only?: Region[] }) {
  const t = LOGISTICS[lang];
  return (
    <>
      {(Object.keys(REGIONS) as Region[])
        .filter((r) => !only || only.includes(r))
        .map((r) => (
          <section key={r} className={s.region}>
            <h3 className={s.regionName}>{t.regions[r]}</h3>
            <ul className={`${s.tiles} ${s.tilesSmall}`}>
              {REGIONS[r].map((c) => (
                <li key={c}>
                  <a className={s.tile} href={`${HUB}/countries/${c}`}>
                    <span className={s.flag} aria-hidden="true">
                      {FLAG[c]}
                    </span>
                    <span className={s.tileName}>{t.countries[c]}</span>
                    <span className={s.tileLine}>{t.w.topics(COUNTRY_TOPICS[c].length)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </>
  );
}

/** All the sections as small chips, this one marked. */
export function SectionChips({ lang, current }: { lang: Lang; current?: SectionSlug }) {
  const t = LOGISTICS[lang];
  return (
    <ul className={s.chips}>
      {SECTIONS.map((k) => (
        <li key={k}>
          <a className={s.chip} href={`${HUB}/${k}`} aria-current={k === current ? "page" : undefined}>
            {t.sections[k].name}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The section before and after this one. */
export function SectionPager({ lang, current }: { lang: Lang; current: SectionSlug }) {
  const t = LOGISTICS[lang];
  const i = SECTIONS.indexOf(current);
  const prev = SECTIONS[i - 1];
  const next = SECTIONS[i + 1];
  return (
    <nav className={s.pager} aria-label={t.w.otherSections}>
      {prev ? (
        <a href={`${HUB}/${prev}`}>
          <small aria-hidden="true">{RTL[lang] ? "→" : "←"}</small>
          <b>{t.sections[prev].name}</b>
        </a>
      ) : (
        <span />
      )}
      {next && (
        <a href={`${HUB}/${next}`} className={s.next}>
          <small aria-hidden="true">{RTL[lang] ? "←" : "→"}</small>
          <b>{t.sections[next].name}</b>
        </a>
      )}
    </nav>
  );
}

/** The search box: words or a topic's number. */
export function SearchBox({ lang, q = "" }: { lang: Lang; q?: string }) {
  const L = LOGISTICS[lang].w;
  return (
    <form className={s.search} action={`${HUB}/search`} method="get" role="search">
      <input type="search" name="q" defaultValue={q} placeholder={L.searchPh} aria-label={L.searchLabel} enterKeyHint="search" autoComplete="off" />
      <button type="submit">{L.searchGo}</button>
    </form>
  );
}

/** The guide's own warning, translated: the full box at the foot of every page of the hub (the line at the top links here). */
export function Disclaimer({ lang }: { lang: Lang }) {
  const t = CHECK[lang].ship;
  return <CheckBox lang={lang} id="check" title={t.title} body={t.body} />;
}

/** The warning's one line, at the top of every page of the hub, with a jump to the full box. */
export function CheckFirst({ lang }: { lang: Lang }) {
  const t = CHECK[lang].ship;
  return (
    <div className={s.checkFirst} {...sayOf(lang)}>
      <CheckNote lang={lang} text={t.line} className={s.checkLine} />
      <a href="#check" className={s.checkMore}>
        {t.more}
      </a>
    </div>
  );
}

/** A list of sites with their address, for the links page and a country's page. */
export function SiteList({ sites }: { sites: Official[] }) {
  return (
    <ul className={s.linkList} lang="en" dir="ltr">
      {sites.map((x) => (
        <li key={x.url}>
          <a className={s.listLink} href={x.url} target="_blank" rel="noopener noreferrer">
            <span>{x.name}</span>
            <small>{new URL(x.url).hostname.replace(/^www\./, "")} ↗</small>
          </a>
        </li>
      ))}
    </ul>
  );
}
