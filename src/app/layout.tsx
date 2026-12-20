import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

// Share the walkthrough's variable Inter font with the Stillframe gallery.
const inter = localFont({
  src: "../../public/reference-runtime/_next/static/media/83afe278b6a6bb3c-s.p.3a6ba036.woff2",
  weight: "100 900",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mohamed Hashim KM · Full Stack Developer in Kerala, India",
  description: "Explore my full-stack projects, technical skills, team leadership and music picks.",
  icons: { icon: "/icon.png" },
};

export const viewport: Viewport = { themeColor: "#f3f1e9" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
