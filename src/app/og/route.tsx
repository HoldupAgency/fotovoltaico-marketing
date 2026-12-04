import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

/**
 * Card Open Graph di Fotovoltaico Marketing (1200×630), generata al volo.
 *
 * Accepts optional query params so every page can request a bespoke preview:
 *   /og                                     → branded default
 *   /og?title=Meta%20Ads&eyebrow=Servizi    → page-specific card
 *   /og?title=...&subtitle=...              → long-form card
 *
 * Runs on the Node.js runtime (required by Cache Components). The font (OTF: satori in Node does not read WOFF2)
 * sits next to this route and is read from disk once per server instance.
 */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

let fontFile: Promise<Buffer> | undefined;

function loadFont(): Promise<Buffer> {
  fontFile ??= readFile(join(process.cwd(), "src/app/og/og-font.otf"));
  return fontFile;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get("title") || "Fotovoltaico Marketing").slice(0, 120);
  const subtitle = (
    searchParams.get("subtitle") ||
    "Marketing per aziende del fotovoltaico: campagne, video verticali e appuntamenti in calendario."
  ).slice(0, 200);
  const eyebrow = (searchParams.get("eyebrow") || "Marketing per il fotovoltaico").slice(0, 60);

  const fontData = await loadFont();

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
          backgroundColor: "#0A0908",
          backgroundImage: "radial-gradient(circle at 88% 100%, rgba(255, 77, 20, 0.38) 0%, transparent 52%)",
          color: "#F4EFEA",
          fontFamily: "Satoshi",
        }}
      >
        {/* Logo: simbolo colore su scuro + logotipo su due righe, come fvm-logo-orizzontale */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <svg width="58" height="64" viewBox="10 11 44 49">
            <path fill="#FF4D14" d="M12 60A20 20 0 0 1 52 60Z" />
            <path fill="#FFFFFF" d="M10 33L32 11L54 33V44L32 22L10 44Z" />
          </svg>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "28px",
              fontWeight: 500,
              lineHeight: 1,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
              color: "#FFFFFF",
            }}
          >
            <span>Fotovoltaico</span>
            <span>Marketing</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "22px",
              letterSpacing: "3px",
              textTransform: "uppercase",
              color: "#FF4D14",
            }}
          >
            <span style={{ display: "flex", width: "12px", height: "12px", borderRadius: "9999px", backgroundColor: "#FF4D14" }} />
            {eyebrow}
          </div>
          <div
            style={{
              fontSize: title.length > 60 ? "60px" : title.length > 36 ? "72px" : "92px",
              fontWeight: 500,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: "28px", lineHeight: 1.35, color: "rgba(244,239,234,0.7)", maxWidth: "980px" }}>
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: "22px",
            color: "rgba(244,239,234,0.55)",
          }}
        >
          <span>fotovoltaicomarketing.it</span>
          <span>Ads · Video · Appointment setting</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Satoshi", data: fontData, style: "normal", weight: 500 }],
      // L'URL contiene già titolo e testo: se il contenuto cambia, cambia l'URL. Cache lunga in CDN.
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400" },
    },
  );
}
