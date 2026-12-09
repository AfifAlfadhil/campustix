"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useB2C } from "@/lib/store";

const B2B_URL = process.env.NEXT_PUBLIC_B2B_URL || "http://localhost:3001/auth";

export function Footer() {
  const { activeSponsor } = useB2C();

  return (
    <footer className="mt-16 sm:mt-20 border-t-2 border-[#111111] bg-white no-print">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 py-8 sm:py-9 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 sm:gap-8 items-start">
          {/* Brand + Subtle B2B Organizer CTA */}
          <div className="md:col-span-5 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="font-display text-xl font-extrabold text-[#111111]">
                Campus<span className="text-[#0044FF]">Tix</span>
              </span>
              <span className="text-xs text-[#111111]/55">
                One Platform, Keep It Lowkey.
              </span>
            </div>
            <p className="text-xs text-[#111111]/65 leading-relaxed max-w-sm">
              Platform pencarian dan pembelian tiket acara kampus & pelajar se-Solo Raya.
            </p>
            <div className="pt-1">
              <a
                href={B2B_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex max-w-full items-center justify-center gap-1.5 rounded-lg border-2 border-[#111111] bg-[#00E588] px-3.5 py-2 font-display text-[11px] sm:text-xs font-extrabold uppercase text-center leading-snug whitespace-normal text-[#111111] shadow-[2px_2px_0px_#111111] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#111111] transition-all"
              >
                <span>Pasang Event / Jadi Penyelenggara (B2B)</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
              </a>
            </div>
          </div>

          {/* Simple Navigation & WhatsApp Channel Link */}
          <div className="md:col-span-3 space-y-2.5 min-w-0">
            <p className="font-mono text-[11px] font-bold uppercase text-[#111111]/45">
              Menu & Komunitas
            </p>
            <ul className="space-y-1.5 text-xs font-semibold text-[#111111]/80">
              <li>
                <Link href="/" className="hover:text-[#0044FF]">
                  Jelajah Event
                </Link>
              </li>
              <li>
                <Link href="/tickets" className="hover:text-[#0044FF]">
                  Tiket Saya & Sertifikat
                </Link>
              </li>
              <li>
                <Link href="/auth" className="hover:text-[#0044FF]">
                  Akun Pembeli
                </Link>
              </li>
              <li>
                <a
                  href="https://whatsapp.com/channel/campustix-solo"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#0044FF] hover:underline break-words"
                >
                  <span>Saluran WhatsApp Info Event</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                </a>
              </li>
            </ul>
          </div>

          {/* Minimal 1-Slot Official Partner */}
          <div className="md:col-span-4 space-y-2 min-w-0">
            <span className="inline-block rounded-md border border-[#111111] bg-[#FFE600] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase text-[#111111]">
              Official Partner
            </span>
            {activeSponsor ? (
              <div className="min-w-0">
                <p className="font-display text-sm font-extrabold text-[#111111] break-words">
                  {activeSponsor.brandName}
                </p>
                <p className="text-xs text-[#111111]/60 mt-0.5 leading-relaxed break-words">
                  {activeSponsor.tagline}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#111111]/55">
                Terbuka untuk kolaborasi Official Partner kampus Solo Raya.
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-[#111111]/12 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#111111]/55 text-center sm:text-left">
          <span>© 2026 PT. CampusTix • Surakarta, Indonesia</span>
          <span className="font-mono break-all">support@campustix.id</span>
        </div>
      </div>
    </footer>
  );
}
