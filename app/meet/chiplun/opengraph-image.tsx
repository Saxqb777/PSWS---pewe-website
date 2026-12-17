import { ImageResponse } from "next/og";
import { poll } from "@/lib/meet-poll";

export const alt = "Chiplun meeting: which date?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture WhatsApp shows when the link is posted: the pass, with the three dates to pick from. */
export default async function Image() {
  const p = poll("pses-chiplun");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#15352b", padding: 48, fontFamily: "sans-serif" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#fff7e3", borderRadius: 36, padding: "40px 52px", color: "#1b2621" }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, fontWeight: 700, color: "#4c5a53" }}>{(p?.society ?? "").toUpperCase()}</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800, color: "#15352b", marginTop: 8, lineHeight: 1 }}>
            {p ? `${p.short} ${p.title.en}` : "Meeting"}
          </div>
          <div style={{ display: "flex", fontSize: 38, fontWeight: 700, marginTop: 14 }}>Kaunsi date aapke liye theek hai?</div>
          <div style={{ display: "flex", marginTop: 26 }}>
            {(p?.days ?? []).map((d) => (
              <div
                key={d.date}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", background: "#15352b", color: "#f3efe2", borderRadius: 26, padding: "12px 34px", marginRight: 22 }}
              >
                <div style={{ display: "flex", fontSize: 84, fontWeight: 800, color: "#f2b441", lineHeight: 1 }}>{d.dd}</div>
                <div style={{ display: "flex", fontSize: 24, fontWeight: 700, letterSpacing: 4 }}>DEC</div>
                <div style={{ display: "flex", fontSize: 26, color: "rgba(243,239,226,0.75)" }}>{d.day.hn}</div>
              </div>
            ))}
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", marginLeft: 8 }}>
              <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>{p?.town ?? ""}</div>
              <div style={{ display: "flex", fontSize: 24, color: "#4c5a53", marginTop: 4 }}>Jagah aur waqt baad mein</div>
            </div>
          </div>
          <div style={{ display: "flex", marginTop: "auto", fontSize: 34, fontWeight: 800, color: "#1f8a5b" }}>Apni dates chuniye →</div>
        </div>
      </div>
    ),
    size,
  );
}
