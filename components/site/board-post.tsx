import { DEATH_WORDS, DEGREES, DIRECTORY, POST_KINDS, WORK_KINDS, boardDate, deathWords, showIndian } from "@/lib/board";
import { dateIn, HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { BOARD } from "@/lib/i18n/board";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { DIRECTORY_IN } from "@/lib/i18n/directory";
import type { DirectoryKind } from "@/lib/board";
import { ContactLines, GREETING, type Contact } from "@/components/site/contact-links";
import { ContactButtons } from "@/components/site/contact-buttons";
import { LinkedText } from "@/components/site/linked-text";
import { NUMBERS } from "@/lib/i18n/numbers";
import { LIVE_URL } from "@/lib/site";
import type { Post } from "@/lib/erp/board";
import { Countdown } from "./countdown";
import b from "./board.module.css";

/** A number on a post, to call, WhatsApp or SMS (a landline only to call). */
export function postContact(digits: string): Contact {
  const mobile = /^91[6-9]/.test(digits);
  return { shown: showIndian(digits), tel: `tel:+${digits}`, wa: mobile ? digits : null };
}

/** What a post's field says, in words: a graduate's degree or a directory number's kind, else as typed. */
export function fieldText(p: Pick<Post, "kind" | "field"> & { words?: Post["words"] }, lang: Lang = "en"): string | null {
  if (!p.field) return null;
  const c = BOARD[lang].card;
  if (p.kind === "graduate") return p.field in DEGREES ? BOARD_FORM[lang].degrees[p.field as keyof typeof DEGREES] : p.field;
  if (p.kind === "directory") return p.field in DIRECTORY ? DIRECTORY_IN[lang][p.field as DirectoryKind] : p.field;
  if (p.kind === "death") return `${DEATH_WORDS[deathWords(p.words)].funeral[lang]}: ${p.field}`;
  if (p.kind === "marriage" || p.kind === "function" || p.kind === "lost" || p.kind === "ration" || p.kind === "licence") return `${c.where}: ${p.field}`;
  if (p.kind === "tournament") return `${c.ground}: ${p.field}`;
  if (p.kind === "scheme") return `${c.apply}: ${p.field}`;
  if (p.kind === "blood") return `${c.bloodGroup}: ${p.field}`;
  if (p.kind === "work") return p.field in WORK_KINDS ? BOARD_FORM[lang].workKinds[p.field as keyof typeof WORK_KINDS] : p.field;
  return p.field;
}

/** A WhatsApp message to share a post, to a person or a group: what it is, the headline, and the board's link. */
export function shareText(p: Pick<Post, "kind" | "title" | "event_on" | "field"> & { words?: Post["words"] }): string {
  const field = fieldText(p);
  return [
    `*${POST_KINDS[p.kind].en}*${p.event_on ? ` · ${boardDate(p.event_on)}` : ""}`,
    p.title,
    p.kind === "death" ? DEATH_WORDS[deathWords(p.words)].line.en : null,
    field,
    "",
    `On the Pewe board: ${LIVE_URL}/board`,
  ]
    .filter((x) => x !== null)
    .join("\n");
}

/** wa.me with no number: WhatsApp asks whom to send it to, a person or a group. */
export const shareLink = (p: Pick<Post, "kind" | "title" | "event_on" | "field"> & { words?: Post["words"] }) => `https://wa.me/?text=${encodeURIComponent(shareText(p))}`;

const NEW_WORD: Record<Lang, string> = { en: "New", hn: "Naya", hi: "नया", mr: "नवे", ur: "نیا" };

/** One post on the board, as a card: what it is and when, the headline, the lines, and whom to ask. */
export function PostCard({ p, office, lang = "en" }: { p: Post; office: Contact[]; lang?: Lang }) {
  const field = fieldText(p, lang);
  const c = BOARD[lang].card;
  const hello = `${GREETING}\n\nI saw this on the Pewe board: ${p.title}`;
  // up in the last day and a half: a small "New" on the slip
  const fresh = !!p.decided_at && Date.now() - Date.parse(p.decided_at) < 36 * 3600 * 1000;
  return (
    <li className={`${b.card} ${p.kind === "death" ? b.cardDeath : ""}`} data-kind={p.kind} id={`post-${p.id}`} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      {fresh && <span className={b.newMark}>{NEW_WORD[lang]}</span>}
      <p className={b.meta}>
        <span>{lang === "en" ? POST_KINDS[p.kind].en : BOARD_FORM[lang].kinds[p.kind]}</span>
        {p.event_on && <span>{dateIn(lang, p.event_on)}</span>}
        {p.place && <span>{p.place}</span>}
      </p>
      <h3 className={b.cardTitle}>{p.title}</h3>
      {p.event_on && (p.kind === "marriage" || p.kind === "function" || p.kind === "tournament") && <Countdown iso={p.event_on} lang={lang} />}
      {p.kind === "death" && <DeathLine words={p.words} lang={lang} className={b.dua} />}
      {field && (
        <p className={b.field}>
          <LinkedText text={field} />
        </p>
      )}
      {p.body && (
        <p className={b.body}>
          <LinkedText text={p.body} />
        </p>
      )}
      {p.file &&
        (p.file.pdf ? (
          <a className={b.pdf} href={`/board/file/${p.file.id}`} target="_blank" rel="noopener noreferrer">
            {c.openPdf}
          </a>
        ) : (
          <a className={b.photo} href={`/board/file/${p.file.id}`} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/board/file/${p.file.id}`} alt={`With the post: ${p.title}`} loading="lazy" />
          </a>
        ))}
      {p.contact && (
        <ContactButtons
          digits={p.contact}
          shown={showIndian(p.contact)}
          text={hello}
          call={NUMBERS[lang].call}
          wa={NUMBERS[lang].wa}
          who={p.title}
          className={b.reach}
        />
      )}
      <p className={b.foot}>
        {!p.contact && (
          <>
            {c.askOffice} <ContactLines contacts={office} text={hello} />
            <br />
          </>
        )}
        <span style={{ opacity: 0.75 }}>
          {c.sentBy} {p.name}
        </span>
        {" · "}
        <a href={shareLink(p)} target="_blank" rel="noopener noreferrer">
          {c.share}
        </a>
      </p>
    </li>
  );
}

/** The words on a death notice, in the reader's language, as the family chose. */
export function DeathLine({ words, lang, className }: { words: Post["words"]; lang: Lang; className?: string }) {
  const w = deathWords(words);
  const line = DEATH_WORDS[w].line[lang];
  const said = /[\u0600-\u06FF]/.test(line) ? "ar" : /[\u0900-\u097F]/.test(line) ? (w === "general" || lang === "mr" ? "mr" : "hi") : undefined;
  return (
    <span className={className} lang={said} dir={said === "ar" ? "rtl" : undefined}>
      {line}
    </span>
  );
}
