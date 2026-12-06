import { DEGREES, DIRECTORY, POST_KINDS, boardDate, showIndian } from "@/lib/board";
import { ContactLines, SALAM, type Contact } from "@/components/site/contact-links";
import type { Post } from "@/lib/erp/board";
import b from "./board.module.css";

/** A number on a post, to call, WhatsApp or SMS (a landline only to call). */
export function postContact(digits: string): Contact {
  const mobile = /^91[6-9]/.test(digits);
  return { shown: showIndian(digits), tel: `tel:+${digits}`, wa: mobile ? digits : null };
}

/** What a post's field says, in words: a graduate's degree or a directory number's kind, else as typed. */
export function fieldText(p: Pick<Post, "kind" | "field">): string | null {
  if (!p.field) return null;
  if (p.kind === "graduate") return DEGREES[p.field as keyof typeof DEGREES] ?? p.field;
  if (p.kind === "directory") return DIRECTORY[p.field as keyof typeof DIRECTORY] ?? p.field;
  if (p.kind === "death") return `Janaza: ${p.field}`;
  if (p.kind === "function") return `Where: ${p.field}`;
  return p.field;
}

/** One post on the board, as a card: what it is and when, the headline, the lines, and whom to ask. */
export function PostCard({ p, office }: { p: Post; office: Contact[] }) {
  const field = fieldText(p);
  const hello = `${SALAM}\n\nI saw this on the Pewe board: ${p.title}`;
  return (
    <li className={`${b.card} ${p.kind === "death" ? b.cardDeath : ""}`}>
      <p className={b.meta}>
        <span>{POST_KINDS[p.kind].en}</span>
        {p.event_on && <span>{boardDate(p.event_on)}</span>}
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
      <p className={b.foot}>
        {p.contact ? (
          <ContactLines contacts={[postContact(p.contact)]} text={hello} />
        ) : (
          <>
            Ask the office: <ContactLines contacts={office} text={hello} />
          </>
        )}
        <br />
        <span style={{ opacity: 0.75 }}>Sent by {p.name}</span>
      </p>
    </li>
  );
}
