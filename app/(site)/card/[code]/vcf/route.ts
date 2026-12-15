import { cardByCode } from "@/lib/erp/cards";
import { LIVE_URL, SOCIETY } from "@/lib/site";
import { socialOf } from "@/lib/socials";
import { wadiName } from "@/lib/wadis";

/** "Save contact": the card as a contact file every phone opens. */
export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const card = await cardByCode(code).catch(() => null);
  if (!card) return new Response("Not found", { status: 404 });
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${esc(card.name)}`,
    `N:${esc(card.name)};;;;`,
    // a company only when one was given; the society goes in the note
    card.business ? `ORG:${esc(card.business)}` : null,
    card.title ? `TITLE:${esc(card.title)}` : null,
    `TEL;TYPE=CELL:+${card.phone}`,
    card.whatsapp ? `TEL;TYPE=CELL,MSG:+${card.whatsapp}` : null,
    card.email ? `EMAIL:${esc(card.email)}` : null,
    // the place in Pewe, with its PIN code: wadi, Pewe; Guhagar, Ratnagiri; Maharashtra 415719
    `ADR;TYPE=HOME:;;${esc([wadiName(card.wadi, "en"), "Pewe"].filter(Boolean).join(", "))};${esc("Guhagar, Ratnagiri")};Maharashtra;415719;India`,
    `URL:${LIVE_URL}/card/${code}`,
    // their social media, as links a phone's contacts can open
    ...card.socials.map((x) => `URL:${socialOf(x.kind)!.link(x.handle)}`),
    `NOTE:${esc(`${SOCIETY.name}, Pewe`)}`,
    "END:VCARD",
  ].filter(Boolean);
  const file = `${card.name.replace(/[^\w]+/g, "-")}.vcf`;
  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${file}"`,
      "Cache-Control": "no-store",
    },
  });
}
