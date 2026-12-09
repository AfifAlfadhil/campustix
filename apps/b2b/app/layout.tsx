import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { B2BProvider } from "@/lib/store";
import { B2BShell } from "@/components/B2BShell";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "CampusTix Studio — Dashboard Penyelenggara Event Kampus",
  description:
    "Kelola penjualan tiket acara kampus, unduh laporan LPJ otomatis, cairkan dana organisasi, dan check-in peserta lewat Web QR Scanner.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F8F8F6] text-[#111111]">
        <B2BProvider>
          <B2BShell>{children}</B2BShell>
        </B2BProvider>
      </body>
    </html>
  );
}
