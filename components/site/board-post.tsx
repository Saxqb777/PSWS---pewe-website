import { DEGREES, DIRECTORY, POST_KINDS, WORK_KINDS, boardDate, showIndian } from "@/lib/board";
import { dateIn, HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { BOARD } from "@/lib/i18n/board";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { DIRECTORY_IN } from "@/lib/i18n/directory";
import type { DirectoryKind } from "@/lib/board";
import { ContactLines, SALAM, type Contact } from "@/components/site/contact-links";
import { LIVE_URL } from "@/lib/site";
import type { Post } from "@/lib/erp/board";
import b from "./board.module.css";

/** A number on a post, to call, WhatsApp or SMS (a landline only to call). */
export function postContact(digits: string): Contact {
  const mobile = /^91[6-9]/.test(digits);
  return { shown: showIndian(digits), tel: `tel:+${digits}`, wa: mobile ? digits : null };
}

/** What a post's field says, in words: a graduate's degree or a directory number's kind, else as typed. */
export function fieldText(p: Pick<Post, "kind" | "field">, lang: Lang = "en"): string | null {
  if (!p.field) return null;
  const c = BOARD[lang].card;
  if (p.kind === "graduate") return p.field in DEGREES ? BOARD_FORM[lang].degrees[p.field as keyof typeof DEGREES] : p.field;
  if (p.kind === "directory") return p.field in DIRECTORY ? DIRECTORY_IN[lang][p.field as DirectoryKind] : p.field;
  if (p.kind === "death") return `${c.funeral}: ${p.field}`;
  if (p.kind === "marriage" || p.kind === "function" || p.kind === "lost" || p.kind === "ration" || p.kind === "licence") return `${c.where}: ${p.field}`;
  if (p.kind === "tournament") return `${c.ground}: ${p.field}`;
  if (p.kind === "scheme") return `${c.apply}: ${p.field}`;
  if (p.kind === "blood") return `${c.bloodGroup}: ${p.field}`;
  if (p.kind === "work") return p.field in WORK_KINDS ? BOARD_FORM[lang].workKinds[p.field as keyof typeof WORK_KINDS] : p.field;
  return p.field;
}

/** A WhatsApp message to share a post, to a person or a group: what it is, the headline, and the board's link. */
export function shareText(p: Pick<Post, "kind" | "title" | "event_on" | "field">): string {
  const field = fieldText(p);
  return [
    `*${POST_KINDS[p.kind].en}*${p.event_on ? ` · ${boardDate(p.event_on)}` : ""}`,
    p.title,
    field,
    "",
    `On the Pewe board: ${LIVE_URL}/board`,
  ]
    .filter((x) => x !== null)
    .join("\n");
}

/** wa.me with no number: WhatsApp asks whom to send it to, a person or a group. */
export const shareLink = (p: Pick<Post, "kind" | "title" | "event_on" | "field">) => `https://wa.me/?text=${encodeURIComponent(shareText(p))}`;

/** One post on the board, as a card: what it is and when, the headline, the lines, and whom to ask. */
export function PostCard({ p, office, lang = "en" }: { p: Post; office: Contact[]; lang?: Lang }) {
  const field = fieldText(p, lang);
  const c = BOARD[lang].card;
  const hello = `${SALAM}\n\nI saw this on the Pewe board: ${p.title}`;
  return (
    <li className={`${b.card} ${p.kind === "death" ? b.cardDeath : ""}`} id={`post-${p.id}`} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <p className={b.meta}>
        <span>{lang === "en" ? POST_KINDS[p.kind].en : BOARD_FORM[lang].kinds[p.kind]}</span>
        {p.event_on && <span>{dateIn(lang, p.event_on)}</span>}
        {p.place && <span>{p.place}</span>}
      </p>
      <h3 className={b.cardTitle}>{p.title}</h3>
      {p.kind === "death" && (
        <p className={b.dua} lang="ar">
          Inna lillahi wa inna ilayhi raji&lsquo;un
        </p>
      )}
      {field && <p className={b.field}>{field}</p>}
      {p.body && <p className={b.body}>{p.body}</p>}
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
      <p className={b.foot}>
        {p.contact ? (
          <ContactLines contacts={[postContact(p.contact)]} text={hello} />
        ) : (
          <>
            {c.askOffice} <ContactLines contacts={office} text={hello} />
          </>
        )}
        <br />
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
