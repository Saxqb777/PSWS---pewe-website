"use client";

import { useEffect, useRef, useState } from "react";
import { CARD } from "@/lib/i18n/card";
import { LANG_COOKIE, type Lang } from "@/lib/lang";
import { sealHole } from "@/lib/qr-seal";
import { GREETING, SOCIETY } from "@/lib/site";
import { waLink } from "./contact-links";
import { CallIcon, WaIcon } from "./contact-buttons";
import { CARD_ICON, CARD_PLACE, CARD_SITE, type CardIcon } from "./card-icons";
import k from "./card-page.module.css";
import { printPage } from "@/lib/print-page";

/** What the picture of the card needs, already in words. */
export interface CardDraw {
  name: string;
  nameMr: string;
  role: string;
  roleMr: string;
  company: string | null;
  companyMr: string | null;
  socials: string | null;
  phone: string;
  whatsapp: string | null;
  email: string | null;
  where: string;
  whereMr: string;
}

const W = 1700;
const H = 1100;

/** A font the page sets in a CSS variable, read where the card is drawn: the site's pages set their own letters there. */
const cssFont = (v: string, fallback: string, from: Element) => {
  const f = getComputedStyle(from).getPropertyValue(v).trim();
  return f || fallback;
};

function image(src: string): Promise<HTMLImageElement | null> {
  return new Promise((done) => {
    const i = new Image();
    i.onload = () => done(i);
    i.onerror = () => done(null);
    i.src = src;
  });
}

/** The longest text that fits, with "…" when it has to be cut. */
function fit(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > width) t = t.slice(0, -1);
  return `${t}…`;
}

/** The card as a picture, drawn the way the page shows it: twice a phone screen's sharpness. */
async function draw(face: "en" | "mr", c: CardDraw, qr: string[]): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  // the letters of the card on the page, not the front page's: the picture looks like the card it was saved from
  const from = document.querySelector(`figure[data-face="${face}"]`) ?? document.documentElement;
  const serif = cssFont(face === "mr" ? "--font-tiro-marathi" : "--font-newsreader", "Georgia, serif", from);
  const sans = cssFont(face === "mr" ? "--font-tiro-marathi" : "--font-plex-sans", "sans-serif", from);
  const plain = cssFont("--font-plex-sans", "sans-serif", from);
  const mono = cssFont("--font-plex-mono", "monospace", from);
  await document.fonts?.ready;

  const padL = 153;
  const padR = 102;
  const padT = 94;
  const padB = 85;
  const cq = (W - padL - padR) / 100;
  const ink = "#18201d";
  const red = "#a4472b";

  ctx.fillStyle = "#fbfaf6";
  ctx.fillRect(0, 0, W, H);
  // the laterite edge
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#b4532f");
  g.addColorStop(0.55, "#a4472b");
  g.addColorStop(1, "#8a3a22");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W * 0.032, H);
  // Pewe's contour lines in the corner
  ctx.save();
  ctx.strokeStyle = "rgba(164, 71, 43, 0.16)";
  ctx.lineWidth = 3;
  const sx = (W * 0.58) / 200;
  const sy = (H * 0.72) / 130;
  const ox = W - W * 0.58;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(ox + (200 - i * 3) * sx, (-10 + i * 2) * sy);
    ctx.bezierCurveTo(ox + (170 - i * 9) * sx, (12 + i * 7) * sy, ox + (150 - i * 12) * sx, (28 + i * 11) * sy, ox + (120 - i * 14) * sx, (18 + i * 15) * sy);
    ctx.quadraticCurveTo(ox + (70 - i * 6) * sx, (60 + i * 10) * sy, ox + (40 - i * 4) * sx, 130 * sy);
    ctx.stroke();
  }
  ctx.restore();

  // the seal and the Society's name
  const seal = await image("/images/psws-seal.jpg");
  const sealSize = 8.5 * cq;
  if (seal) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(padL + sealSize / 2, padT + sealSize / 2, sealSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(seal, padL, padT, sealSize, sealSize);
    ctx.restore();
  }
  const hx = padL + sealSize + 3 * cq;
  ctx.fillStyle = ink;
  ctx.textBaseline = "alphabetic";
  ctx.font = face === "mr" ? `400 ${3.4 * cq}px ${serif}` : `600 ${2.9 * cq}px ${sans}`;
  if (face === "en" && "letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${0.08 * 2.9 * cq}px`;
  ctx.fillText(face === "mr" ? SOCIETY.nameMarathi : SOCIETY.name.toUpperCase(), hx, padT + sealSize * 0.48);
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px";
  ctx.fillStyle = "#6b6f66";
  ctx.font = `400 ${2.3 * cq}px ${mono}`;
  ctx.fillText(CARD_PLACE[face], hx, padT + sealSize * 0.86);

  // the QR on the right, the name and work beside it
  const qrSize = 19 * cq;
  // the foot's lines, each behind its icon, as the page shows them
  const where = face === "mr" ? c.whereMr : c.where;
  const rows: [CardIcon, string][] = [
    ["phone", `${c.phone}${c.whatsapp ? `  ·  WA ${c.whatsapp}` : ""}`],
    ...(c.email ? [["mail", c.email] as [CardIcon, string]] : []),
    ...(c.socials ? [["link", c.socials] as [CardIcon, string]] : []),
    ...(where ? [["pin", where] as [CardIcon, string]] : []),
  ];
  const rowH = 4.6 * cq;
  const footTop = H - padB - rows.length * rowH - 1.2 * cq;
  const bodyMid = (padT + sealSize + footTop) / 2;
  const qx = W - padR - qrSize;
  const qy = bodyMid - qrSize / 2;
  ctx.fillStyle = "#fff";
  ctx.fillRect(qx, qy, qrSize, qrSize);
  ctx.strokeStyle = "#d9d4c6";
  ctx.lineWidth = 2;
  ctx.strokeRect(qx, qy, qrSize, qrSize);
  const inner = qrSize - 2.4 * cq;
  const cell = inner / qr.length;
  ctx.fillStyle = ink;
  qr.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === "1") ctx.fillRect(qx + 1.2 * cq + x * cell, qy + 1.2 * cq + y * cell, cell + 0.5, cell + 0.5);
  });
  // Pewe's seal in the middle, as on the page and the office's code: the squares under it are already left out
  if (seal) {
    const { r } = sealHole(qr.length);
    const mx = qx + 1.2 * cq + (qr.length / 2) * cell;
    const my = qy + 1.2 * cq + (qr.length / 2) * cell;
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, r * cell, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(seal, mx - r * cell, my - r * cell, r * cell * 2, r * cell * 2);
    ctx.restore();
  }

  const textW = qx - padL - 4 * cq;
  const name = face === "mr" ? c.nameMr : c.name;
  let size = (face === "mr" ? 6.8 : 7.4) * cq;
  ctx.font = `500 ${size}px ${serif}`;
  while (ctx.measureText(name).width > textW && size > 3.6 * cq) {
    size -= 2;
    ctx.font = `500 ${size}px ${serif}`;
  }
  ctx.fillStyle = ink;
  ctx.fillText(fit(ctx, name, textW), padL, bodyMid + size * 0.2);
  const role = face === "mr" ? c.roleMr : c.role;
  let below = bodyMid + size * 0.2;
  if (role) {
    below += 5 * cq;
    ctx.fillStyle = red;
    ctx.font = `400 ${3.1 * cq}px ${sans}`;
    ctx.fillText(fit(ctx, role, textW), padL, below);
  }
  const company = face === "mr" ? (c.companyMr ?? c.company) : c.company;
  if (company) {
    below += 4.4 * cq;
    ctx.fillStyle = ink;
    ctx.font = `600 ${3.1 * cq}px ${sans}`;
    ctx.fillText(fit(ctx, company, textW), padL, below);
  }

  // the foot: a rule, then the lines, each starting at the same place; the website at the right
  ctx.strokeStyle = "#d9d4c6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padL, footTop);
  ctx.lineTo(W - padR, footTop);
  ctx.stroke();
  ctx.font = `500 ${2.5 * cq}px ${mono}`;
  const siteW = ctx.measureText(CARD_SITE).width;
  const iconSize = 3 * cq;
  const textX = padL + iconSize + 1.6 * cq;
  const lineW = W - padR - siteW - 3 * cq - textX;
  let y = footTop + 2 * cq;
  rows.forEach(([icon, text], i) => {
    const phoneRow = i === 0;
    const size = (phoneRow ? 3.3 : 2.9) * cq;
    const mid = y + rowH / 2 - 0.4 * cq;
    // the icon, from the same lines the page draws
    ctx.save();
    ctx.translate(padL, mid - iconSize / 2);
    ctx.scale(iconSize / 24, iconSize / 24);
    ctx.strokeStyle = red;
    ctx.lineWidth = 1.9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D(CARD_ICON[icon]));
    ctx.restore();
    ctx.fillStyle = phoneRow ? ink : "#2f3530";
    ctx.font = phoneRow ? `600 ${size}px ${plain}` : `400 ${size}px ${icon === "pin" ? sans : plain}`;
    ctx.textBaseline = "middle";
    ctx.fillText(fit(ctx, text, lineW), textX, mid);
    y += rowH;
  });
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = red;
  ctx.font = `500 ${2.5 * cq}px ${mono}`;
  ctx.fillText(CARD_SITE, W - padR - siteW, H - padB);
  return new Promise((done) => canvas.toBlob(done, "image/png"));
}

/**
 * The card's page: English or Marathi, and what to do with it: call,
 * WhatsApp, save the contact, share the link, save it as a picture, print.
 */
export function CardTools({
  lang,
  code,
  url,
  draw: data,
  qr,
  phone,
  wa,
  faces,
}: {
  lang: Lang;
  code: string;
  url: string;
  draw: CardDraw;
  qr: string[];
  /** digits, with the country code */
  phone: string;
  wa: string;
  faces: { en: React.ReactNode; mr: React.ReactNode };
}) {
  // a Marathi page opens on the Marathi face
  const [face, setFace] = useState<"en" | "mr">(lang === "mr" ? "mr" : "en");
  // the words are looked up here: a server page cannot hand a component a function.
  // They follow the face, so the buttons change with it at once.
  const t = CARD[face === "mr" ? "mr" : lang === "mr" ? "en" : lang].page;
  const [busy, setBusy] = useState(false);

  /** English or Marathi for the whole page, the bars and the menu too, kept for the next pages like the language list does. */
  const pick = (to: "en" | "mr") => {
    if (to === face) return;
    setFace(to);
    document.cookie = `${LANG_COOKIE}=${to}; path=/; max-age=31536000; samesite=lax`;
    const u = new URL(window.location.href);
    u.searchParams.set("lang", to);
    window.location.assign(u.toString());
  };
  const shareText = t.shareText(face === "mr" ? data.nameMr : data.name);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: shareText, text: shareText, url });
        return;
      }
    } catch {
      return; // closed by the person
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`, "_blank", "noopener,noreferrer");
  };

  /**
   * The picture of the face on show, drawn ahead of the tap. A phone lets a
   * page hand over a file only during a tap, with nothing waited for first:
   * so the file is made when the card is shown, and the tap only sends it.
   */
  const made = useRef<{ face: "en" | "mr"; file: File } | null>(null);
  /** drawn after a tap that came too early: a second button sends it */
  const [late, setLate] = useState(false);
  /** the phone would not take the picture: a plain link to it instead */
  const [openLink, setOpenLink] = useState<string | null>(null);

  const make = async (f: "en" | "mr"): Promise<File | null> => {
    if (made.current?.face === f) return made.current.file;
    const blob = await draw(f, data, qr);
    if (!blob) return null;
    const file = new File([blob], `PSWS-card-${data.name.replace(/[^\w]+/g, "-")}-${f}.png`, { type: "image/png" });
    made.current = { face: f, file };
    return file;
  };

  useEffect(() => {
    // once the page is quiet: the seal and the letters are in by then
    const t = window.setTimeout(() => void make(face).catch(() => null), 300);
    return () => window.clearTimeout(t);
    // the card's words do not change while its page is open: only the face does
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [face]);

  /** Hand the picture over, in the same tap: to WhatsApp, the gallery, anywhere; on a computer, a download. */
  const hand = (file: File) => {
    let can = false;
    try {
      can = !!navigator.share && !!navigator.canShare?.({ files: [file] });
    } catch {
      can = false;
    }
    const link = URL.createObjectURL(file);
    setTimeout(() => URL.revokeObjectURL(link), 120_000);
    if (!can) {
      const a = document.createElement("a");
      a.href = link;
      a.download = file.name;
      document.body.append(a);
      a.click();
      a.remove();
      return;
    }
    let going: Promise<void>;
    try {
      going = navigator.share({ files: [file] });
    } catch (e) {
      going = Promise.reject(e);
    }
    going.then(
      () => setLate(false),
      (e: unknown) => {
        // closed without choosing: nothing more to do
        if (e instanceof DOMException && e.name === "AbortError") return;
        // the phone refused: the picture in a new tab, to keep or send from there; a link when that is stopped too
        if (!window.open(link, "_blank")) setOpenLink(link);
      },
    );
  };

  const picture = () => {
    setOpenLink(null);
    const ready = made.current?.face === face ? made.current.file : null;
    if (ready) return hand(ready);
    // tapped before it was drawn: draw it, then a second button sends it
    setBusy(true);
    make(face)
      .then((file) => {
        if (file) setLate(true);
      })
      .catch(() => undefined)
      .finally(() => setBusy(false));
  };

  return (
    <div className={k.cardTop}>
      <div className={k.toggle} role="group">
        <button type="button" aria-pressed={face === "en"} onClick={() => pick("en")} lang="en">
          {t.english}
        </button>
        <button type="button" aria-pressed={face === "mr"} onClick={() => pick("mr")} lang="mr">
          {t.marathi}
        </button>
      </div>
      <div className={`${k.faces} ${k.printArea}`}>
        <div data-face="en" hidden={face !== "en"} style={{ width: "100%", display: face === "en" ? "grid" : undefined, justifyItems: "center" }}>
          {faces.en}
        </div>
        <div data-face="mr" hidden={face !== "mr"} style={{ width: "100%", display: face === "mr" ? "grid" : undefined, justifyItems: "center" }}>
          {faces.mr}
        </div>
      </div>
      <p className={k.scan}>{t.scan}</p>
      <div className={k.actions}>
        <a className={k.call} href={`tel:+${phone}`}>
          <CallIcon /> {t.call}
        </a>
        <a className={k.wa} href={waLink(wa, `${GREETING}\n\n${t.waNote}`)} target="_blank" rel="noopener noreferrer">
          <WaIcon /> {t.wa}
        </a>
        <a href={`/card/${code}/vcf`}>{t.save}</a>
        <button type="button" onClick={share}>
          {t.share}
        </button>
        <button type="button" onClick={picture} disabled={busy}>
          {t.image}
        </button>
        <button type="button" onClick={printPage}>
          {t.print}
        </button>
        {late && (
          <button type="button" onClick={picture} style={{ gridColumn: "1 / -1", fontWeight: 700 }}>
            Picture ready: tap to save or send
          </button>
        )}
        {openLink && (
          <a href={openLink} target="_blank" rel="noopener" style={{ gridColumn: "1 / -1" }}>
            Open the picture
          </a>
        )}
      </div>
    </div>
  );
}
