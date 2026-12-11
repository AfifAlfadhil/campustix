"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Crown,
  MapPin,
  Search,
  Sparkles,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import { useAdmin } from "@/lib/store";
import { AdminEventItem } from "@/lib/types";

export default function AdminEventsPage() {
  const { events, toggleFeaturedSlot, deleteEvent } = useAdmin();
  const [query, setQuery] = useState("");
  const [confirmTarget, setConfirmTarget] = useState<AdminEventItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.organizerName.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q)
    );
  }, [events, query]);

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    const title = confirmTarget.title;
    const res = await deleteEvent(confirmTarget.id);
    setDeleting(false);
    setConfirmTarget(null);
    if (res.ok) {
      setNotice(`Event "${title}" berhasil dihapus.`);
    } else {
      setNotice(res.error || "Gagal menghapus event.");
    }
  };

  return (
    <main className="space-y-6 min-w-0">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 min-w-0">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight break-words">
            Kelola Event
          </h1>
          <p className="text-xs sm:text-sm text-[#111111]/65 mt-1">
            Moderasi event tayang di Portal B2C, atur status Featured, atau hapus event.
          </p>
        </div>

        <div className="relative w-full sm:w-72 shrink-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#111111]/55"
            strokeWidth={2.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, panitia, lokasi..."
            className="nb-input w-full py-2 pl-9 pr-3 text-xs sm:text-sm"
          />
        </div>
      </header>

      {notice && (
        <div className="rounded-xl border-2 border-[#111111] bg-[#00E588] px-4 py-2.5 flex items-center justify-between gap-3">
          <p className="font-mono text-xs font-bold text-[#111111]">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Tutup notifikasi"
            className="cursor-pointer p-0.5 text-[#111111]"
          >
            <X className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <section className="nb-card bg-white p-8 sm:p-10 text-center space-y-2">
          <Ticket className="h-8 w-8 mx-auto text-[#0044FF]" strokeWidth={2.5} />
          <h2 className="font-display text-base sm:text-lg font-extrabold uppercase">
            {events.length === 0 ? "Belum Ada Event Terdaftar" : "Event Tidak Ditemukan"}
          </h2>
          <p className="text-xs text-[#111111]/60">
            {events.length === 0
              ? "Event yang dipublikasikan penyelenggara melalui Studio B2B akan muncul di sini."
              : "Coba ubah kata kunci pencarian."}
          </p>
        </section>
      ) : (
        <section className="space-y-3">
          {filtered.map((ev) => (
            <div
              key={ev.id}
              className="nb-card bg-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md border border-[#111111] bg-[#F8F8F6] px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                    {ev.category}
                  </span>
                  {ev.isPremium && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#111111] bg-[#00E588] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase">
                      <Crown className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                      Pro
                    </span>
                  )}
                  {ev.featured && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#111111] bg-[#FFE600] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase">
                      <Sparkles className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                      Featured
                    </span>
                  )}
                </div>

                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#111111] break-words">
                  {ev.title}
                </h2>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#111111]/65">
                  <span className="font-semibold text-[#111111]">{ev.organizerName}</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#0044FF] shrink-0" strokeWidth={2.5} />
                    {ev.dateLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#0044FF] shrink-0" strokeWidth={2.5} />
                    {ev.location}
                  </span>
                  <span className="font-mono font-bold text-[#0044FF]">
                    {ev.ticketsSold}/{ev.totalQuota} tiket
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleFeaturedSlot(ev.id)}
                  className={`nb-btn px-3 py-1.5 font-mono text-xs font-extrabold ${
                    ev.featured
                      ? "bg-[#FFE600] text-[#111111]"
                      : "bg-[#F8F8F6] text-[#111111]/75"
                  }`}
                >
                  {ev.featured ? "Featured Aktif" : "Jadikan Featured"}
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmTarget(ev)}
                  className="nb-btn inline-flex items-center gap-1.5 bg-[#FF3B30] px-3 py-1.5 font-display text-xs font-extrabold uppercase text-white"
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Compact Delete Confirmation Modal */}
      {confirmTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/70 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => !deleting && setConfirmTarget(null)}
        >
          <div
            className="nb-card bg-white w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b-2 border-[#111111] bg-[#FF3B30] px-5 py-3.5 text-white flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-display text-sm font-extrabold uppercase">
                <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                Konfirmasi Hapus Event
              </span>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmTarget(null)}
                aria-label="Tutup modal"
                className="cursor-pointer rounded p-0.5 hover:bg-white/15"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-[#111111] break-words">
                  Hapus &ldquo;{confirmTarget.title}&rdquo;?
                </p>
                <p className="text-xs text-[#111111]/65 leading-relaxed">
                  Event ini beserta data tiket, ulasan, dan voucher terkait akan dihapus permanen
                  dari Portal B2C dan Studio B2B.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmTarget(null)}
                  className="nb-btn bg-[#F8F8F6] px-4 py-2 font-display text-xs font-extrabold uppercase text-[#111111]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="nb-btn inline-flex items-center gap-1.5 bg-[#FF3B30] px-4 py-2 font-display text-xs font-extrabold uppercase text-white"
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                  {deleting ? "Menghapus..." : "Ya, Hapus Permanen"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
