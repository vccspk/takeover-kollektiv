import { clubInfo } from "@/lib/data/club-info";
import { ogBackground } from "@/lib/og-background";
import { ImageResponse } from "next/og";

export const alt = `${clubInfo.name} ${clubInfo.descriptor}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#000000",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- next/image cannot run inside ImageResponse */}
        <img
          alt=""
          src={ogBackground}
          width={1200}
          height={630}
          style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }}
        />

        {/* Scrim: keeps the type readable over the crowd */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            background:
              "linear-gradient(160deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.92) 100%)",
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            width: 1200,
            height: 630,
            padding: 72,
          }}
        >
          <div
            style={{
              fontSize: 26,
              letterSpacing: "0.35em",
              color: "#b9b9b9",
              marginBottom: 18,
            }}
          >
            ASCHAFFENBURG
          </div>

          <div
            style={{
              fontSize: 104,
              fontWeight: 700,
              color: "#ffffff",
              letterSpacing: "-0.03em",
              lineHeight: 1,
            }}
          >
            TAKEOVER
          </div>
          <div
            style={{
              fontSize: 104,
              fontWeight: 700,
              color: "#ffffff",
              letterSpacing: "-0.03em",
              lineHeight: 1,
              marginBottom: 26,
            }}
          >
            KOLLEKTIV
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: 1056,
            }}
          >
            <div style={{ fontSize: 30, color: "#e2e2e2" }}>
              Techno · Live-Acts · Open Airs
            </div>
            <div style={{ fontSize: 26, color: "#8f8f8f" }}>
              {clubInfo.website.replace("https://", "")}
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
