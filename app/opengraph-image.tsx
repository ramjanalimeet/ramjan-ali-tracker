import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { OG_ALT } from "@/lib/site";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Prerendered at build time, so the portrait is read from disk once and baked into the PNG.
// The share card shows the face, the name and the positioning together, so links shared on
// Google, LinkedIn, Facebook and X are recognisable at a glance.
export default async function OpengraphImage() {
  const portrait = await readFile(join(process.cwd(), "public/assets/ramjan-ali-akash-portrait.jpg"));
  const src = `data:image/jpeg;base64,${portrait.toString("base64")}`;

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#111210", color: "#F2F3F0" }}>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 0 60px 72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 700 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#C6F432", marginRight: 14 }} />
          Ramjan Ali Akash
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>Local SEO &amp; AI</div>
          <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            Visibility Specialist
          </div>
          <div style={{ fontSize: 30, color: "#C6F432", marginTop: 22 }}>
            Get found on Google, Maps and in AI search
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#8d9088" }}>
          ramjanaliakash.com · Dhaka, Bangladesh
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", padding: "0 64px 0 24px" }}>
        <div
          style={{
            display: "flex",
            width: 400,
            height: 500,
            borderRadius: 36,
            overflow: "hidden",
            background: "#ffffff",
            border: "2px solid #2a2c28",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" width={400} height={432} style={{ width: 400, height: 500, objectFit: "cover" }} />
        </div>
      </div>
    </div>,
    size,
  );
}
