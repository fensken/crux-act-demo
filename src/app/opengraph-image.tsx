import { ImageResponse } from "next/og"

import { CRUX_ACT_VERSION } from "@/lib/crux/version"

export const alt = "crux-act — ACT: Actionable Communication Transport"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const MARK = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M14.5 6 Q16 15.4 25.5 17 Q16 18.6 14.5 28 Q13 18.6 3.5 17 Q13 15.4 14.5 6 Z" fill="white"/><path d="M24.5 4.5 Q25.3 8 28.5 8.8 Q25.3 9.6 24.5 13 Q23.7 9.6 20.5 8.8 Q23.7 8 24.5 4.5 Z" fill="white"/></svg>',
)}`

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          color: "white",
          padding: 80,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              display: "flex",
              width: 96,
              height: 96,
              borderRadius: 22,
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #FB7185, #E11D48)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={MARK} width={60} height={60} alt="" />
          </div>
          <div style={{ display: "flex", fontSize: 48, fontWeight: 700 }}>crux-act</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.1 }}>
            Actionable Communication Transport
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#a1a1aa" }}>
            Self-describing, actionable messaging for humans, apps, and AI agents.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, fontSize: 24, color: "#a1a1aa" }}>
          act/1.0 · demo v{CRUX_ACT_VERSION}
        </div>
      </div>
    ),
    { ...size },
  )
}
