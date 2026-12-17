import { ImageResponse } from "next/og";
import { restaurant } from "@/lib/content";

export const alt = `${restaurant.name}: ${restaurant.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(ellipse at center, #3a2c17 0%, #0f0d0b 65%)",
          color: "#f3ece0",
          fontFamily: "serif",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 12, color: "#c9a25c", textTransform: "uppercase" }}>
          {restaurant.tagline}
        </div>
        <div style={{ fontSize: 180, marginTop: 24 }}>{restaurant.name}</div>
        <div style={{ fontSize: 30, marginTop: 24, color: "rgba(243,236,224,0.7)" }}>Book a table online</div>
      </div>
    ),
    size,
  );
}
