import { ImageResponse } from "next/og";
import { meeting } from "@/lib/meet";

export const alt = "Meeting pass";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture WhatsApp shows when the link is posted: the pass, with the date, time and place. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const x = meeting(slug);
  const d = x ? new Date(new Date(x.start).getTime() + 330 * 60000) : new Date();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#15352b", padding: 48, fontFamily: "sans-serif" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#fff7e3", borderRadius: 36, padding: "44px 52px", color: "#1b2621" }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, fontWeight: 700, color: "#4c5a53" }}>{(x?.society ?? "").toUpperCase()}</div>
          <div style={{ display: "flex", fontSize: 78, fontWeight: 800, color: "#15352b", marginTop: 10, lineHeight: 1 }}>
            {x ? `${x.short} ${x.title.en}` : "Meeting"}
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 40 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", background: "#15352b", color: "#f3efe2", borderRadius: 26, padding: "16px 34px" }}>
              <div style={{ display: "flex", fontSize: 96, fontWeight: 800, color: "#f2b441", lineHeight: 1 }}>{String(d.getUTCDate())}</div>
              <div style={{ display: "flex", fontSize: 28, fontWeight: 700, letterSpacing: 4 }}>DEC 2026</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 40 }}>
              <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: 2, color: "#4c5a53" }}>{(x?.day.en ?? "").toUpperCase()}</div>
              <div style={{ display: "flex", fontSize: 50, fontWeight: 800, marginTop: 2 }}>{x ? `India time: ${x.india.en}` : ""}</div>
              <div style={{ display: "flex", fontSize: 32, color: "#4c5a53", marginTop: 4 }}>{x ? x.gulf.en : ""}</div>
              <div style={{ display: "flex", fontSize: 36, fontWeight: 700, marginTop: 14 }}>{x?.venue ?? ""}</div>
            </div>
          </div>
          <div style={{ display: "flex", marginTop: "auto", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 800, color: "#1f8a5b" }}>Aap aa rahe hain? Tap karke bataiye →</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
