import { ImageResponse } from "next/og";
import { siteConfig } from "@/shared/config/site";

export const alt = siteConfig.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Placeholder until the landing hero can be rendered to a still. */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: 80,
        color: "#f2f4fa",
        background: "radial-gradient(circle at 85% 20%, #22304d 0%, #070a12 55%)",
      }}
    >
      <div style={{ fontSize: 30, letterSpacing: 14, color: "#5cd6d0" }}>NEXUS</div>
      <div style={{ fontSize: 84, marginTop: 20 }}>Beyond the Known Universe.</div>
    </div>,
    size,
  );
}
