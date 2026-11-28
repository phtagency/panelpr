import { ImageResponse } from "next/og";

export const alt = "Panel PR — Google Knowledge Panels & Digital PR";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "72px",
          background:
            "linear-gradient(135deg, #12101f 0%, #1c1233 45%, #3b1d6e 100%)",
          color: "#f3f5f8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "#a78bfa",
              color: "#17112c",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            P
          </div>
          <div style={{ fontSize: 30, fontWeight: 700 }}>Panel PR</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#c4b5fd",
            }}
          >
            Google Knowledge Panels
          </div>
          <div
            style={{
              fontSize: 66,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1.5,
              maxWidth: 900,
            }}
          >
            Make your name worth recognising in search.
          </div>
        </div>

        <div style={{ display: "flex", gap: 32, fontSize: 22, color: "#b8b2cc" }}>
          <span>500+ panels delivered</span>
          <span>·</span>
          <span>Digital PR placements</span>
          <span>·</span>
          <span>Since 2024</span>
        </div>
      </div>
    ),
    size,
  );
}
