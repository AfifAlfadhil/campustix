"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  BadgeCheck,
  BarChart3,
  Clock,
  Crown,
  FileSpreadsheet,
  LayoutGrid,
  LogIn,
  Menu,
  MessageSquareHeart,
  Pencil,
  Plus,
  QrCode,
  Ticket,
  UserCheck,
  Wallet,
  X,
} from "lucide-react";
import { useB2B } from "@/lib/store";

export function B2BShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { account, events, activeEvent, selectEvent, feedbacks } = useB2B();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (pathname.startsWith("/auth")) {
    return <div className="min-h-screen bg-[#F8F8F6] overflow-x-clip">{children}</div>;
  }

  const isScanner = pathname.startsWith("/scanner");
  const isCreateEvent = pathname.startsWith("/events/create");
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const isActiveEventPremium = Boolean(
    activeEvent?.isPremium || activeEvent?.addons?.premiumPackage
  );
  const pendingFeedbackCount = feedbacks.filter((f) => !f.followedUp).length;
  const onDrawerRoute =
    isActive("/premium") || isActive("/feedback") || isActive("/events/create") || isActive("/events/edit");

  const handleSwitchEvent = () => {
    selectEvent(null);
    setDrawerOpen(false);
    router.push("/");
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8F8F6] overflow-x-clip">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r-2 border-[#111111] bg-white no-print">
        <div className="flex flex-col h-full p-5 justify-between overflow-y-auto">
          <div className="space-y-5">
            {/* Brand */}
            <Link
              href="/"
              onClick={() => selectEvent(null)}
              className="flex items-center gap-2.5 px-1"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#0044FF] shadow-[2px_2px_0px_#111111]">
                <Ticket className="h-5 w-5 text-[#00E588]" strokeWidth={2.5} />
              </div>
              <div className="leading-tight min-w-0">
                <span className="font-display text-lg font-extrabold tracking-tight text-[#111111]">
                  Campus<span className="text-[#0044FF]">Tix</span>
                </span>
                <span className="block font-mono text-[10px] font-bold uppercase text-[#111111]/55 truncate">
                  Studio
                </span>
              </div>
            </Link>

            {activeEvent ? (
              <>
                {/* Compact Active Event Card */}
                <div className="rounded-xl border-2 border-[#111111] bg-[#111111] p-3.5 text-white space-y-2.5 shadow-[3px_3px_0px_#0044FF]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-xs font-extrabold leading-snug line-clamp-2 break-words min-w-0">
                      {activeEvent.title}
                    </p>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-extrabold uppercase ${
                        isActiveEventPremium
                          ? "bg-[#00E588] text-[#111111]"
                          : "bg-[#FFE600] text-[#111111]"
                      }`}
                    >
                      {isActiveEventPremium ? "Pro" : "Basic"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSwitchEvent}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 px-2.5 py-1.5 font-display text-[11px] font-bold uppercase text-white cursor-pointer transition-colors"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                    Ganti Event
                  </button>
                </div>

                {/* Clean Flat Per-Event Navigation */}
                <nav className="space-y-1" aria-label="Navigasi Event Aktif">
                  <Link
                    href="/"
                    className={`flex items-center gap-3 rounded-lg border-2 px-3.5 py-2 font-display text-sm font-bold transition-all ${
                      isActive("/")
                        ? "border-[#111111] bg-[#0044FF] text-white shadow-[3px_3px_0px_#111111]"
                        : "border-transparent text-[#111111]/80 hover:border-[#111111] hover:bg-[#F8F8F6]"
                    }`}
                  >
                    <BarChart3 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    <span className="truncate">Overview</span>
                  </Link>
                  <Link
                    href="/events/edit"
                    className={`flex items-center gap-3 rounded-lg border-2 px-3.5 py-2 font-display text-sm font-bold transition-all ${
                      isActive("/events/edit")
                        ? "border-[#111111] bg-[#0044FF] text-white shadow-[3px_3px_0px_#111111]"
                        : "border-transparent text-[#111111]/80 hover:border-[#111111] hover:bg-[#F8F8F6]"
                    }`}
                  >
                    <Pencil className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    <span className="truncate">Edit Event</span>
                  </Link>
                  <Link
                    href="/attendees"
                    className={`flex items-center gap-3 rounded-lg border-2 px-3.5 py-2 font-display text-sm font-bold transition-all ${
                      isActive("/attendees")
                        ? "border-[#111111] bg-[#0044FF] text-white shadow-[3px_3px_0px_#111111]"
                        : "border-transparent text-[#111111]/80 hover:border-[#111111] hover:bg-[#F8F8F6]"
                    }`}
                  >
                    <FileSpreadsheet className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    <span className="truncate">Peserta & LPJ</span>
                  </Link>
                  <Link
                    href="/scanner"
                    className={`flex items-center gap-3 rounded-lg border-2 px-3.5 py-2 font-display text-sm font-bold transition-all ${
                      isScanner
                        ? "border-[#111111] bg-[#111111] text-[#00E588] shadow-[3px_3px_0px_#00E588]"
                        : "border-transparent text-[#111111]/80 hover:border-[#111111] hover:bg-[#F8F8F6]"
                    }`}
                  >
                    <QrCode className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    <span className="truncate">QR Scanner</span>
                  </Link>
                  <Link
                    href="/premium"
                    className={`flex items-center justify-between gap-2 rounded-lg border-2 px-3.5 py-2 font-display text-sm font-bold transition-all ${
                      isActive("/premium")
                        ? "border-[#111111] bg-[#111111] text-[#00E588] shadow-[3px_3px_0px_#00E588]"
                        : "border-transparent text-[#111111]/80 hover:border-[#111111] hover:bg-[#F8F8F6]"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Crown className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                      <span className="truncate">Tools Premium</span>
                    </span>
                    <span
                      className={`shrink-0 rounded border border-[#111111] px-1.5 py-0.5 font-mono text-[9px] font-extrabold uppercase ${
                        isActiveEventPremium
                          ? "bg-[#00E588] text-[#111111]"
                          : "bg-[#FFE600] text-[#111111]"
                      }`}
                    >
                      {isActiveEventPremium ? "ON" : "PRO"}
                    </span>
                  </Link>
                  <Link
                    href="/settlement"
                    className={`flex items-center gap-3 rounded-lg border-2 px-3.5 py-2 font-display text-sm font-bold transition-all ${
                      isActive("/settlement")
                        ? "border-[#111111] bg-[#0044FF] text-white shadow-[3px_3px_0px_#111111]"
                        : "border-transparent text-[#111111]/80 hover:border-[#111111] hover:bg-[#F8F8F6]"
                    }`}
                  >
                    <Wallet className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    <span className="truncate">Pencairan Dana</span>
                  </Link>
                  <Link
                    href="/feedback"
                    className={`flex items-center justify-between gap-2 rounded-lg border-2 px-3.5 py-2 font-display text-sm font-bold transition-all ${
                      isActive("/feedback")
                        ? "border-[#111111] bg-[#0044FF] text-white shadow-[3px_3px_0px_#111111]"
                        : "border-transparent text-[#111111]/80 hover:border-[#111111] hover:bg-[#F8F8F6]"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <MessageSquareHeart className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                      <span className="truncate">Feedback</span>
                    </span>
                    {pendingFeedbackCount > 0 && (
                      <span className="shrink-0 rounded-full border border-[#111111] bg-[#FFE600] px-1.5 font-mono text-[10px] font-extrabold text-[#111111]">
                        {pendingFeedbackCount}
                      </span>
                    )}
                  </Link>
                </nav>
              </>
            ) : (
              /* Event Picker Mode Sidebar */
              <div className="space-y-3">
                <Link
                  href="/events/create"
                  className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#00E588] py-2.5 font-display text-xs font-extrabold uppercase tracking-wide text-[#111111]"
                >
                  <Plus className="h-4 w-4 shrink-0" strokeWidth={3} />
                  Buat Event
                </Link>

                <nav className="space-y-1" aria-label="Menu Event Saya">
                  <Link
                    href="/"
                    className={`flex items-center justify-between gap-2 rounded-lg border-2 px-3.5 py-2 font-display text-sm font-bold transition-all ${
                      !isCreateEvent
                        ? "border-[#111111] bg-[#0044FF] text-white shadow-[3px_3px_0px_#111111]"
                        : "border-transparent text-[#111111]/80 hover:border-[#111111] hover:bg-[#F8F8F6]"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                      <span className="truncate">Event Saya</span>
                    </span>
                    <span className="shrink-0 rounded border border-[#111111] bg-[#00E588] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#111111]">
                      {events.length}
                    </span>
                  </Link>
                </nav>
              </div>
            )}
          </div>

          {/* Organizer Account Pill */}
          <div className="pt-4">
            {account ? (
              <Link
                href="/auth"
                className="block rounded-xl border-2 border-[#111111] bg-[#F8F8F6] px-3.5 py-2.5 hover:bg-white transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                  <span className="truncate">{account.organizationName}</span>
                  {account.verificationStatus === "Terverifikasi" ? (
                    <BadgeCheck className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                  ) : account.verificationStatus === "Menunggu Verifikasi" ? (
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#111111]" strokeWidth={2.5} />
                  ) : null}
                </div>
                <p className="font-mono text-[10px] text-[#111111]/55 mt-0.5 truncate">
                  {account.verificationStatus === "Terverifikasi"
                    ? "Kampus Terverifikasi"
                    : account.verificationStatus === "Menunggu Verifikasi"
                      ? "Verifikasi Diproses"
                      : "EO / Umum"}
                </p>
              </Link>
            ) : (
              <Link
                href="/auth"
                className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#0044FF] py-2.5 font-display text-xs font-extrabold uppercase text-white"
              >
                <LogIn className="h-4 w-4" strokeWidth={2.5} />
                Masuk / Daftar
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      {isScanner ? (
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-2 border-b-2 border-[#111111] bg-[#111111] px-4 text-white lg:hidden no-print">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase text-[#00E588] shrink-0"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
            Kembali
          </Link>
          <span className="font-mono text-[11px] font-extrabold uppercase tracking-wide truncate">
            {activeEvent ? activeEvent.title : "Scanner"}
          </span>
        </header>
      ) : (
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-2 border-b-2 border-[#111111] bg-white px-4 lg:hidden no-print">
          {activeEvent ? (
            <>
              <p className="font-display text-sm font-extrabold text-[#111111] truncate flex-1 min-w-0">
                {activeEvent.title}
              </p>
              <button
                type="button"
                onClick={handleSwitchEvent}
                className="nb-btn shrink-0 inline-flex items-center gap-1 bg-[#F8F8F6] px-2.5 py-1.5 font-display text-[11px] font-extrabold uppercase text-[#111111]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={2.5} />
                Ganti
              </button>
            </>
          ) : (
            <>
              <Link href="/" className="flex items-center gap-2 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#0044FF]">
                  <Ticket className="h-4 w-4 text-[#00E588]" strokeWidth={2.5} />
                </div>
                <span className="font-display text-base font-extrabold text-[#111111] truncate">
                  Campus<span className="text-[#0044FF]">Tix</span>{" "}
                  <span className="font-mono text-[10px] font-bold uppercase text-[#111111]/55">
                    Studio
                  </span>
                </span>
              </Link>
              <Link
                href="/events/create"
                className="nb-btn shrink-0 inline-flex items-center gap-1 bg-[#00E588] px-3 py-1.5 font-display text-xs font-extrabold uppercase text-[#111111]"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={3} />
                Event
              </Link>
            </>
          )}
        </header>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 min-w-0 lg:pl-64 ${isScanner ? "pb-8" : "pb-20"} lg:pb-12`}>
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-8 py-6 sm:py-8">{children}</div>
      </div>

      {/* Mobile Bottom Navigation */}
      {!isScanner && activeEvent && (
        <nav
          className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#111111] bg-white lg:hidden no-print"
          aria-label="Navigasi Mobile Panitia"
        >
          <div className="grid grid-cols-5 gap-1 px-1.5 py-1.5">
            <Link
              href="/"
              className={`flex flex-col items-center justify-center rounded-lg py-1.5 font-display text-[10px] font-bold uppercase ${
                isActive("/")
                  ? "border-2 border-[#111111] bg-[#0044FF] text-white"
                  : "text-[#111111]/75"
              }`}
            >
              <BarChart3 className="h-4 w-4 mb-0.5" strokeWidth={2.5} />
              <span className="truncate max-w-full px-0.5">Overview</span>
            </Link>

            <Link
              href="/attendees"
              className={`flex flex-col items-center justify-center rounded-lg py-1.5 font-display text-[10px] font-bold uppercase ${
                isActive("/attendees")
                  ? "border-2 border-[#111111] bg-[#0044FF] text-white"
                  : "text-[#111111]/75"
              }`}
            >
              <FileSpreadsheet className="h-4 w-4 mb-0.5" strokeWidth={2.5} />
              <span className="truncate max-w-full px-0.5">Peserta</span>
            </Link>

            <Link
              href="/scanner"
              className="flex flex-col items-center justify-center rounded-lg border-2 border-[#111111] bg-[#111111] py-1.5 font-display text-[10px] font-extrabold uppercase text-[#00E588]"
            >
              <QrCode className="h-4 w-4 mb-0.5" strokeWidth={2.5} />
              <span className="truncate max-w-full px-0.5">Scanner</span>
            </Link>

            <Link
              href="/settlement"
              className={`flex flex-col items-center justify-center rounded-lg py-1.5 font-display text-[10px] font-bold uppercase ${
                isActive("/settlement")
                  ? "border-2 border-[#111111] bg-[#0044FF] text-white"
                  : "text-[#111111]/75"
              }`}
            >
              <Wallet className="h-4 w-4 mb-0.5" strokeWidth={2.5} />
              <span className="truncate max-w-full px-0.5">Dana</span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className={`relative flex flex-col items-center justify-center rounded-lg py-1.5 font-display text-[10px] font-bold uppercase cursor-pointer ${
                onDrawerRoute || drawerOpen
                  ? "border-2 border-[#111111] bg-[#00E588] text-[#111111]"
                  : "text-[#111111]/75"
              }`}
            >
              <Menu className="h-4 w-4 mb-0.5" strokeWidth={2.5} />
              <span className="truncate max-w-full px-0.5">Lainnya</span>
              {pendingFeedbackCount > 0 && (
                <span className="absolute right-2 top-1 h-2 w-2 rounded-full bg-[#FF3B30]" />
              )}
            </button>
          </div>
        </nav>
      )}

      {!isScanner && !activeEvent && (
        <nav
          className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#111111] bg-white lg:hidden no-print"
          aria-label="Navigasi Event Saya"
        >
          <div className="grid grid-cols-3 gap-1.5 px-3 py-2">
            <Link
              href="/"
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-display text-[11px] font-bold uppercase ${
                !isCreateEvent
                  ? "border-2 border-[#111111] bg-[#0044FF] text-white"
                  : "text-[#111111]/75"
              }`}
            >
              <LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Event Saya</span>
            </Link>
            <Link
              href="/events/create"
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-display text-[11px] font-bold uppercase ${
                isCreateEvent
                  ? "border-2 border-[#111111] bg-[#00E588] text-[#111111]"
                  : "text-[#111111]/75"
              }`}
            >
              <Plus className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Buat Event</span>
            </Link>
            <Link
              href="/auth"
              className="flex items-center justify-center gap-1.5 rounded-lg py-2 font-display text-[11px] font-bold uppercase text-[#111111]/75"
            >
              <UserCheck className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>Akun</span>
            </Link>
          </div>
        </nav>
      )}

      {/* Mobile "Lainnya" Drawer */}
      {drawerOpen && activeEvent && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-[#111111]/65 lg:hidden no-print"
          role="dialog"
          aria-modal="true"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full rounded-t-2xl border-t-2 border-x-2 border-[#111111] bg-white p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-1">
              <p className="font-display text-sm font-extrabold uppercase truncate">
                {activeEvent.title}
              </p>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="nb-btn bg-[#F8F8F6] p-1.5 shrink-0"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>

            <div className="space-y-2">
              <Link
                href="/events/edit"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] bg-[#00E588] px-4 py-3 text-[#111111] font-display text-xs font-extrabold uppercase"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Pencil className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  <span className="truncate">Edit Event</span>
                </span>
              </Link>

              <Link
                href="/premium"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] bg-[#111111] px-4 py-3 text-white font-display text-xs font-extrabold uppercase"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Crown className="h-4 w-4 shrink-0 text-[#00E588]" strokeWidth={2.5} />
                  <span className="truncate">Tools Premium</span>
                </span>
                <span className="shrink-0 rounded bg-[#00E588] px-2 py-0.5 font-mono text-[10px] text-[#111111]">
                  {isActiveEventPremium ? "ON" : "PRO"}
                </span>
              </Link>

              <Link
                href="/feedback"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] bg-[#F8F8F6] px-4 py-3 font-display text-xs font-extrabold uppercase"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <MessageSquareHeart className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                  <span className="truncate">Feedback</span>
                </span>
                {pendingFeedbackCount > 0 && (
                  <span className="shrink-0 rounded-full border border-[#111111] bg-[#FFE600] px-2 py-0.5 font-mono text-[10px]">
                    {pendingFeedbackCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={handleSwitchEvent}
                className="w-full flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] bg-white px-4 py-3 font-display text-xs font-extrabold uppercase cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <ArrowLeftRight className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                  <span className="truncate">Ganti Event</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] text-[#111111]/60">
                  {events.length} Event
                </span>
              </button>

              <Link
                href="/auth"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] bg-white px-4 py-3 font-display text-xs font-extrabold uppercase"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <UserCheck className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                  <span className="truncate">Akun</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] text-[#111111]/60 truncate max-w-[120px]">
                  {account ? account.organizationName : "Masuk"}
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
