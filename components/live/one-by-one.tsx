import { Go } from "@/components/site/go";
import { PeweOnlyLine } from "@/components/site/pewe-only";
import type { ReactNode } from "react";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import type { TodayFacts } from "@/lib/erp/today";
import type { Highlight } from "@/lib/erp/notices";
import type { FlashItem } from "@/lib/flash";
import { PLACES_NAV } from "@/lib/nav";
import { WA_GROUP_URL } from "@/lib/social";
import { LIVE } from "@/lib/i18n/live";
import { HOME2 } from "@/lib/i18n/home2";
import { PROPERTY } from "@/lib/i18n/property";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { NUMBERS } from "@/lib/i18n/numbers";
import { BUSINESS_PART } from "@/lib/i18n/live-more";
import { EMERGENCY } from "@/lib/site";
import { isLeadBusiness, takeTurns } from "@/lib/business-first";
import { AREA_NAME, areaOf } from "@/lib/business-area";
import { splitTitle } from "@/components/site/shop-card";
import { ONE, ONE_KEYS, type OneKey } from "@/lib/i18n/one-by-one";
import { PlaceIcon } from "@/components/site/place-icon";
import { WaIcon } from "@/components/site/contact-buttons";
import { LabelRow } from "./label-row";
import { Digits } from "./digits";
import l from "./shell.module.css";
import s from "./sections.module.css";

const pad = (n: number) => String(n).padStart(2, "0");
const away = (href: string) => (href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" });

type Act = { href: string; label: string; icon?: ReactNode; aria?: string };

/** a rate's move since yesterday, as an arrow (the words are there for screen readers) */
function Move({ v }: { v: number | null }) {
  if (!v) return null;
  return (
    <span className={v > 0 ? s.oUp : s.oDown} aria-label={v > 0 ? "up" : "down"}>
      {v > 0 ? " ▲" : " ▼"}
    </span>
  );
}

/**
 * 07, one by one: every place on Pewe takes its turn. With the page awake
 * the part pins while it is scrolled through: the list of places down one
 * side (a row of chips on a phone), one big live card at a time beside it,
 * and a bar for how far along it is; a tap on a place goes straight to its
 * card. Each card is the place itself, live where Pewe has something live
 * (the news and the office's notice, the rates, the board, the numbers,
 * the match) and a door to it either way. For those who ask for less motion,
 * and before the page wakes, every card simply shows, one after another.
 */
export function OneByOne({ lang, f, flash, notices }: { lang: Lang; f: TodayFacts; flash: FlashItem[]; notices: Highlight[] }) {
  const o = ONE[lang];
  const w = LIVE[lang];
  const h2 = HOME2[lang];
  const rtl = RTL[lang];
  const n = ONE_KEYS.length;
  const year = f.date.slice(0, 4);

  // the news: the office's notice, Guhagar's story, and one paper's headline
  const notice = flash.find((x) => x.kind === "notice" && x.text);
  const message = notices.find((x) => x.kind === "message");
  const local = flash.find((x) => x.kind === "news" && x.text);
  // a headline from each paper (Inquilab first for those who read Urdu), then a second from the Times of India
  const said = new Set<string>();
  const paper = (src: string, list: { title: string; url: string }[], at: number, urdu?: boolean) => {
    const x = list.filter((h) => !said.has(h.title))[at];
    if (!x) return null;
    said.add(x.title);
    return { k: src, text: x.title, href: x.url, urdu };
  };
  const news = [
    notice ? { k: o.office, text: notice.text!, href: notice.href ?? "/news" } : message ? { k: o.office, text: message.text, href: message.href } : null,
    local ? { k: "Guhagar", text: local.text!, href: local.href ?? "/news#guhagar" } : f.news ? { k: "Guhagar", text: f.news, href: "/news#guhagar" } : null,
    lang === "ur" ? paper("Inquilab", f.papers.inquilab, 0, true) : null,
    paper("Kokan Katta", f.papers.kokan, 0),
    paper("Times of India", f.papers.toi, 0),
    paper("Times of India", f.papers.toi, 0),
  ].filter((x): x is { k: string; text: string; href: string; urdu?: boolean } => !!x);

  // the board: its newest posts (a janaza stays on the board itself, where it is shown without a name)
  const kinds = BOARD_FORM[lang].kinds;
  const posts = f.boardNow.filter((p) => p.kind !== "death").slice(0, 3);
  // Pewe business: the next three in turn, the one on top first (Khalid's transport takes its turn too)
  const lead = f.transport.find(isLeadBusiness) ?? null;
  const shops = takeTurns(lead ? [lead, ...f.business] : f.business).slice(0, 3);
  const nw = NUMBERS[lang];

  // the rates: gold big, the Gulf's money and petrol under it
  const rates = [
    f.dirham && { k: "AED", v: f.dirham, m: f.moves.aed },
    f.riyal && { k: "SAR", v: f.riyal, m: f.moves.sar },
    f.dollar && { k: "USD", v: f.dollar, m: f.moves.usd },
    f.petrol && { k: h2.petrol, v: f.petrol, m: null },
  ].filter((x): x is { k: string; v: string; m: number | null } => !!x);

  // the match: India's score right now, else the match today or the next one
  const live = flash.find((x) => x.kind === "live" && x.score)?.score;
  const score = live?.batting ? `${live.batting.team} ${live.batting.r}/${live.batting.w}${live.batting.o != null ? ` (${live.batting.o})` : ""}` : f.cricket?.score ?? null;

  const card: Record<OneKey, { live?: boolean; body: ReactNode; acts: Act[] }> = {
    news: {
      live: news.length > 0,
      body: news.length ? (
        <ul className={s.oNews}>
          {news.map((x, i) => (
            <li key={`${x.k}-${i}`}>
              <span className={l.mono}>{x.k}</span>
              <Go href={x.href} {...away(x.href)} lang={x.urdu ? "ur" : undefined} dir={x.urdu ? "rtl" : undefined}>
                {x.text}
              </Go>
            </li>
          ))}
        </ul>
      ) : (
        <p className={s.oNote}>{o.noNews}</p>
      ),
      acts: [{ href: WA_GROUP_URL, label: w.waGroup, icon: <WaIcon size={18} /> }],
    },
    rates: {
      live: !!(f.gold10 || rates.length),
      body: (
        <div className={s.oRates}>
          {f.gold10 && (
            <p className={s.oGold}>
              <span className={l.mono}>{w.gold}</span>
              <b dir="ltr">
                <Digits text={f.gold10} />
              </b>
              <Move v={f.moves.gold10} />
            </p>
          )}
          {rates.length > 0 && (
            <dl>
              {rates.map((x) => (
                <div key={x.k}>
                  <dt>{x.k}</dt>
                  <dd dir="ltr">
                    {x.v}
                    <Move v={x.m} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      ),
      acts: [{ href: "/logistics/live", label: PLACES_NAV.gulf.name[lang] }],
    },
    board: {
      live: f.boardUp > 0,
      body:
        posts.length > 0 || f.boardHidden > 0 ? (
          <>
            {posts.length > 0 && (
            <ul className={s.oNews}>
              {posts.map((p) => (
                <li key={p.id}>
                  <span className={l.mono}>{kinds[p.kind]}</span>
                  <Go href={`/board#post-${p.id}`} dir="auto">
                    {p.title}
                  </Go>
                </li>
              ))}
            </ul>
            )}
            {/* members' notices, for anyone not signed in: how many, and the sign-in */}
            {f.boardHidden > 0 ? <PeweOnlyLine lang={lang} n={f.boardHidden} /> : f.boardUp > posts.length && <p className={s.oMore}>{o.boardUp(f.boardUp)}</p>}
          </>
        ) : f.boardUp > 0 ? (
          <p className={s.oSay}>{o.boardUp(f.boardUp)}</p>
        ) : null,
      acts: [
        { href: "/board/send", label: w.putUp },
        { href: "/board/marriages", label: o.marriages },
      ],
    },
    business: {
      live: shops.length > 0,
      body: shops.length ? (
        <ul className={s.oNews}>
          {shops.map((p) => (
            <li key={p.id}>
              <span className={l.mono}>{p === lead ? BUSINESS_PART[lang].transport : AREA_NAME[areaOf(p.place, p.field)][lang]}</span>
              <Go href={p === lead ? "/transport" : `/business#post-${p.id}`} dir="auto">
                {splitTitle(p.title).name}
              </Go>
            </li>
          ))}
        </ul>
      ) : null,
      acts: [{ href: "/board/send?kind=business", label: o.addBusiness }],
    },
    numbers: {
      live: f.numbers > 0,
      body: (
        <>
          <p className={s.oSos}>
            {EMERGENCY.map((e) => (
              <a key={e.number} href={`tel:${e.number}`}>
                <b dir="ltr">{e.number}</b>
                <span>{nw.sos[e.number] ?? e.name}</span>
              </a>
            ))}
          </p>
          {f.numbers > 0 && (
            <p className={s.oSay}>
              <b className={s.oBig} dir="ltr">
                <Digits text={String(f.numbers)} />
              </b>{" "}
              {o.numbersIn}
            </p>
          )}
        </>
      ),
      acts: [],
    },
    chat: {
      body: (
        <div className={s.oChat} aria-hidden="true">
          <span />
          <span />
          <span>
            <i />
            <i />
            <i />
          </span>
        </div>
      ),
      acts: [],
    },
    history: {
      body: (
        <p className={s.oYears} dir="ltr">
          <b>
            <Digits text="1497" />
          </b>
          <span aria-hidden="true">→</span>
          <b>
            <Digits text={year} />
          </b>
        </p>
      ),
      acts: [],
    },
    cricket: {
      live: !!score,
      body: (
        <div className={s.oMatch}>
          {f.cricket ? (
            <>
              <span className={l.mono}>{f.cricket.today ? w.today : `${o.nextMatch} · ${f.cricket.date.slice(8, 10)}/${f.cricket.date.slice(5, 7)}`}</span>
              <b>{f.cricket.teams}</b>
              {score && (
                <span className={s.oScore} dir="ltr">
                  {score}
                </span>
              )}
            </>
          ) : (
            <p className={s.oNote}>{o.noMatch}</p>
          )}
          {f.guessOpen && <span className={`${l.pill} ${l.pillGo} ${s.oGuess}`}>{o.guessOpen}</span>}
        </div>
      ),
      acts: [],
    },
    music: {
      body: (
        <div className={s.oBars} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} style={{ ["--d" as string]: `${(i * 0.17) % 0.9}s` }} />
          ))}
        </div>
      ),
      acts: [],
    },
    learn: {
      body: (
        <p className={s.oLetters} aria-hidden="true">
          <span lang="en">A</span>
          <span lang="ar">ا</span>
          <span lang="hi">अ</span>
        </p>
      ),
      acts: [],
    },
    walk: {
      body: (
        <div className={s.oSteps} aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      ),
      acts: [],
    },
    property: {
      body: (
        <ul className={s.oUnits}>
          {PROPERTY[lang].land.cheat.split(" · ").map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      ),
      acts: [],
    },
  };

  const line = (k: OneKey) => (k === "music" ? w.musicLine : o.lines[k]);

  return (
    <section className={s.section} id="one" data-section="7" data-name={w.sections[5]} data-tone="brown" aria-labelledby="one-h" lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined}>
      <div className={l.wrap}>
        <LabelRow n={7} name={w.sections[5]} status={<span dir="ltr">{pad(n)}</span>} />
        <h2 className={`${s.h2} ${l.rise}`} id="one-h" data-reveal-rise>
          <span>
            <span>{o.title}</span>
          </span>
        </h2>
        <p className={s.lead}>{o.lead}</p>
      </div>

      <div className={s.one} data-one style={{ ["--n" as string]: n }}>
        <div className={s.oStick}>
          <div className={`${l.wrap} ${s.oGrid}`}>
            <nav className={s.oNav} aria-label={w.sections[5]}>
              <ol className={s.oList} data-olist>
                {ONE_KEYS.map((k, i) => (
                  <li key={k}>
                    <button type="button" className={s.oPlace} data-ostep={i} aria-controls={`one-${k}`}>
                      <span className={s.oNum} dir="ltr">
                        {pad(i + 1)}
                      </span>
                      <PlaceIcon name={k} size={20} />
                      <span>{PLACES_NAV[k].name[lang]}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className={s.oFoot}>
                <span className={s.oBar} aria-hidden="true">
                  <span data-obar />
                </span>
                <a className={s.oSkip} href="#business">
                  {o.skip} <span aria-hidden="true">↓</span>
                </a>
              </div>
            </nav>

            <div className={s.oCards}>
              {ONE_KEYS.map((k, i) => {
                const c = card[k];
                const place = PLACES_NAV[k];
                return (
                  <article key={k} id={`one-${k}`} className={s.oCard} data-ocard={i} data-on={i === 0 || undefined} aria-labelledby={`one-${k}-h`}>
                    <p className={s.oTop}>
                      <span className={l.mono} dir="ltr">
                        {pad(i + 1)} / {pad(n)}
                      </span>
                      {c.live && <span className={`${l.pill} ${l.pillGo}`}>{w.now}</span>}
                    </p>
                    <div className={s.oHead}>
                      <PlaceIcon name={k} size={40} />
                      <h3 id={`one-${k}-h`}>
                        <Go href={place.href}>{place.name[lang]}</Go>
                      </h3>
                    </div>
                    <p className={s.oLine}>{line(k)}</p>
                    {c.body && <div className={s.oBody}>{c.body}</div>}
                    <div className={s.oActs}>
                      <Go className={`${l.btn} ${l.ink}`} href={place.href} aria-label={`${o.open}: ${place.name[lang]}`}>
                        {o.open} <span aria-hidden="true">{rtl ? "←" : "→"}</span>
                      </Go>
                      {c.acts.map((a) => (
                        <Go key={a.href} className={`${l.btn} ${l.ghost}`} href={a.href} {...away(a.href)}>
                          {a.icon}
                          {a.label}
                        </Go>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
