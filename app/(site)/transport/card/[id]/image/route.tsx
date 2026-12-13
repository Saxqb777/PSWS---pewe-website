import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { vanCard } from "@/lib/erp/van-card";
import { showIndianPlain } from "@/lib/board";

export const dynamic = "force-dynamic";

/** Drawn at twice the card's size (1050 × 600), so it stays sharp when printed or zoomed. */
const S = 2;
const W = 1050 * S;
const H = 600 * S;
const u = (n: number) => n * S;

const INK = "#0E3B33";
const ROAD = "#C4471D";
const PAPER = "#FCFBF7";
const MUTED = "#5B6B66";

const dir = join(process.cwd(), "assets/van-card");
const files = () =>
  Promise.all([
    readFile(join(dir, "archivo-600.ttf")),
    readFile(join(dir, "archivo-600-wide.ttf")),
    readFile(join(dir, "archivo-700-wide.ttf")),
    readFile(join(dir, "archivo-800-narrow.ttf")),
    readFile(join(dir, "archivo-900-narrow.ttf")),
    // the Marathi line as a picture: the drawing library cannot join Devanagari letters itself
    readFile(join(dir, "mr-line.png"), "base64"),
  ]);

/**
 * A driver's visiting card as a picture, for the Transport page, for saving,
 * and for WhatsApp to show when the card's link is sent. Name and number are
 * read from the listing each time.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  const card = Number.isInteger(n) && n > 0 ? await vanCard(n) : null;
  if (!card) return new Response("Not found", { status: 404 });
  const { post, words } = card;
  const [f600, f600w, f700w, f800n, f900n, mr] = await files();
  const [first, ...rest] = post.title.trim().split(/\s+/);
  const number = showIndianPlain(post.contact);
  const download = new URL(req.url).searchParams.has("download");
  const fileName = `${post.title.trim().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "card"}-card.png`;

  const image = new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", position: "relative", background: PAPER, color: INK, fontFamily: "Archivo" }}>
        {/* the name, and what he does */}
        <div style={{ position: "absolute", left: u(64), top: u(56), display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "ArchivoWide", fontWeight: 700, fontSize: u(21), letterSpacing: u(21 * 0.22), color: ROAD }}>VEHICLE ON HIRE</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: u(16), fontFamily: "ArchivoNarrow", fontWeight: 900, fontSize: u(84), lineHeight: 0.9 }}>
            <span>{first.toUpperCase()}</span>
            {rest.length > 0 && <span>{rest.join(" ").toUpperCase()}</span>}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/png;base64,${mr}`} width={u(219)} height={u(36)} style={{ marginTop: u(12) }} alt="" />
        </div>

        <div style={{ position: "absolute", right: u(64), top: u(56), display: "flex", flexDirection: "column", alignItems: "flex-end", fontFamily: "ArchivoWide", fontWeight: 700, fontSize: u(20), lineHeight: 1.25, letterSpacing: u(20 * 0.12), color: MUTED }}>
          <span>LOCAL TRANSPORT</span>
          {words.area && <span>{words.area.toUpperCase()}</span>}
        </div>

        {/* the number */}
        <div style={{ position: "absolute", left: u(64), top: u(330), display: "flex", alignItems: "center" }}>
          <div style={{ width: u(58), height: u(58), borderRadius: u(29), background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={u(30)} height={u(30)} viewBox="0 0 24 24">
              <path fill="#fff" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginLeft: u(18) }}>
            <div style={{ display: "flex", fontFamily: "ArchivoWide", fontWeight: 600, fontSize: u(19), letterSpacing: u(19 * 0.14), color: MUTED, marginBottom: u(6) }}>CALL TO BOOK</div>
            <div style={{ display: "flex", fontFamily: "ArchivoNumber", fontWeight: 800, fontSize: u(56), lineHeight: 1 }}>{number}</div>
          </div>
        </div>

        {/* the van */}
        <svg width={u(400)} height={u(226)} viewBox="0 0 230 130" style={{ position: "absolute", right: u(46), bottom: u(96) }}>
          <path fill={INK} d="M14 100 L14 38 Q14 28 24 27 L160 25 Q168 25 173 31 L198 62 L210 70 Q214 73 214 80 L214 100 Z" />
          <path fill="#CFE3DD" d="M24 36 H62 V62 H24 Z M70 36 H112 V62 H70 Z M120 36 H162 L183 62 H120 Z" />
          <path stroke="#2B5A50" strokeWidth="2.5" fill="none" d="M66 30 V98 M116 30 V98 M14 72 H214 M120 70 H132 M198 74 H212" />
          <rect fill="#F6C443" x="203" y="76" width="9" height="7" rx="2" />
          <rect fill="#E0603A" x="14" y="74" width="5" height="10" rx="1" />
          <circle fill="#1A1A1A" cx="52" cy="100" r="16" />
          <circle fill="#BFC7C4" cx="52" cy="100" r="6" />
          <circle fill="#1A1A1A" cx="178" cy="100" r="16" />
          <circle fill="#BFC7C4" cx="178" cy="100" r="6" />
        </svg>

        {/* the road, with the places he goes */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(118), background: ROAD, display: "flex" }}>
          <svg width={W} height={u(4)} style={{ position: "absolute", left: 0, top: u(56) }}>
            <line x1="0" y1={u(2)} x2={W} y2={u(2)} stroke="rgba(255,255,255,0.55)" strokeWidth={u(4)} strokeDasharray={`${u(12)} ${u(8)}`} />
          </svg>
          <div style={{ position: "absolute", left: u(64), right: u(64), top: u(47), display: "flex", justifyContent: "space-between" }}>
            {words.places.map((p) => (
              <div key={p} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: u(22), height: u(22), borderRadius: u(11), background: ROAD, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ width: u(14), height: u(14), borderRadius: u(7), background: "#fff" }} />
                </div>
                <div style={{ display: "flex", marginTop: u(10), fontWeight: 600, fontSize: u(21), color: "#fff" }}>{p}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Archivo", data: f600, weight: 600, style: "normal" },
        { name: "ArchivoWide", data: f600w, weight: 600, style: "normal" },
        { name: "ArchivoWide", data: f700w, weight: 700, style: "normal" },
        { name: "ArchivoNumber", data: f800n, weight: 800, style: "normal" },
        { name: "ArchivoNarrow", data: f900n, weight: 900, style: "normal" },
      ],
      headers: {
        // the number can change in the office: kept a short while only
        "cache-control": "public, max-age=600",
        ...(download ? { "content-disposition": `attachment; filename="${fileName}"` } : {}),
      },
    },
  );
  return image;
}
