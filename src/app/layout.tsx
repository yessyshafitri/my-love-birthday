import type { Metadata, Viewport } from "next";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/raleway";
import "./globals.css";
import { MusicProvider } from "@/components/music";
import { Particles } from "@/components/particles";

export const metadata: Metadata = {
  title: "Selamat Ulang Tahun 💖",
  description: "Sebuah kejutan kecil",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#DC143C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body>
        <Particles />
        <MusicProvider>{children}</MusicProvider>
      </body>
    </html>
  );
}
