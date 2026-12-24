import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div style={{
      display: "flex", width: "100%", height: "100%",
      background: "linear-gradient(180deg, #c2d7e8 0%, #9bb8d1 100%)",
      color: "#101b2a", padding: 72, alignItems: "center", justifyContent: "space-between",
    }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 30, color: "#283d59" }}>KERALA, INDIA</span>
        <span style={{ fontSize: 78, letterSpacing: -4, marginTop: 32 }}>Mohamed Hashim KM</span>
        <span style={{ fontSize: 48, marginTop: 12 }}>Full Stack Developer</span>
        <span style={{ fontSize: 28, marginTop: 80 }}>React · Next.js · Node.js · Team leadership</span>
      </div>
      <div style={{
        display: "flex", alignItems: "flex-end", justifyContent: "center", width: 260, height: 400,
        borderRadius: "130px 130px 0 0", background: "#fff9ec",
      }}>
        <div style={{ width: 180, height: 320, borderRadius: "90px 90px 0 0", background: "#283d59",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, color: "#ffda6b" }}>
          {"</>"}
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
