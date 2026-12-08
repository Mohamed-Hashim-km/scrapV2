import type { Metadata, Viewport } from "next";
import "@fontsource-variable/instrument-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stillframe — A gallery for digital space, images, and sound",
  description: "Walk through an interactive 3D exhibition of web work, architectural photography, and ambient sound.",
  icons: { icon: "/stillframe-mark.svg" },
};

export const viewport: Viewport = { themeColor: "#f3f1e9" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
