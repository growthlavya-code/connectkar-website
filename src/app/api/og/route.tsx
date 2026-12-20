import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get("title") || "ConnectKar — Strategy. Creativity. Growth.").slice(0, 110);
  const subtitle = (
    searchParams.get("subtitle") ||
    "Connecting brands with the right people, through the right strategy."
  ).slice(0, 140);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#090B0E",
          padding: "72px 80px",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
          borderBottom: "12px solid #ADFF1C",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                backgroundColor: "#ADFF1C",
                borderRadius: "8px",
              }}
            />
            <span style={{ fontSize: "30px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              ConnectKar
            </span>
          </div>
          <span style={{ fontSize: "18px", color: "#ADFF1C", letterSpacing: "0.08em" }}>
            INDIA &amp; INTERNATIONAL
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
              color: "#FFFFFF",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: "26px", lineHeight: 1.4, color: "rgba(255,255,255,0.75)" }}>
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "18px",
            color: "rgba(255,255,255,0.65)",
            borderTop: "1px solid rgba(255,255,255,0.18)",
            paddingTop: "24px",
          }}
        >
          <span>Marketing • Branding • Technical SEO • AEO &amp; GEO • AI Automation</span>
          <span>connectkar.com</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
