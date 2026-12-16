import { Go } from "@/components/site/go";
import { bizPhoto, showIndian } from "@/lib/board";
import type { Lang } from "@/lib/lang";
import Image from "next/image";
import type { Post } from "@/lib/erp/board";
import { BOARD } from "@/lib/i18n/board";
import { BUSINESS_PAGE } from "@/lib/i18n/business-page";
import { NUMBERS } from "@/lib/i18n/numbers";
import { GREETING } from "./contact-links";
import { ContactButtons } from "./contact-buttons";
import { LinkedText } from "./linked-text";
import { ThingIcon } from "./thing-icon";
import { fieldText } from "./board-field";
import { shareLink } from "./board-post";
import s from "./shop-card.module.css";

/** the way to a business's own page, with all its photos */
const MORE: Record<Lang, string> = { en: "Photos and details", hn: "Photo aur poori jaankari", hi: "फ़ोटो और पूरी जानकारी", mr: "फोटो आणि पूर्ण माहिती", ur: "تصویریں اور پوری معلومات", ar: "الصور والتفاصيل الكاملة" };

/** "Name · Owner", as the office writes a business: the shop's name, and whose it is. */
export function splitTitle(title: string): { name: string; owner: string | null } {
  const i = title.indexOf(" · ");
  if (i <= 0) return { name: title.trim(), owner: null };
  return { name: title.slice(0, i).trim(), owner: title.slice(i + 3).trim() || null };
}

/** the painted sign when no card photo came with it: the first letter of its first two words */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter((w) => /^[\p{L}\p{N}]/u.test(w));
  return words
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join("")
    .toUpperCase();
}

/**
 * One business on /business, like a shop on a street: its sign on top (the
 * visiting card the office put up with it, or its letters painted on brown),
 * what it does and where, its name, whose it is, the lines it sent, then Call
 * and WhatsApp. The number only ever comes from the post. What the business
 * sent is in its own words (mostly English), so it reads in its own direction
 * (dir="auto") even on the Urdu page. Alone in its place
 * (solo), it lies wide on a big screen: the sign on the left, the rest beside it.
 */
export function ShopCard({ p, lang, hello, solo = false }: { p: Post; lang: Lang; hello: string; solo?: boolean }) {
  const w = BUSINESS_PAGE[lang];
  const { name, owner } = splitTitle(p.title);
  const field = fieldText(p, lang);
  const photo = p.file && !p.file.pdf ? p.file.id : null;
  return (
    <li className={`${s.card} ${solo ? s.solo : ""}`} id={`post-${p.id}`}>
      {photo ? (
        <a className={s.sign} href={bizPhoto(photo)} target="_blank" rel="noopener noreferrer">
          {/* the visiting card, shrunk for the screen; its box keeps its place while it comes */}
          <Image src={bizPhoto(photo)} alt={`${w.card} ${name}`} fill sizes="(min-width: 1100px) 420px, (min-width: 700px) 50vw, 100vw" />
        </a>
      ) : (
        <span className={`${s.sign} ${s.painted}`} aria-hidden="true">
          <b>{initials(name)}</b>
        </span>
      )}
      <div className={s.text}>
        {field && (
          <p className={s.what} dir="auto">
            {field}
          </p>
        )}
        <h3 className={s.name} dir="auto">
          {name}
        </h3>
        {owner && (
          <p className={s.owner}>
            <ThingIcon name="people" size={16} />
            <span dir="auto">{owner}</span>
          </p>
        )}
        {p.body && (
          <p className={s.body} dir="auto">
            <LinkedText text={p.body} />
          </p>
        )}
        {p.file?.pdf && (
          <a className={s.pdf} href={`/board/file/${p.file.id}`} target="_blank" rel="noopener noreferrer">
            {BOARD[lang].card.openPdf}
          </a>
        )}
      </div>
      <div className={s.acts}>
        {p.contact && (
          <ContactButtons
            digits={p.contact}
            shown={showIndian(p.contact)}
            text={`${GREETING}\n\n${hello}`}
            call={NUMBERS[lang].call}
            wa={NUMBERS[lang].wa}
            who={name}
          />
        )}
        {p.kind === "business" && (
          <Go className={s.more} href={`/business/${p.id}${lang === "en" ? "" : `?lang=${lang}`}`}>
            {MORE[lang]} →
          </Go>
        )}
        <a className={s.share} href={shareLink(p)} target="_blank" rel="noopener noreferrer">
          {w.share}
        </a>
      </div>
    </li>
  );
}
