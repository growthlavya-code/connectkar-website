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
          backgroundColor: "#FAF9F6",
          padding: "72px 80px",
          color: "#111214",
          fontFamily: "sans-serif",
          borderBottom: "12px solid #D94326",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                backgroundColor: "#D94326",
                borderRadius: "4px",
              }}
            />
            <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              CONNECTKAR
            </span>
          </div>
          <span style={{ fontSize: "18px", color: "#52565E", letterSpacing: "0.08em" }}>
            INDIA &amp; INTERNATIONAL
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "56px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: "#111214",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: "26px", lineHeight: 1.4, color: "#52565E" }}>{subtitle}</div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "18px",
            color: "#52565E",
            borderTop: "1px solid #E5E3DC",
            paddingTop: "24px",
          }}
        >
          <span>Marketing • Branding • Technical SEO • AI Search &amp; Automation</span>
          <span>connectkar.com</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
