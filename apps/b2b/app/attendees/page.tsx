"use client";

import React, { useMemo, useState } from "react";
import { Download, FileText, Search } from "lucide-react";
import { useB2B } from "@/lib/store";
import { exportLPJExcel, formatIDR } from "@/lib/format";
import { AttendeeStatus } from "@/lib/types";
import { SelectEventPrompt } from "@/components/SelectEventPrompt";

export default function AttendeesPage() {
  const { account, activeEvent, attendees, toggleCheckIn, markPaid } = useB2B();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | AttendeeStatus>("Semua");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attendees.filter((a) => {
      const matchStatus = statusFilter === "Semua" || a.status === statusFilter;
      const matchQuery =
        !q ||
        a.buyerName.toLowerCase().includes(q) ||
        a.buyerEmail.toLowerCase().includes(q) ||
        a.bookingCode.toLowerCase().includes(q) ||
        a.buyerInstitution.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [attendees, statusFilter, searchQuery]);

  if (!account || !activeEvent) {
    return (
      <SelectEventPrompt
        heading="Pilih Event"
        subtitle="Pilih event untuk mengelola peserta dan laporan LPJ."
      />
    );
  }

  return (
    <main className="space-y-6">
      {/* Print-only LPJ Header */}
      <div className="hidden print-only border-b-2 border-[#111111] pb-4 mb-4">
        <h1 className="font-display text-2xl font-extrabold uppercase">
          Laporan Pertanggungjawaban (LPJ) Peserta — CampusTix
        </h1>
        <p className="font-mono text-sm">
          {account.organizationName} • {activeEvent.title} • {filtered.length} peserta
        </p>
      </div>

      {/* Header + LPJ Export */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 no-print">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight break-words">
            Peserta & LPJ
          </h1>
          <p className="font-mono text-xs text-[#111111]/60 mt-1">
            {attendees.length} peserta terdaftar
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={() => exportLPJExcel(activeEvent.title, filtered)}
            className="nb-btn inline-flex items-center gap-2 bg-[#00E588] px-4 py-2.5 font-display text-xs font-extrabold uppercase text-[#111111] disabled:opacity-45"
          >
            <Download className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            Export LPJ (.xls)
          </button>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={() => window.print()}
            className="nb-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-display text-xs font-extrabold uppercase text-[#111111] disabled:opacity-45"
          >
            <FileText className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            Cetak PDF
          </button>
        </div>
      </header>

      {/* Filters + Table */}
      <section className="nb-card overflow-hidden bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row gap-3 justify-between no-print">
          <div className="relative flex-1 min-w-0 lg:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#111111]/60"
              strokeWidth={2.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, instansi, email, atau kode..."
              className="nb-input w-full py-2.5 pl-10 pr-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(["Semua", "Lunas", "Pending", "Sudah Check-in"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 font-display text-xs font-bold uppercase ${
                  statusFilter === st
                    ? "nb-pill-active bg-[#0044FF] text-white"
                    : "nb-pill bg-[#F8F8F6] text-[#111111]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[660px] text-left text-sm border-collapse">
            <thead>
              <tr className="border-y-2 border-[#111111] bg-[#F8F8F6] font-display text-xs uppercase text-[#111111]/70">
                <th className="py-3.5 px-3">Kode</th>
                <th className="py-3.5 px-3">Peserta</th>
                <th className="py-3.5 px-3">Kategori</th>
                <th className="py-3.5 px-3">Nominal</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3 text-right no-print">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111]/12">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-[#F8F8F6]/70">
                  <td className="py-3.5 px-3 font-mono text-xs font-extrabold text-[#0044FF] whitespace-nowrap">
                    {a.bookingCode}
                  </td>
                  <td className="py-3.5 px-3 max-w-[230px]">
                    <p className="font-bold text-[#111111] truncate">{a.buyerName}</p>
                    <p className="text-xs text-[#111111]/60 truncate">
                      {a.buyerInstitution || a.buyerEmail}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 max-w-[200px]">
                    <p className="font-semibold text-[#111111] truncate">{a.tierName}</p>
                    <p className="font-mono text-[11px] text-[#111111]/55 truncate">
                      {a.purchasedAt}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold whitespace-nowrap tabular-nums">
                    {formatIDR(a.price)}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-block rounded-md border-2 border-[#111111] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${
                        a.status === "Sudah Check-in"
                          ? "bg-[#00E588] text-[#111111]"
                          : a.status === "Pending"
                            ? "bg-[#FFE600] text-[#111111]"
                            : "bg-white text-[#111111]"
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right whitespace-nowrap no-print">
                    {a.status === "Pending" ? (
                      <button
                        type="button"
                        onClick={() => markPaid(a.id)}
                        className="nb-btn bg-[#FFE600] px-3 py-1.5 font-display text-xs font-bold uppercase"
                      >
                        Verifikasi
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleCheckIn(a.id)}
                        className={`nb-btn px-3 py-1.5 font-display text-xs font-bold uppercase ${
                          a.status === "Sudah Check-in"
                            ? "bg-white text-[#111111]"
                            : "bg-[#00E588] text-[#111111]"
                        }`}
                      >
                        {a.status === "Sudah Check-in" ? "Batal" : "Check-in"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#111111]/55">
                    Belum ada data peserta.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
