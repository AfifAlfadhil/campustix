"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Sparkles, Ticket, User } from "lucide-react";
import { useB2C } from "@/lib/store";

export function Navbar() {
  const pathname = usePathname();
  const { user, tickets, points } = useB2C();

  const onExplore = pathname === "/" || pathname.startsWith("/events");
  const onEventDetail = pathname.startsWith("/events/");
  const onTickets = pathname.startsWith("/tickets");
  const onAuth = pathname.startsWith("/auth");

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-[#111111] bg-[#F8F8F6]/95 backdrop-blur-sm no-print">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 sm:gap-4 px-4 sm:px-8">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 min-w-0 shrink-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#0044FF] shadow-[2px_2px_0px_#111111]">
              <Ticket className="h-5 w-5 text-[#00E588]" strokeWidth={2.5} />
            </div>
            <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#111111] truncate">
              Campus<span className="text-[#0044FF]">Tix</span>
            </span>
          </Link>

          {/* Desktop Center Navigation */}
          <nav className="hidden sm:flex items-center gap-2 min-w-0" aria-label="Navigasi Pengunjung">
            <Link
              href="/"
              className={`inline-flex items-center gap-2 rounded-lg border-2 px-3.5 md:px-4 py-2 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap transition-all ${
                onExplore
                  ? "border-[#111111] bg-[#0044FF] text-white shadow-[2px_2px_0px_#111111]"
                  : "border-transparent text-[#111111] hover:border-[#111111] hover:bg-white"
              }`}
            >
              <Compass className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              Jelajah Event
            </Link>
            <Link
              href="/tickets"
              className={`inline-flex items-center gap-2 rounded-lg border-2 px-3.5 md:px-4 py-2 font-display text-xs font-bold uppercase tracking-wide whitespace-nowrap transition-all ${
                onTickets
                  ? "border-[#111111] bg-[#0044FF] text-white shadow-[2px_2px_0px_#111111]"
                  : "border-transparent text-[#111111] hover:border-[#111111] hover:bg-white"
              }`}
            >
              <Ticket className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              Tiket Saya
              {tickets.length > 0 && (
                <span className="rounded-full border border-[#111111] bg-[#00E588] px-1.5 font-mono text-[10px] font-bold text-[#111111]">
                  {tickets.length}
                </span>
              )}
            </Link>
          </nav>

          {/* Desktop Right: Single Clean Account / Auth CTA (No Floating PTS for Guests) */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            {user ? (
              <Link
                href="/auth"
                className="nb-btn inline-flex items-center gap-2 bg-[#00E588] px-3.5 py-1.5 text-xs font-extrabold text-[#111111]"
              >
                <User className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                <span className="font-display uppercase max-w-[96px] truncate">
                  {user.name.split(" ")[0]}
                </span>
                <span className="rounded-md border border-[#111111] bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0044FF] shrink-0">
                  {points} PTS
                </span>
              </Link>
            ) : (
              <Link
                href="/auth"
                className={`nb-btn inline-flex items-center gap-1.5 px-4 py-2 font-display text-xs font-extrabold uppercase whitespace-nowrap ${
                  onAuth ? "bg-[#111111] text-white" : "bg-[#0044FF] text-white"
                }`}
              >
                <User className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                Masuk
              </Link>
            )}
          </div>

          {/* Mobile Top Right: Points Badge ONLY when logged in (Avoids duplicating bottom bar Akun/Masuk) */}
          <div className="flex sm:hidden items-center shrink-0">
            {user && (
              <Link
                href="/tickets?tab=poin"
                className="nb-btn inline-flex items-center gap-1 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111] whitespace-nowrap"
              >
                <Sparkles className="h-3 w-3 text-[#0044FF] shrink-0" strokeWidth={2.5} />
                {points} PTS
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Bar: Hidden on Event Detail so Sticky "Beli Tiket" CTA gets 100% focus */}
      {!onEventDetail && (
        <nav
          className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#111111] bg-white sm:hidden no-print"
          aria-label="Navigasi Mobile"
        >
          <div className="grid grid-cols-3 gap-1.5 px-2.5 py-2">
            <Link
              href="/"
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-2 font-display text-[11px] font-bold uppercase min-w-0 ${
                onExplore
                  ? "border-2 border-[#111111] bg-[#0044FF] text-white shadow-[2px_2px_0px_#111111]"
                  : "text-[#111111]/75"
              }`}
            >
              <Compass className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span className="truncate">Jelajah</span>
            </Link>
            <Link
              href="/tickets"
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-2 font-display text-[11px] font-bold uppercase min-w-0 ${
                onTickets
                  ? "border-2 border-[#111111] bg-[#0044FF] text-white shadow-[2px_2px_0px_#111111]"
                  : "text-[#111111]/75"
              }`}
            >
              <Ticket className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span className="truncate">Tiket ({tickets.length})</span>
            </Link>
            <Link
              href="/auth"
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-2 font-display text-[11px] font-bold uppercase min-w-0 ${
                onAuth
                  ? "border-2 border-[#111111] bg-[#0044FF] text-white shadow-[2px_2px_0px_#111111]"
                  : "text-[#111111]/75"
              }`}
            >
              <User className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span className="truncate">{user ? "Akun" : "Masuk"}</span>
            </Link>
          </div>
        </nav>
      )}
    </>
  );
}
