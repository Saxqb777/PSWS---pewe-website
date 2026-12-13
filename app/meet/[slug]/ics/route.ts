import { meeting } from "@/lib/meet";

/** The meeting as a calendar file, for an iPhone or any calendar that is not Google's. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const x = meeting(slug);
  if (!x) return new Response("Not found", { status: 404 });
  const stamp = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d+/, "");
  // calendar text: commas, semicolons and backslashes escaped, lines as \n
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const about = `${x.society}\n\n${x.agenda.map((a, i) => `${i + 1}. ${a.title.en}`).join("\n")}`;
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pewe//Meeting//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${slug}@pewe-psws.com`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(x.start)}`,
    `DTEND:${stamp(x.end)}`,
    `SUMMARY:${esc(`${x.short} ${x.title.en}`)}`,
    `LOCATION:${esc(x.venue)}`,
    `DESCRIPTION:${esc(about)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(`${x.short} ${x.title.en}`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}.ics"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
