import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { cardByCode } from "@/lib/erp/cards";
import { qrRowsWithSeal } from "@/lib/qr";
import { sealHole } from "@/lib/qr-seal";
import { showMobilePlain } from "@/lib/board";
import { wadiName } from "@/lib/wadis";
import { LIVE_URL, SOCIETY } from "@/lib/site";
import { socialOf, type Social } from "@/lib/socials";
import { CARD_ICON, CARD_PLACE, CARD_SITE, type CardIcon } from "@/components/site/card-icons";

export const dynamic = "force-dynamic";

/** The same size and places as the picture saved from the card page. */
const W = 1700;
const H = 1100;
const padL = 153;
const padR = 102;
const padT = 94;
const padB = 85;
const cq = (W - padL - padR) / 100;
const INK = "#18201d";
const RED = "#a4472b";
const PAPER = "#fbfaf6";
const MUTED = "#6b6f66";
const RULE = "#d9d4c6";

const dir = join(process.cwd(), "assets/pewe-card");
const files = () =>
  Promise.all([
    readFile(join(dir, "newsreader-latin-500-normal.woff")),
    readFile(join(dir, "ibm-plex-sans-latin-400-normal.woff")),
    readFile(join(dir, "ibm-plex-sans-latin-600-normal.woff")),
    readFile(join(dir, "ibm-plex-mono-latin-500-normal.woff")),
    readFile(join(process.cwd(), "public/images/psws-seal.jpg"), "base64"),
  ]);

/** "IG @printage · FB /printage": the first three, as on the card. */
const socialLine = (list: Social[]) =>
  list
    .slice(0, 3)
    .map((x) => {
      const s = socialOf(x.kind)!;
      return x.kind === "website" ? s.show(x.handle) : `${s.short} ${s.show(x.handle)}`;
    })
    .join("  ·  ");

/** A name that fits its width, in the card's letters (about half a letter's height wide, each). */
const nameSize = (name: string, width: number) => Math.max(3.6 * cq, Math.min(7.4 * cq, width / (name.length * 0.5)));

/**
 * One person's PSWS card as a picture: for WhatsApp to show when the card's
 * link is sent, and for saving. The English side: the drawing library cannot
 * join Marathi letters. Read from the card each time, so a change shows at once.
 */
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const card = await cardByCode(code).catch(() => null);
  if (!card) return new Response("Not found", { status: 404 });
  const [serif, sans, sansBold, mono, seal] = await files();
  const sealSrc = `data:image/jpeg;base64,${seal}`;

  const where = [wadiName(card.wadi, "en"), card.city ? `Lives in ${card.city}` : null].filter(Boolean).join(" · ");
  const wa = card.whatsapp && card.whatsapp !== card.phone ? `  ·  WA ${showMobilePlain(card.whatsapp)}` : "";
  const rows: [CardIcon, string][] = [
    ["phone", `${showMobilePlain(card.phone)}${wa}`],
    ...(card.email ? [["mail", card.email] as [CardIcon, string]] : []),
    ...(card.socials.length ? [["link", socialLine(card.socials)] as [CardIcon, string]] : []),
    ...(where ? [["pin", where] as [CardIcon, string]] : []),
  ];

  const sealSize = 8.5 * cq;
  const qrSize = 19 * cq;
  const rowH = 4.6 * cq;
  const footTop = H - padB - rows.length * rowH - 1.2 * cq;
  const bodyMid = (padT + sealSize + footTop) / 2;
  const qx = W - padR - qrSize;
  const qy = bodyMid - qrSize / 2;
  const textW = qx - padL - 4 * cq;

  // the code to the website, with Pewe's seal in the middle, as on the card
  const qr = qrRowsWithSeal(LIVE_URL);
  const n = qr.length;
  let d = "";
  qr.forEach((row, y) => {
    for (let x = 0; x < n; x++) if (row[x] === "1") d += `M${x} ${y}h1v1h-1z`;
  });
  const inner = qrSize - 2.4 * cq;
  const cell = inner / n;
  const { r } = sealHole(n);

  const size = nameSize(card.name, textW);
  const download = new URL(req.url).searchParams.has("download");
  const fileName = `${card.name.trim().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "card"}-PSWS-card.png`;

  const image = new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", position: "relative", background: PAPER, color: INK, fontFamily: "Plex" }}>
        {/* the laterite edge */}
        <div style={{ position: "absolute", left: 0, top: 0, width: W * 0.032, height: H, display: "flex", backgroundImage: "linear-gradient(180deg, #b4532f 0%, #a4472b 55%, #8a3a22 100%)" }} />

        {/* the seal and the Society's name */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sealSrc} width={sealSize} height={sealSize} style={{ position: "absolute", left: padL, top: padT, borderRadius: sealSize }} alt="" />
        <div style={{ position: "absolute", left: padL + sealSize + 3 * cq, top: padT + sealSize * 0.18, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontWeight: 600, fontSize: 2.9 * cq, letterSpacing: 0.08 * 2.9 * cq }}>{SOCIETY.name.toUpperCase()}</div>
          <div style={{ display: "flex", fontFamily: "PlexMono", fontSize: 2.3 * cq, color: MUTED, marginTop: 0.6 * cq }}>{CARD_PLACE.en}</div>
        </div>

        {/* name, work, company */}
        <div style={{ position: "absolute", left: padL, top: bodyMid - size * 0.8, width: textW, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "Newsreader", fontWeight: 500, fontSize: size, lineHeight: 1.05 }}>{card.name}</div>
          {card.title && <div style={{ display: "flex", fontSize: 3.1 * cq, color: RED, marginTop: 1.6 * cq }}>{card.title}</div>}
          {card.business && <div style={{ display: "flex", fontWeight: 600, fontSize: 3.1 * cq, marginTop: 0.6 * cq }}>{card.business}</div>}
        </div>

        {/* the QR */}
        <div style={{ position: "absolute", left: qx, top: qy, width: qrSize, height: qrSize, background: "#fff", border: `2px solid ${RULE}`, display: "flex" }}>
          <svg width={inner} height={inner} viewBox={`0 0 ${n} ${n}`} style={{ position: "absolute", left: 1.2 * cq - 2, top: 1.2 * cq - 2 }}>
            <path d={d} fill={INK} shapeRendering="crispEdges" />
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={sealSrc}
            width={r * cell * 2}
            height={r * cell * 2}
            style={{ position: "absolute", left: 1.2 * cq - 2 + (n / 2) * cell - r * cell, top: 1.2 * cq - 2 + (n / 2) * cell - r * cell, borderRadius: r * cell * 2 }}
            alt=""
          />
        </div>

        {/* the foot: a rule, the lines with their icons, the website */}
        <div style={{ position: "absolute", left: padL, top: footTop, width: W - padL - padR, height: 2, background: RULE, display: "flex" }} />
        <div style={{ position: "absolute", left: padL, top: footTop + 2 * cq, display: "flex", flexDirection: "column" }}>
          {rows.map(([icon, text], i) => (
            <div key={icon} style={{ display: "flex", alignItems: "center", height: rowH }}>
              <svg width={3 * cq} height={3 * cq} viewBox="0 0 24 24">
                <path d={CARD_ICON[icon]} fill="none" stroke={RED} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div style={{ display: "flex", marginLeft: 1.6 * cq, fontSize: (i === 0 ? 3.3 : 2.9) * cq, fontWeight: i === 0 ? 600 : 400, color: i === 0 ? INK : "#2f3530", maxWidth: 70 * cq, overflow: "hidden", whiteSpace: "nowrap" }}>
                {text}
              </div>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", right: padR, bottom: padB - 0.6 * cq, display: "flex", fontFamily: "PlexMono", fontSize: 2.5 * cq, color: RED }}>{CARD_SITE}</div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Newsreader", data: serif, weight: 500, style: "normal" },
        { name: "Plex", data: sans, weight: 400, style: "normal" },
        { name: "Plex", data: sansBold, weight: 600, style: "normal" },
        { name: "PlexMono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
  // a short keep: a corrected card shows in a new WhatsApp preview within the hour
  image.headers.set("Cache-Control", "public, max-age=600, s-maxage=3600");
  if (download) image.headers.set("Content-Disposition", `attachment; filename="${fileName}"`);
  return image;
}
