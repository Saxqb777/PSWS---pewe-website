import { Go } from "@/components/site/go";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import type { Post } from "@/lib/erp/board";
import { POST_KINDS, deathWords } from "@/lib/board";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { LIVE } from "@/lib/i18n/live";
import { fieldText } from "@/components/site/board-field";
import { deathOnBoard } from "@/components/site/flash-strip";
import { KIND_ICON, ThingIcon } from "@/components/site/thing-icon";
import { CallIcon, WaIcon } from "@/components/site/contact-buttons";
import { GREETING, waLink } from "@/components/site/contact-links";
import { PeweOnlyLine } from "@/components/site/pewe-only";
import { LabelRow, Roll } from "./label-row";
import l from "./shell.module.css";
import s from "./sections.module.css";

const MONTH: Record<Lang, string> = { en: "en-GB", hn: "en-GB", hi: "hi-IN", mr: "mr-IN", ur: "ur-IN", ar: "ar-u-nu-latn" };

/**
 * 09, the board: the five ways in as chips, the office's urgent message
 * pinned first with a gold edge, then what is up now, each with Call
 * and WhatsApp; a marriage or a function shows its date big. A death is
 * told without the name. One big button to put a post up.
 */
export function Board({ lang, posts, urgent, hidden = 0 }: { lang: Lang; posts: Post[]; urgent: { text: string; href: string | null } | null; hidden?: number }) {
  const w = LIVE[lang];
  const kinds = BOARD_FORM[lang].kinds;
  const rtl = RTL[lang];
  const say = { lang: HTML_LANG[lang], dir: rtl ? ("rtl" as const) : undefined };
  const chips = [
    { f: "services", label: w.chips.services },
    { f: "market", label: w.chips.market },
    { f: "jobs", label: w.chips.jobs },
    { f: "function", label: w.chips.functions },
    { f: "help", label: w.chips.help },
  ];
  const count = posts.length + (urgent ? 1 : 0);

  return (
    <section className={s.section} id="board" data-section="9" data-name={w.sections[3]} data-tone="brown" aria-labelledby="board-h" {...say}>
      <div className={l.wrap}>
        <LabelRow n={9} name={w.sections[3]} status={<span dir="ltr">{count} ●</span>} />
        <div className={s.boardHead}>
          <div>
            <h2 className={`${s.h2} ${l.rise}`} id="board-h" data-reveal-rise>
              <span>
                <span>{w.boardTitle}</span>
              </span>
            </h2>
            <p className={s.lead} style={{ marginBottom: 0 }}>
              {w.boardLine}
            </p>
          </div>
          <Go className={`${l.btn} ${l.acc} ${l.big}`} href="/board/send">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <Roll>{w.putUp}</Roll>
          </Go>
        </div>

        <nav className={s.chips} aria-label={w.boardTitle}>
          {chips.map((c) => (
            <Go key={c.f} className={s.chip} href={`/board?f=${c.f}`}>
              {c.label}
            </Go>
          ))}
        </nav>

        <ul className={s.cards}>
          {urgent && (
            <li className={`${s.card} ${s.pinned}`} data-reveal>
              <Go className={s.cardBody} href={urgent.href ?? "/board"}>
                <span className={s.cardKind}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M14 3l7 7-3 1-4 4 1 5-2 1-4-5-5 5-1-1 5-5-5-4 1-2 5 1 4-4 1-3z" />
                  </svg>
                  {w.pinned} · {w.urgent}
                </span>
                <b>
                  <bdi dir="auto">{urgent.text}</bdi>
                </b>
              </Go>
            </li>
          )}
          {posts.map((x, i) => {
            if (x.kind === "death")
              return (
                <li key={x.id} className={s.card} data-reveal style={{ ["--i" as string]: i + 1 }}>
                  <Go className={s.cardBody} href={`/board#post-${x.id}`}>
                    <span className={s.cardKind}>
                      <ThingIcon name={KIND_ICON[x.kind] ?? "paper"} size={15} />
                      {kinds[x.kind]}
                    </span>
                    <b>{deathOnBoard(lang, deathWords(x.words))}</b>
                  </Go>
                </li>
              );
            const line = fieldText(x, lang);
            const dated = !!x.event_on && ["marriage", "function", "tournament"].includes(x.kind);
            const d = x.event_on ? new Date(`${x.event_on}T00:00:00Z`) : null;
            return (
              <li key={x.id} className={s.card} data-section-kind={POST_KINDS[x.kind].section} data-reveal style={{ ["--i" as string]: i + 1 }}>
                {dated && d && (
                  <span className={s.cardDate} aria-hidden="true">
                    <b dir="ltr">{d.getUTCDate()}</b>
                    <span>{d.toLocaleDateString(MONTH[lang], { month: "short", timeZone: "UTC" })}</span>
                  </span>
                )}
                <Go className={s.cardBody} href={`/board#post-${x.id}`}>
                  <span className={s.cardKind}>
                    <ThingIcon name={KIND_ICON[x.kind] ?? "paper"} size={15} />
                    {kinds[x.kind]}
                    {x.event_on ? ` · ${dateIn(lang, x.event_on, { year: false })}` : ""}
                  </span>
                  <b>{x.title}</b>
                  {line && <span>{line}</span>}
                </Go>
                {x.contact && (
                  <span className={s.cardActs}>
                    <a className={`${l.btn} ${l.ink}`} href={`tel:+${x.contact}`} aria-label={`${w.call}: ${x.title}`}>
                      <CallIcon size={18} />
                      {w.call}
                    </a>
                    {/^91[6-9]/.test(x.contact) && (
                      <a
                        className={`${l.btn} ${s.wa}`}
                        href={waLink(x.contact, `${GREETING}\n\nI saw this on the Pewe board: ${x.title}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${w.wa}: ${x.title}`}
                      >
                        <WaIcon size={18} />
                        {w.wa}
                      </a>
                    )}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        {/* members' notices, for anyone not signed in: how many, and the sign-in */}
        {hidden > 0 && <PeweOnlyLine lang={lang} n={hidden} />}
        {!posts.length && !urgent && !hidden && <p className={s.lead}>{w.nothing}</p>}

        <div className={s.boardFoot}>
          <Go className={s.more} href="/board">
            {w.seeBoard} <span aria-hidden="true">{rtl ? "←" : "→"}</span>
          </Go>
          <Go className={s.more} href="/board/marriages">
            {BOARD_FORM[lang].kinds.marriage}
          </Go>
        </div>
      </div>
    </section>
  );
}
