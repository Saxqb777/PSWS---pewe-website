import { Go } from "@/components/site/go";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import type { TodayFacts } from "@/lib/erp/today";
import Image from "next/image";
import type { Post } from "@/lib/erp/board";
import { AREA_NAME, areaOf } from "@/lib/business-area";
import { bizPhoto } from "@/lib/board";
import { isLeadBusiness, takeTurns } from "@/lib/business-first";
import { GREETING, waLink } from "@/components/site/contact-links";
import { CallIcon, WaIcon } from "@/components/site/contact-buttons";
import { LIVE } from "@/lib/i18n/live";
import { BUSINESS_PART } from "@/lib/i18n/live-more";
import { BUSINESS_PAGE } from "@/lib/i18n/business-page";
import { initials, splitTitle } from "@/components/site/shop-card";
import { VAN_WORDS } from "@/lib/i18n/van-card";
import { LabelRow } from "./label-row";
import l from "./shell.module.css";
import s from "./sections.module.css";

const Arrow = ({ rtl }: { rtl: boolean }) => <span aria-hidden="true">{rtl ? "←" : "→"}</span>;

/** Call, and WhatsApp for a mobile: the number only ever comes from the post */
function Reach({ p, lang, text }: { p: Post; lang: Lang; text: string }) {
  const w = LIVE[lang];
  if (!p.contact) return null;
  return (
    <span className={s.bReach}>
      <a className={`${l.btn} ${l.ink} ${s.bBtn}`} href={`tel:+${p.contact}`} aria-label={`${w.call}: ${p.title}`}>
        <CallIcon size={18} />
        {w.call}
      </a>
      {/^91[6-9]/.test(p.contact) && (
        <a className={`${l.btn} ${s.wa} ${s.bBtn}`} href={waLink(p.contact, `${GREETING}\n\n${text}`)} target="_blank" rel="noopener noreferrer" aria-label={`${w.wa}: ${p.title}`}>
          <WaIcon size={18} />
          {w.wa}
        </a>
      )}
    </span>
  );
}

/**
 * 08, Pewe business: the one on top now (every business and Khalid's
 * transport take turns there, 2 hours each), then the next ones (six at most), each with its visiting
 * card, whose it is, and Call and WhatsApp; a tile to put up your own fills
 * the row when there are fewer than six; then every business.
 */
export function BusinessPart({ lang, f, cards = [] }: { lang: Lang; f: TodayFacts; cards?: number[] }) {
  const w = LIVE[lang];
  const b = BUSINESS_PART[lang];
  const rtl = RTL[lang];
  const q = lang === "en" ? "" : `?lang=${lang}`;
  const lead = f.transport.find(isLeadBusiness) ?? null;
  const turns = takeTurns(lead ? [lead, ...f.business] : f.business);
  const top = turns[0] ?? null;
  const list = turns.slice(1, 7);
  const topName = top && top !== lead ? splitTitle(top.title) : null;
  const count = f.business.length + (lead ? 1 : 0);
  // Khalid's own visiting card (the one he chose), when the office has made it: its picture, which opens it to save or send
  const leadCard = lead && lead.contact && cards.includes(lead.id) ? `/transport/card/${lead.id}` : null;
  return (
    <section className={s.section} id="business" data-section="8" data-name={w.sections[11]} data-tone="brown" aria-labelledby="business-h" lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined}>
      <div className={l.wrap}>
        <LabelRow n={8} name={w.sections[11]} status={count ? <span dir="ltr">{count} ●</span> : undefined} />
        <h2 className={`${s.h2} ${l.rise}`} id="business-h" data-reveal-rise>
          <span>
            <span>{b.title}</span>
          </span>
        </h2>
        <p className={s.bLine}>{b.line}</p>

        {top && (
          <article className={s.bLead} data-reveal>
            <span className={s.bTag}>
              {b.lead} · {top === lead ? b.transport : AREA_NAME[areaOf(top.place, top.field)][lang]}
            </span>
            <h3 dir="auto">{topName ? topName.name : top.title}</h3>
            {topName?.owner && <p dir="auto">{topName.owner}</p>}
            {top === lead ? top.body && <p dir="auto">{top.body}</p> : top.field && <p dir="auto">{top.field}</p>}
            {top === lead && leadCard && (
              <Go className={s.bLeadCard} href={leadCard} aria-label={`${VAN_WORDS[lang].open}: ${top.title}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- his visiting card, drawn by the site */}
                <img src={`${leadCard}/image`} alt={VAN_WORDS[lang].alt(top.title)} width={1050} height={600} loading="lazy" decoding="async" />
              </Go>
            )}
            <Reach p={top} lang={lang} text={b.hello} />
            {top === lead && (
              <Go className={s.more} href={`/transport${q}`}>
                {b.allTransport} <Arrow rtl={rtl} />
              </Go>
            )}
          </article>
        )}

        {list.length > 0 ? (
          <ul className={s.bGrid}>
            {list.map((x, i) => {
              const { name, owner } = splitTitle(x.title);
              const photo = x.file && !x.file.pdf ? x.file.id : null;
              const card = x === lead ? leadCard : null;
              return (
                <li key={x.id} data-reveal style={{ ["--i" as string]: i % 3 }}>
                  <article className={s.bCard}>
                    {card ? (
                      <Go className={s.bSign} href={card} aria-label={`${VAN_WORDS[lang].open}: ${x.title}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- his visiting card, drawn by the site */}
                        <img src={`${card}/image`} alt={VAN_WORDS[lang].alt(x.title)} loading="lazy" />
                      </Go>
                    ) : photo && x.kind === "business" ? (
                      <span className={s.bSign}>
                        {/* the visiting card, shrunk for the screen */}
                        <Image src={bizPhoto(photo)} alt={`${BUSINESS_PAGE[lang].card} ${name}`} fill sizes="(min-width: 1100px) 360px, (min-width: 700px) 45vw, 90vw" />
                      </span>
                    ) : photo ? (
                      <span className={s.bSign}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- the visiting card, as sent */}
                        <img src={`/board/file/${photo}`} alt={`${BUSINESS_PAGE[lang].card} ${name}`} loading="lazy" />
                      </span>
                    ) : (
                      <span className={`${s.bSign} ${s.bPainted}`} aria-hidden="true">
                        <b>{initials(name)}</b>
                      </span>
                    )}
                    <span className={s.bWhere}>{x === lead ? b.transport : AREA_NAME[areaOf(x.place, x.field)][lang]}</span>
                    <h3 dir="auto">{name}</h3>
                    {owner && (
                      <p className={s.bOwner} dir="auto">
                        {owner}
                      </p>
                    )}
                    {x === lead ? x.body && <p dir="auto">{x.body}</p> : x.field && <p dir="auto">{x.field}</p>}
                    <Reach p={x} lang={lang} text={b.hello} />
                  </article>
                </li>
              );
            })}
            {list.length < 6 && (
              <li className={s.bPutItem} data-reveal>
                <Go className={s.bPut} href="/board/send?kind=business">
                  <span aria-hidden="true">+</span>
                  <b>{b.put}</b>
                  <small>{BUSINESS_PAGE[lang].steps[1]}</small>
                </Go>
              </li>
            )}
          </ul>
        ) : (
          <p className={s.bLine}>{b.none}</p>
        )}

        <div className={s.bActs}>
          <Go className={`${l.btn} ${l.ink}`} href={`/business${q}`}>
            {b.all} <Arrow rtl={rtl} />
          </Go>
          <Go className={`${l.btn} ${l.ghost} ${s.qGhost}`} href="/board/send?kind=business">
            {b.put}
          </Go>
        </div>
      </div>
    </section>
  );
}
