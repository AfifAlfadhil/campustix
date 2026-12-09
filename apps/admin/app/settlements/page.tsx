"use client";

import React, { useMemo } from "react";
import { CheckCircle2, Landmark, PauseCircle, ShieldCheck } from "lucide-react";
import { useAdmin } from "@/lib/store";
import { formatIDR } from "@/lib/format";

export default function EscrowSettlementsPage() {
  const { settlements, markReconciled, approveSettlement, holdSettlement } = useAdmin();

  const summary = useMemo(() => {
    const heldEscrow = settlements
      .filter((s) => s.status !== "Selesai Ditransfer")
      .reduce((sum, s) => sum + s.netPayout, 0);
    const totalFees = settlements.reduce((sum, s) => sum + s.platformFeeCut, 0);
    const transferred = settlements
      .filter((s) => s.status === "Selesai Ditransfer")
      .reduce((sum, s) => sum + s.netPayout, 0);
    return { heldEscrow, totalFees, transferred };
  }, [settlements]);

  return (
    <main className="space-y-8 min-w-0">
      <header className="min-w-0">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight break-words">
          Escrow & Pencairan Mingguan
        </h1>
        <p className="text-xs sm:text-sm text-[#111111]/65 mt-1">
          Rekonsiliasi penjualan tiket, potongan platform fee Rp2.000/tiket, dan approval transfer panitia
        </p>
      </header>

      {/* Escrow Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <div className="nb-card nb-kpi-card overflow-hidden bg-[#0044FF] p-5 sm:p-6 text-white space-y-2">
          <div className="flex items-start justify-between gap-2 text-xs font-bold uppercase text-white/80">
            <span className="min-w-0 break-words">Saldo Escrow Aktif</span>
            <Landmark className="h-4 w-4 shrink-0 text-[#00E588]" strokeWidth={2.5} />
          </div>
          <p className="font-mono nb-kpi-currency font-extrabold tabular-nums">
            {formatIDR(summary.heldEscrow)}
          </p>
        </div>

        <div className="nb-card nb-kpi-card overflow-hidden bg-[#00E588] p-5 sm:p-6 space-y-2">
          <p className="text-xs font-bold uppercase text-[#111111] break-words">
            Potongan Platform Fee (Kas PT)
          </p>
          <p className="font-mono nb-kpi-currency font-extrabold tabular-nums">
            {formatIDR(summary.totalFees)}
          </p>
        </div>

        <div className="nb-card nb-kpi-card overflow-hidden bg-white p-5 sm:p-6 space-y-2">
          <p className="text-xs font-bold uppercase text-[#111111]/60 break-words">
            Sudah Ditransfer ke Panitia
          </p>
          <p className="font-mono nb-kpi-currency font-extrabold tabular-nums">
            {formatIDR(summary.transferred)}
          </p>
        </div>
      </section>

      {/* Settlement Queue */}
      <section className="space-y-4">
        {settlements.map((item) => (
          <article key={item.id} className="nb-card bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#111111] break-words">
                  {item.organizerName}
                </h2>
                <p className="text-sm font-semibold text-[#0044FF] break-words">
                  {item.eventTitle}
                </p>
                <p className="font-mono text-xs text-[#111111]/60 mt-1 break-words">
                  {item.bankName} • {item.accountNumber} a.n. {item.accountHolder}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full border-2 border-[#111111] px-3 py-1 font-mono text-xs font-extrabold ${
                  item.status === "Selesai Ditransfer"
                    ? "bg-[#00E588] text-[#111111]"
                    : item.status === "Terrekonsiliasi"
                      ? "bg-[#0044FF] text-white"
                      : item.status === "Ditahan"
                        ? "bg-[#FF3B30] text-white"
                        : "bg-[#FFE600] text-[#111111]"
                }`}
              >
                {item.status}
              </span>
            </div>

            {/* Financial Audit Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-4 font-mono text-xs">
              <div className="min-w-0">
                <p className="text-[#111111]/60">Kotor ({item.ticketsSold} tiket)</p>
                <p className="text-sm font-extrabold mt-0.5 tabular-nums break-words">
                  {formatIDR(item.grossEscrow)}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[#111111]/60">Platform Fee (Rp2.000/tiket)</p>
                <p className="text-sm font-extrabold text-[#FF3B30] mt-0.5 tabular-nums break-words">
                  -{formatIDR(item.platformFeeCut)}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[#111111]/60">Dana Bersih Ditransfer</p>
                <p className="text-sm font-extrabold text-[#0044FF] mt-0.5 tabular-nums break-words">
                  {formatIDR(item.netPayout)}
                </p>
              </div>
            </div>

            {/* Actions */}
            {item.status !== "Selesai Ditransfer" && (
              <div className="flex flex-wrap justify-end gap-2.5 pt-1">
                {item.status === "Menunggu Rekonsiliasi" && (
                  <button
                    type="button"
                    onClick={() => markReconciled(item.id)}
                    className="nb-btn inline-flex items-center gap-1.5 bg-[#0044FF] px-4 py-2 font-display text-xs font-extrabold uppercase text-white"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    Verifikasi Rekonsiliasi
                  </button>
                )}

                {item.status === "Terrekonsiliasi" && (
                  <button
                    type="button"
                    onClick={() => approveSettlement(item.id)}
                    className="nb-btn inline-flex items-center gap-1.5 bg-[#00E588] px-4 py-2 font-display text-xs font-extrabold uppercase text-[#111111]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    Setujui & Tandai Ditransfer
                  </button>
                )}

                {item.status !== "Ditahan" && (
                  <button
                    type="button"
                    onClick={() => holdSettlement(item.id)}
                    className="nb-btn inline-flex items-center gap-1.5 bg-white px-4 py-2 font-display text-xs font-bold uppercase text-[#FF3B30]"
                  >
                    <PauseCircle className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    Tahan Audit
                  </button>
                )}

                {item.status === "Ditahan" && (
                  <button
                    type="button"
                    onClick={() => markReconciled(item.id)}
                    className="nb-btn bg-[#00E588] px-4 py-2 font-display text-xs font-extrabold uppercase text-[#111111]"
                  >
                    Buka Tahanan & Rekonsiliasi
                  </button>
                )}
              </div>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
