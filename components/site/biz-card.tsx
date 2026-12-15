import { Go } from "@/components/site/go";
import { LIVE_URL, SOCIETY } from "@/lib/site";
import { showMobile } from "@/lib/board";
import { wadiName } from "@/lib/wadis";
import { socialOf, type Social } from "@/lib/socials";
import { CARD_ICON, CARD_PLACE, CARD_SITE, type CardIcon } from "./card-icons";
import c from "./biz-card.module.css";

/** What a card face shows: the person's own lines, nothing the office keeps for itself. */
export interface CardFace {
  name: string;
  name_mr: string | null;
  title: string | null;
  title_mr: string | null;
  business: string | null;
  business_mr: string | null;
  socials: Social[];
  phone: string;
  whatsapp: string | null;
  email: string | null;
  wadi: string | null;
  city: string | null;
}

const LIVES = { en: "Lives in", mr: "राहणे" };

/** "IG @printage · FB /printage": the first three, short enough for a card. */
export const socialLine = (list: Social[]) =>
  list
    .slice(0, 3)
    .map((x) => {
      const s = socialOf(x.kind)!;
      return x.kind === "website" ? s.show(x.handle) : `${s.short} ${s.show(x.handle)}`;
    })
    .join("  ·  ");

/** The faint lines in the corner: Pewe's hills as the front page's map draws them. */
function Contours() {
  return (
    <svg className={c.contours} viewBox="0 0 200 130" aria-hidden="true" preserveAspectRatio="xMaxYMin slice">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path
          key={i}
          d={`M${200 - i * 3} ${-10 + i * 2} C ${170 - i * 9} ${12 + i * 7}, ${150 - i * 12} ${28 + i * 11}, ${120 - i * 14} ${18 + i * 15} S ${70 - i * 6} ${60 + i * 10}, ${40 - i * 4} ${130}`}
        />
      ))}
    </svg>
  );
}

/** One line in the card's foot: a small icon in its own column, then the words, so every line starts at the same place. */
function Row({ icon, children, className = "", ltr = false }: { icon: CardIcon; children: React.ReactNode; className?: string; ltr?: boolean }) {
  return (
    <p className={`${c.row} ${className}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className={c.icon}>
        <path d={CARD_ICON[icon]} />
      </svg>
      <span dir={ltr ? "ltr" : undefined}>{children}</span>
    </p>
  );
}

/**
 * One face of a PSWS business card, in English or Marathi, at a real card's
 * shape (85 × 55 mm). The QR opens the main site.
 */
export function BizCard({ card, face, qr, sample = false }: { card: CardFace; face: "en" | "mr"; qr: string | null; sample?: boolean }) {
  const mr = face === "mr";
  const name = mr ? (card.name_mr ?? card.name) : card.name;
  const title = mr ? (card.title_mr ?? card.title) : card.title;
  const company = mr ? (card.business_mr ?? card.business) : card.business;
  const wadi = wadiName(card.wadi, mr ? "mr" : "en");
  return (
    // a card is always read left to right, also on an Urdu or Arabic page
    <figure className={`${c.card} ${mr ? c.mr : ""} ${sample ? c.sample : ""}`} lang={mr ? "mr" : "en"} dir="ltr" data-face={face}>
      <Contours />
      <div className={c.edge} aria-hidden="true" />
      <header className={c.head}>
        {/* eslint-disable-next-line @next/next/no-img-element -- printed and drawn as a picture too */}
        <img src="/images/psws-seal.jpg" alt="" width={40} height={40} className={c.seal} />
        <span>
          <b>{mr ? SOCIETY.nameMarathi : SOCIETY.name}</b>
          <small>{CARD_PLACE[face]}</small>
        </span>
      </header>
      <div className={c.body}>
        <div className={c.who}>
          <p className={c.name}>{name}</p>
          {title && <p className={c.role}>{title}</p>}
          {company && <p className={c.company}>{company}</p>}
        </div>
        {qr && <div className={c.qr} dangerouslySetInnerHTML={{ __html: qr }} />}
      </div>
      <footer className={c.foot}>
        <div className={c.rows}>
          <Row icon="phone" className={c.phone} ltr>
            {showMobile(card.phone)}
            {card.whatsapp && card.whatsapp !== card.phone && <>{"  ·  "}WA {showMobile(card.whatsapp)}</>}
          </Row>
          {card.email && (
            <Row icon="mail" ltr>
              {card.email}
            </Row>
          )}
          {card.socials.length > 0 && (
            <Row icon="link" ltr>
              {socialLine(card.socials)}
            </Row>
          )}
          {(wadi || card.city) && <Row icon="pin">{[wadi, card.city ? `${LIVES[face]} ${card.city}` : null].filter(Boolean).join(" · ")}</Row>}
        </div>
        <Go className={c.site} href={LIVE_URL} lang="en">
          {CARD_SITE}
        </Go>
      </footer>
    </figure>
  );
}
