import type { Metadata, Viewport } from "next";
import "@fontsource-variable/instrument-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mohamed Hashim KM · Full Stack Developer in Kerala, India",
  description: "Explore my full-stack projects, technical skills, team leadership and music picks.",
  icons: { icon: "/icon.png" },
};

export const viewport: Viewport = { themeColor: "#f3f1e9" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
