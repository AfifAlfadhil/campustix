"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Landmark,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { MONTHLY_OPEX_BUDGET } from "@/lib/mock-data";
import { useAdmin } from "@/lib/store";
import { formatIDR } from "@/lib/format";

export default function AdminOverviewPage() {
  const { verifications, settlements, revenueStreams } = useAdmin();

  const finance = useMemo(() => {
    const totalRevenue = revenueStreams.reduce((s, r) => s + r.actualMonthly, 0);
    const totalTarget = revenueStreams.reduce((s, r) => s + r.targetMonthly, 0);
    const netProfit = totalRevenue - MONTHLY_OPEX_BUDGET;
    const activeEscrow = settlements
      .filter((s) => s.status !== "Selesai Ditransfer")
      .reduce((sum, s) => sum + s.netPayout, 0);
    const pendingVerif = verifications.filter((v) => v.status === "Menunggu").length;
    const pendingSettle = settlements.filter(
      (s) => s.status === "Menunggu Rekonsiliasi" || s.status === "Terrekonsiliasi"
    ).length;

    return {
      totalRevenue,
      totalTarget,
      netProfit,
      activeEscrow,
      pendingVerif,
      pendingSettle,
    };
  }, [revenueStreams, settlements, verifications]);

  return (
    <main className="space-y-8 min-w-0">
      <header className="space-y-1 min-w-0">
        <span className="inline-block rounded-md border-2 border-[#111111] bg-[#FFE600] px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase">
          PT. CampusTix • Solo Raya Ops
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight break-words">
          Ringkasan Eksekutif & Keuangan
        </h1>
        <p className="text-xs sm:text-sm text-[#111111]/65">
          Pemisahan dana Escrow vs Kas Operasional serta pencapaian 5 Revenue Streams bulanan
        </p>
      </header>

      {/* Strict Escrow vs Operational Cash Separation (SOP Keuangan Business Plan) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <div className="nb-card nb-kpi-card overflow-hidden bg-[#00E588] p-5 sm:p-6 space-y-2.5">
          <div className="flex items-start justify-between gap-2 text-xs font-bold uppercase text-[#111111]">
            <span className="min-w-0 break-words">Pendapatan Kas Operasional</span>
            <TrendingUp className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          </div>
          <p className="font-mono nb-kpi-currency font-extrabold tabular-nums">
            {formatIDR(finance.totalRevenue)}
          </p>
          <p className="font-mono text-xs text-[#111111]/75 break-words">
            Target bulanan: {formatIDR(finance.totalTarget)}
          </p>
        </div>

        <div className="nb-card nb-kpi-card overflow-hidden bg-[#0044FF] p-5 sm:p-6 text-white space-y-2.5">
          <div className="flex items-start justify-between gap-2 text-xs font-bold uppercase text-white/80">
            <span className="min-w-0 break-words">Rekening Escrow (Titipan Panitia)</span>
            <Landmark className="h-4 w-4 shrink-0 text-[#00E588]" strokeWidth={2.5} />
          </div>
          <p className="font-mono nb-kpi-currency font-extrabold tabular-nums">
            {formatIDR(finance.activeEscrow)}
          </p>
          <p className="font-mono text-xs text-white/75 break-words">
            Terpisah dari kas operasional • Siap rekonsiliasi
          </p>
        </div>

        <div className="nb-card nb-kpi-card overflow-hidden bg-white p-5 sm:p-6 space-y-2.5">
          <div className="flex items-start justify-between gap-2 text-xs font-bold uppercase text-[#111111]/60">
            <span className="min-w-0 break-words">Estimasi Laba Bersih Bulan Ini</span>
            <Wallet className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
          </div>
          <p className="font-mono nb-kpi-currency font-extrabold text-[#111111] tabular-nums">
            {formatIDR(finance.netProfit)}
          </p>
          <p className="font-mono text-xs text-[#111111]/60 break-words">
            Biaya operasional: {formatIDR(MONTHLY_OPEX_BUDGET)} / bln
          </p>
        </div>
      </section>

      {/* 5 Revenue Streams Breakdown */}
      <section className="nb-card bg-white p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-extrabold uppercase break-words">
              Monitor 5 Revenue Streams (Business Plan)
            </h2>
            <p className="text-xs text-[#111111]/60 mt-0.5">
              Realisasi pendapatan Desember 2026 dibanding proyeksi target Rp8.250.000/bulan
            </p>
          </div>
          <span className="shrink-0 rounded-lg border-2 border-[#111111] bg-[#F8F8F6] px-3 py-1 font-mono text-xs font-extrabold text-[#0044FF]">
            {Math.round((finance.totalRevenue / finance.totalTarget) * 100)}% Tercapai
          </span>
        </div>

        <div className="space-y-4">
          {revenueStreams.map((stream) => {
            const pct = Math.min(
              100,
              Math.round((stream.actualMonthly / Math.max(1, stream.targetMonthly)) * 100)
            );
            return (
              <div
                key={stream.id}
                className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-4 space-y-2"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-extrabold text-[#111111] break-words">
                      {stream.label}
                    </p>
                    <p className="font-mono text-[11px] text-[#111111]/60 break-words">
                      {stream.unitRule}
                    </p>
                  </div>
                  <div className="text-left sm:text-right font-mono shrink-0 tabular-nums">
                    <span className="text-sm font-extrabold text-[#0044FF]">
                      {formatIDR(stream.actualMonthly)}
                    </span>
                    <span className="text-xs text-[#111111]/55">
                      {" "}
                      / {formatIDR(stream.targetMonthly)}
                    </span>
                  </div>
                </div>
                <div className="h-3 rounded-full border-2 border-[#111111] bg-white overflow-hidden">
                  <div
                    className={`h-full ${pct >= 100 ? "bg-[#00E588]" : "bg-[#0044FF]"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pending Internal Action Queue */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        <Link
          href="/verifications"
          className="nb-card bg-white p-5 sm:p-6 flex items-center justify-between gap-4 hover:bg-[#F8F8F6] transition-colors min-w-0"
        >
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0044FF]">
              <BadgeCheck className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span className="truncate">Antrean Verifikasi Kampus</span>
            </div>
            <p className="font-display text-lg sm:text-xl font-extrabold break-words">
              {finance.pendingVerif} Organisasi Menunggu Review
            </p>
            <p className="text-xs text-[#111111]/65 break-words">
              Cek SK Kepanitiaan & KTM untuk aktivasi Gratis Listing Fee
            </p>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0" strokeWidth={2.5} />
        </Link>

        <Link
          href="/settlements"
          className="nb-card bg-white p-5 sm:p-6 flex items-center justify-between gap-4 hover:bg-[#F8F8F6] transition-colors min-w-0"
        >
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0044FF]">
              <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span className="truncate">Rekonsiliasi & Pencairan Mingguan</span>
            </div>
            <p className="font-display text-lg sm:text-xl font-extrabold break-words">
              {finance.pendingSettle} Pengajuan Escrow Aktif
            </p>
            <p className="text-xs text-[#111111]/65 break-words">
              Validasi potongan Rp2.000/tiket sebelum transfer ke rekening panitia
            </p>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0" strokeWidth={2.5} />
        </Link>
      </section>
    </main>
  );
}
