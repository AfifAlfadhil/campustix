"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeCheck,
  BarChart3,
  CalendarDays,
  Landmark,
  LogOut,
  Megaphone,
  Shield,
} from "lucide-react";
import { useAdmin } from "@/lib/store";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, events, verifications, settlements, logoutAdmin } = useAdmin();

  if (pathname.startsWith("/auth")) {
    return <div className="min-h-screen bg-[#F8F8F6] overflow-x-clip">{children}</div>;
  }

  const pendingVerifications = verifications.filter((v) => v.status === "Menunggu").length;
  const pendingSettlements = settlements.filter(
    (s) => s.status === "Menunggu Rekonsiliasi" || s.status === "Terrekonsiliasi"
  ).length;

  const navItems = [
    { href: "/", label: "Ringkasan & Revenue", shortLabel: "Ringkasan", icon: BarChart3, badge: 0 },
    {
      href: "/events",
      label: "Kelola Event",
      shortLabel: "Event",
      icon: CalendarDays,
      badge: events.length,
    },
    {
      href: "/verifications",
      label: "Verifikasi Kampus",
      shortLabel: "Verifikasi",
      icon: BadgeCheck,
      badge: pendingVerifications,
    },
    {
      href: "/settlements",
      label: "Escrow & Settlement",
      shortLabel: "Escrow",
      icon: Landmark,
      badge: pendingSettlements,
    },
    {
      href: "/monetization",
      label: "Featured & Sponsor",
      shortLabel: "Sponsor",
      icon: Megaphone,
      badge: 0,
    },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  if (!session) {
    return (
      <main className="min-h-screen flex items-center justify-center px-5 py-12">
        <div className="nb-card bg-white p-8 max-w-md w-full text-center space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#111111] text-[#00E588]">
            <Shield className="h-6 w-6" strokeWidth={2.5} />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-xl font-extrabold uppercase">
              Akses Internal PT. CampusTix
            </h1>
            <p className="text-xs text-[#111111]/65">
              Silakan masuk menggunakan akun tim operasional internal untuk mengakses backoffice.
            </p>
          </div>
          <Link
            href="/auth"
            className="nb-btn inline-flex w-full items-center justify-center bg-[#00E588] py-3 font-display text-xs font-extrabold uppercase text-[#111111]"
          >
            Masuk Panel Admin
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8F8F6] overflow-x-clip">
      {/* Fixed Internal Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r-2 border-[#111111] bg-[#111111] text-white">
        <div className="flex flex-col h-full p-5 justify-between overflow-y-auto">
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2.5 px-1">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#00E588] bg-[#0044FF]">
                <Shield className="h-5 w-5 text-[#00E588]" strokeWidth={2.5} />
              </div>
              <div className="leading-tight min-w-0">
                <span className="font-display text-lg font-extrabold tracking-tight">
                  Campus<span className="text-[#00E588]">Tix</span>
                </span>
                <span className="block font-mono text-[10px] font-bold uppercase text-white/55 truncate">
                  Internal Backoffice
                </span>
              </div>
            </Link>

            <nav className="space-y-1.5" aria-label="Navigasi Admin Internal">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between gap-2 rounded-lg border-2 px-3.5 py-2.5 font-display text-sm font-bold transition-all ${
                      active
                        ? "border-[#00E588] bg-[#00E588] text-[#111111] shadow-[3px_3px_0px_#0044FF]"
                        : "border-transparent text-white/80 hover:border-white/25 hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span className="shrink-0 rounded-full border border-[#111111] bg-[#FFE600] px-1.5 font-mono text-[10px] font-extrabold text-[#111111]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="rounded-xl border border-white/20 bg-white/5 p-3.5 space-y-3">
            <div>
              <p className="font-display text-xs font-extrabold truncate">
                {session.name}
              </p>
              <p className="font-mono text-[10px] text-[#00E588] truncate">
                {session.role}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                router.push("/auth");
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/25 py-1.5 font-display text-[11px] font-bold uppercase text-white/80 hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-2 border-b-2 border-[#111111] bg-[#111111] px-4 text-white lg:hidden">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <Shield className="h-5 w-5 shrink-0 text-[#00E588]" strokeWidth={2.5} />
          <span className="font-display text-base font-extrabold truncate">
            CampusTix <span className="font-mono text-[10px] text-[#00E588]">ADMIN</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => {
            logoutAdmin();
            router.push("/auth");
          }}
          className="shrink-0 rounded-md border border-white/25 px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
        >
          Keluar
        </button>
      </header>

      {/* Main Area */}
      <div className="flex-1 min-w-0 lg:pl-64 pb-20 lg:pb-12">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-8 py-6 sm:py-8">{children}</div>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#111111] bg-[#111111] text-white lg:hidden">
        <div className="grid grid-cols-5 gap-1 px-1.5 py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center rounded-lg py-1.5 font-display text-[10px] font-bold uppercase ${
                  active ? "bg-[#00E588] text-[#111111]" : "text-white/75"
                }`}
              >
                <Icon className="h-4 w-4 mb-0.5" strokeWidth={2.5} />
                <span className="truncate max-w-full px-0.5">{item.shortLabel}</span>
                {item.badge > 0 && (
                  <span className="absolute right-1.5 top-1 rounded-full border border-[#111111] bg-[#FFE600] px-1 font-mono text-[9px] font-extrabold leading-tight text-[#111111]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
