import React, { Suspense } from "react";
import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { B2CProvider } from "@/lib/store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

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
  metadataBase: new URL("https://campustix.id"),
  title: {
    default: "CampusTix — Cari & Beli Tiket Event Kampus Surakarta",
    template: "%s | CampusTix",
  },
  description:
    "Temukan seminar, lomba, tryout, fun run, dan konser kampus di Surakarta. Beli tiket cepat pakai QRIS dan simpan e-tiket QR di satu tempat.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "CampusTix",
    title: "CampusTix — Cari & Beli Tiket Event Kampus Surakarta",
    description:
      "Platform tiket acara kampus & pelajar se-Solo Raya. Bayar instan pakai QRIS, terima E-Tiket QR & E-Sertifikat otomatis.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8F8F6] text-[#111111] pb-20 sm:pb-0 overflow-x-clip">
        <B2CProvider>
          <Suspense fallback={<div className="h-16 border-b-2 border-[#111111] bg-white" />}>
            <Navbar />
          </Suspense>
          <div className="flex-1 min-w-0">{children}</div>
          <Footer />
        </B2CProvider>
      </body>
    </html>
  );
}
