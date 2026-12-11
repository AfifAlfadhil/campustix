"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Crown,
  MapPin,
  Pencil,
  Ticket as TicketIcon,
  TrendingUp,
  Users,
} from "lucide-react";
import { useB2B } from "@/lib/store";
import { formatIDR, formatIDRNumber, getTotalQuota, getTotalSold } from "@/lib/format";
import { SelectEventPrompt } from "@/components/SelectEventPrompt";

export default function OrganizerOverviewPage() {
  const { account, activeEvent, attendees, dailySales } = useB2B();
  const [chartMetric, setChartMetric] = useState<"revenue" | "tickets">("revenue");

  const isScopedPremium = Boolean(
    activeEvent?.isPremium || activeEvent?.addons?.premiumPackage
  );

  const kpi = useMemo(() => {
    if (!activeEvent) {
      return { totalSold: 0, totalQuota: 0, remainingQuota: 0, netRevenue: 0, checkedIn: 0 };
    }
    const totalQuota = getTotalQuota(activeEvent);
    const totalSold = getTotalSold(activeEvent);
    const grossRevenue = activeEvent.tiers.reduce((ts, t) => ts + t.sold * t.price, 0);
    const paidSold = activeEvent.tiers.reduce((ts, t) => ts + (t.price > 0 ? t.sold : 0), 0);
    const netRevenue = Math.max(0, grossRevenue - paidSold * 2000);
    const liveCheckedIn = attendees.filter((a) => a.status === "Sudah Check-in").length;

    return {
      totalSold,
      totalQuota,
      remainingQuota: Math.max(0, totalQuota - totalSold),
      netRevenue,
      checkedIn:
        totalSold === 0
          ? 0
          : Math.min(totalSold, Math.round(totalSold * 0.35) + liveCheckedIn),
    };
  }, [activeEvent, attendees]);

  const scaledDailySales = useMemo(() => {
    if (kpi.totalSold === 0) {
      return dailySales.map((d) => ({ ...d, tickets: 0, revenue: 0 }));
    }
    const baseTotalTickets = dailySales.reduce((s, d) => s + d.tickets, 0) || 1;
    const ratio = kpi.totalSold / baseTotalTickets;
    const avgPrice = kpi.totalSold > 0 ? kpi.netRevenue / kpi.totalSold : 0;
    return dailySales.map((d) => {
      const tickets = Math.max(0, Math.round(d.tickets * ratio));
      return {
        label: d.label,
        tickets,
        revenue: Math.round(tickets * avgPrice),
      };
    });
  }, [dailySales, kpi.totalSold, kpi.netRevenue]);

  const maxChart = useMemo(() => {
    const vals = scaledDailySales.map((d) =>
      chartMetric === "revenue" ? d.revenue : d.tickets
    );
    return Math.max(...vals, 1);
  }, [scaledDailySales, chartMetric]);

  if (!account || !activeEvent) {
    return <SelectEventPrompt />;
  }

  return (
    <main className="space-y-6 sm:space-y-7">
      {/* Clean Minimal Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 min-w-0">
        <div className="min-w-0 space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#111111] break-words">
            Overview
          </h1>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#111111]/60">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#0044FF] shrink-0" strokeWidth={2.5} />
              {activeEvent.dateLabel} • {activeEvent.timeLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#0044FF] shrink-0" strokeWidth={2.5} />
              {activeEvent.location}
            </span>
          </div>
        </div>

        <Link
          href="/events/edit"
          className="nb-btn self-start shrink-0 inline-flex items-center gap-1.5 bg-white px-3.5 py-2 font-display text-xs font-extrabold uppercase text-[#111111] hover:bg-[#00E588]"
        >
          <Pencil className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
          Edit Event
        </Link>
      </header>

      {/* 4 Container-Aware KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="nb-card nb-kpi-card overflow-hidden bg-white p-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase text-[#111111]/60">
            <span className="truncate">Tiket Terjual</span>
            <TicketIcon className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
          </div>
          <p className="font-mono nb-kpi-number font-extrabold text-[#111111] tabular-nums">
            {kpi.totalSold.toLocaleString("id-ID")}
          </p>
        </div>

        <div className="nb-card nb-kpi-card overflow-hidden bg-[#00E588] p-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase text-[#111111]">
            <span className="truncate">Pendapatan Bersih</span>
            <TrendingUp className="h-4 w-4 shrink-0 text-[#111111]" strokeWidth={2.5} />
          </div>
          <p className="font-mono nb-kpi-currency font-extrabold text-[#111111] tabular-nums">
            {formatIDRNumber(kpi.netRevenue)}
          </p>
        </div>

        <div className="nb-card nb-kpi-card overflow-hidden bg-white p-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase text-[#111111]/60">
            <span className="truncate">Sudah Check-in</span>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
          </div>
          <p className="font-mono nb-kpi-number font-extrabold text-[#111111] tabular-nums">
            {kpi.checkedIn.toLocaleString("id-ID")}
          </p>
        </div>

        <div className="nb-card nb-kpi-card overflow-hidden bg-white p-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase text-[#111111]/60">
            <span className="truncate">Sisa Kuota</span>
            <Users className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
          </div>
          <p className="font-mono nb-kpi-number font-extrabold text-[#111111] tabular-nums">
            {kpi.remainingQuota.toLocaleString("id-ID")}
          </p>
        </div>
      </section>

      {/* Sales Bar Chart + Per-Event Premium Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-8 nb-card overflow-hidden bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-extrabold uppercase">
              Penjualan 7 Hari Terakhir
            </h2>
            <div className="flex gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setChartMetric("revenue")}
                className={`nb-btn px-3 py-1 font-mono text-xs font-bold ${
                  chartMetric === "revenue"
                    ? "bg-[#0044FF] text-white"
                    : "bg-[#F8F8F6] text-[#111111]"
                }`}
              >
                Omzet
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("tickets")}
                className={`nb-btn px-3 py-1 font-mono text-xs font-bold ${
                  chartMetric === "tickets"
                    ? "bg-[#0044FF] text-white"
                    : "bg-[#F8F8F6] text-[#111111]"
                }`}
              >
                Tiket
              </button>
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex items-end justify-between gap-1.5 sm:gap-4 h-48 sm:h-52 border-b-2 border-l-2 border-[#111111] px-2 sm:px-4 pt-6 bg-[#F8F8F6] rounded-tr-lg overflow-hidden">
              {scaledDailySales.map((point, idx) => {
                const val =
                  chartMetric === "revenue" ? point.revenue : point.tickets;
                const pct = val === 0 ? 4 : Math.max(15, Math.round((val / maxChart) * 100));
                const latest = idx === scaledDailySales.length - 1;
                const label =
                  chartMetric === "revenue"
                    ? point.revenue >= 1_000_000
                      ? `${(point.revenue / 1_000_000).toFixed(1)}Jt`
                      : `${Math.round(point.revenue / 1000)}Rb`
                    : `${point.tickets}`;

                return (
                  <div
                    key={point.label}
                    className="flex-1 min-w-0 flex flex-col items-center justify-end h-full"
                  >
                    <span className="mb-1 max-w-full truncate font-mono text-[9px] sm:text-[11px] font-bold text-[#111111]">
                      {label}
                    </span>
                    <div
                      className={`w-full max-w-[44px] rounded-t-md border-2 border-b-0 border-[#111111] transition-all ${
                        latest ? "bg-[#00E588]" : "bg-[#0044FF]"
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between gap-1.5 sm:gap-4 px-2 sm:px-4 pt-2">
              {scaledDailySales.map((point) => (
                <span
                  key={point.label}
                  className="flex-1 min-w-0 truncate text-center font-mono text-[10px] sm:text-xs text-[#111111]/60"
                >
                  {point.label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Per-Event Premium Analytics Card */}
        <aside className="xl:col-span-4 nb-card overflow-hidden bg-[#111111] p-5 text-white flex flex-col justify-between gap-5">
          <div className="space-y-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#00E588] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase text-[#111111]">
              <Crown className="h-3 w-3 shrink-0" strokeWidth={2.5} />
              {isScopedPremium ? "Premium" : "Basic"}
            </span>
            <h2 className="font-display text-base sm:text-lg font-extrabold leading-snug">
              {isScopedPremium ? "Demografi & Trafik" : "Upgrade Tools Premium"}
            </h2>

            {!isScopedPremium ? (
              <ul className="space-y-1.5 text-xs text-white/75">
                <li>• Analitik kampus & sumber trafik</li>
                <li>• Voucher, kode referral & broadcast</li>
                <li>• Multi-admin panitia</li>
              </ul>
            ) : (
              <div className="space-y-3 font-mono text-xs">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase text-white/50">Asal Kampus</p>
                  <div className="flex justify-between gap-2">
                    <span className="text-white/80 truncate">UNS Surakarta</span>
                    <span className="font-bold text-[#00E588]">44%</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-white/80 truncate">UMS & ISI Solo</span>
                    <span className="font-bold text-[#00E588]">41%</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-white/80 truncate">SMA & Umum</span>
                    <span className="font-bold text-[#00E588]">15%</span>
                  </div>
                </div>

                <div className="border-t border-white/15 pt-2.5 space-y-1">
                  <p className="text-[10px] uppercase text-white/50">Sumber Trafik</p>
                  <div className="flex justify-between gap-2">
                    <span className="text-white/80 truncate">Instagram & TikTok</span>
                    <span className="font-bold text-[#FFE600]">76%</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-white/80 truncate">WhatsApp & Share</span>
                    <span className="font-bold text-[#FFE600]">18%</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-white/80 truncate">Google Search</span>
                    <span className="font-bold text-[#FFE600]">6%</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/premium"
            className="nb-btn w-full inline-flex items-center justify-center gap-1.5 bg-[#00E588] py-2.5 px-4 font-display text-xs font-extrabold uppercase text-[#111111]"
          >
            <span>{isScopedPremium ? "Kelola Tools Premium" : "Aktifkan • Rp250rb"}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
          </Link>
        </aside>
      </div>

      {/* Crisp Ticket Tier Breakdown Table */}
      <section className="nb-card overflow-hidden bg-white p-5 sm:p-6 space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-base font-extrabold uppercase">Kategori Tiket</h2>
          <Link
            href="/attendees"
            className="inline-flex items-center gap-1 font-display text-xs font-bold uppercase text-[#0044FF] hover:underline shrink-0"
          >
            Peserta & LPJ
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.5} />
          </Link>
        </div>

        <div className="overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[500px] text-left text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-[#111111] text-xs font-display uppercase text-[#111111]/60">
                <th className="py-2.5 pr-4">Kategori</th>
                <th className="py-2.5 px-4">Harga</th>
                <th className="py-2.5 px-4">Terjual</th>
                <th className="py-2.5 pl-4 text-right">Omzet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111]/10">
              {activeEvent.tiers.map((tier) => {
                const pct =
                  tier.quota > 0 ? Math.min(100, Math.round((tier.sold / tier.quota) * 100)) : 0;
                return (
                  <tr key={tier.id}>
                    <td className="py-3 pr-4 font-bold text-[#111111]">{tier.name}</td>
                    <td className="py-3 px-4 font-mono text-xs font-bold whitespace-nowrap">
                      {formatIDR(tier.price)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono text-xs font-extrabold">
                        {tier.sold}/{tier.quota}
                      </span>
                      <span className="ml-1.5 font-mono text-[11px] text-[#111111]/50">
                        ({pct}%)
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right font-mono text-sm font-extrabold text-[#0044FF] whitespace-nowrap tabular-nums">
                      {formatIDRNumber(tier.sold * tier.price)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
