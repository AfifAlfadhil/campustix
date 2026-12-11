"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Crown,
  MapPin,
  Pencil,
  Plus,
  Ticket as TicketIcon,
} from "lucide-react";
import { useB2B } from "@/lib/store";
import { formatIDRNumber, getTotalQuota, getTotalSold } from "@/lib/format";

const THEME_BG: Record<string, string> = {
  cobalt: "bg-[#0044FF] text-white",
  mint: "bg-[#00E588] text-[#111111]",
  ink: "bg-[#111111] text-white",
  acid: "bg-[#FFE600] text-[#111111]",
  sunset: "bg-[#FF5E3A] text-white",
  violet: "bg-[#5B2EFF] text-white",
};

export function SelectEventPrompt({
  heading = "Event Saya",
  subtitle,
}: {
  heading?: string;
  subtitle?: string;
}) {
  const router = useRouter();
  const { account, events, selectEvent } = useB2B();

  if (!account) {
    return (
      <main className="mx-auto max-w-md py-12">
        <div className="nb-card bg-white p-6 sm:p-8 text-center space-y-4">
          <h1 className="font-display text-xl font-extrabold uppercase">
            Masuk Studio Penyelenggara
          </h1>
          <p className="text-xs sm:text-sm text-[#111111]/65">
            Kelola event, peserta, QR scanner, dan pencairan dana per event.
          </p>
          <Link
            href="/auth"
            className="nb-btn inline-block bg-[#00E588] px-6 py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
          >
            Masuk / Daftar
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#111111] break-words">
            {heading}
          </h1>
          <p className="text-xs sm:text-sm text-[#111111]/60 mt-1 break-words">
            {subtitle || `${account.organizationName} • Pilih event untuk dikelola`}
          </p>
        </div>

        <Link
          href="/events/create"
          className="nb-btn self-start shrink-0 inline-flex items-center gap-2 bg-[#00E588] px-4 py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
        >
          <Plus className="h-4 w-4 shrink-0" strokeWidth={3} />
          Buat Event
        </Link>
      </header>

      {events.length === 0 ? (
        <section className="nb-card bg-white p-8 sm:p-10 text-center space-y-3">
          <TicketIcon className="h-9 w-9 mx-auto text-[#0044FF]" strokeWidth={2.5} />
          <h2 className="font-display text-lg font-extrabold uppercase">Belum Ada Event</h2>
          <Link
            href="/events/create"
            className="nb-btn inline-flex items-center gap-2 bg-[#00E588] px-5 py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
          >
            <Plus className="h-4 w-4 shrink-0" strokeWidth={3} />
            Buat Event Pertama
          </Link>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {events.map((ev) => {
            const sold = getTotalSold(ev);
            const quota = getTotalQuota(ev);
            const pct = quota > 0 ? Math.min(100, Math.round((sold / quota) * 100)) : 0;
            const gross = ev.tiers.reduce((s, t) => s + t.sold * t.price, 0);
            const paidSold = ev.tiers.reduce((s, t) => s + (t.price > 0 ? t.sold : 0), 0);
            const net = Math.max(0, gross - paidSold * 2000);
            const isPrem = Boolean(ev.isPremium || ev.addons?.premiumPackage);
            const bannerClass = THEME_BG[ev.posterTheme] || THEME_BG.cobalt;

            return (
              <div
                key={ev.id}
                className="group nb-card bg-white overflow-hidden text-left flex flex-col transition-transform duration-150 hover:-translate-y-1"
              >
                <div
                  onClick={() => selectEvent(ev.id)}
                  className={`relative h-24 w-full border-b-2 border-[#111111] overflow-hidden p-3.5 flex items-start justify-between gap-2 cursor-pointer ${bannerClass}`}
                >
                  {ev.posterImage && (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ev.posterImage}
                        alt={ev.title}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-[#111111]/45" />
                    </>
                  )}
                  <span className="relative z-10 rounded-md border-2 border-[#111111] bg-white px-2 py-0.5 font-display text-[10px] font-extrabold uppercase text-[#111111] truncate max-w-[65%]">
                    {ev.category}
                  </span>
                  <span
                    className={`relative z-10 inline-flex items-center gap-1 shrink-0 rounded-md border-2 border-[#111111] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
                      isPrem ? "bg-[#00E588] text-[#111111]" : "bg-[#FFE600] text-[#111111]"
                    }`}
                  >
                    {isPrem && <Crown className="h-3 w-3 shrink-0" strokeWidth={2.5} />}
                    {isPrem ? "Pro" : "Basic"}
                  </span>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5 w-full min-w-0">
                  <div
                    onClick={() => selectEvent(ev.id)}
                    className="space-y-2 min-w-0 cursor-pointer"
                  >
                    <h2 className="font-display text-base sm:text-lg font-extrabold leading-snug text-[#111111] group-hover:text-[#0044FF] transition-colors break-words">
                      {ev.title}
                    </h2>

                    <div className="space-y-1 text-xs text-[#111111]/65">
                      <p className="flex items-center gap-1.5 min-w-0">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                        <span className="truncate">{ev.dateLabel}</span>
                      </p>
                      <p className="flex items-center gap-1.5 min-w-0">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                        <span className="truncate">{ev.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-3 border-t border-[#111111]/12 w-full">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-[#111111]/65">
                        <strong className="text-[#111111]">{sold}/{quota}</strong> tiket ({pct}%)
                      </span>
                      <span className="font-extrabold text-[#0044FF] tabular-nums">
                        {formatIDRNumber(net)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full border border-[#111111] bg-[#F8F8F6] overflow-hidden">
                      <div className="h-full bg-[#00E588]" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          selectEvent(ev.id);
                          router.push("/events/edit");
                        }}
                        className="nb-btn inline-flex items-center gap-1.5 bg-[#F8F8F6] px-3 py-1.5 font-display text-[11px] font-extrabold uppercase text-[#111111] hover:bg-[#FFE600]"
                      >
                        <Pencil className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => selectEvent(ev.id)}
                        className="inline-flex items-center gap-1 font-display text-xs font-extrabold uppercase text-[#0044FF] hover:translate-x-0.5 transition-transform cursor-pointer"
                      >
                        Kelola
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
}
