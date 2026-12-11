"use client";

import React, { useState } from "react";
import { Megaphone, Plus, Sparkles, Trash2 } from "lucide-react";
import { useAdmin } from "@/lib/store";
import { formatIDR } from "@/lib/format";
import { SponsorPartnerItem } from "@/lib/types";

export default function MonetizationManagementPage() {
  const {
    featuredSlots,
    sponsors,
    toggleFeaturedSlot,
    deleteEvent,
    toggleSponsorStatus,
    addSponsorPartner,
  } = useAdmin();

  const [brandName, setBrandName] = useState("");
  const [tagline, setTagline] = useState("");
  const [placement, setPlacement] = useState<SponsorPartnerItem["placement"]>(
    "Footer B2C Official Partner"
  );
  const [monthlyFee, setMonthlyFee] = useState(750000);

  const handleAddSponsor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !tagline.trim()) return;
    addSponsorPartner(brandName, tagline, placement, Number(monthlyFee) || 0);
    setBrandName("");
    setTagline("");
  };

  return (
    <main className="space-y-8 min-w-0">
      <header className="min-w-0">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight break-words">
          Featured Event & Official Sponsor
        </h1>
        <p className="text-xs sm:text-sm text-[#111111]/65 mt-1">
          Kelola slot promosi berbayar (Rp250.000/event) dan Official Partner di footer Portal B2C
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
        {/* LEFT: Featured Event Slots */}
        <section className="lg:col-span-6 min-w-0 nb-card bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-extrabold uppercase flex items-center gap-2 min-w-0">
              <Sparkles className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
              <span className="break-words">Slot Featured Event B2C</span>
            </h2>
            <span className="font-mono text-xs font-bold text-[#0044FF] shrink-0">
              {featuredSlots.filter((f) => f.activeOnB2C).length} Tayang
            </span>
          </div>

          <div className="space-y-3">
            {featuredSlots.length === 0 ? (
              <p className="rounded-xl border-2 border-dashed border-[#111111]/25 bg-[#F8F8F6] p-5 text-center text-xs text-[#111111]/60">
                Belum ada event terdaftar.
              </p>
            ) : (
              featuredSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-extrabold break-words">
                      {slot.eventTitle}
                    </p>
                    <p className="text-xs text-[#111111]/65 break-words">{slot.organizerName}</p>
                    <p className="font-mono text-[11px] text-[#0044FF] font-bold mt-1 break-words">
                      {slot.periodLabel} • {formatIDR(slot.packageFee)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFeaturedSlot(slot.id)}
                      className={`nb-btn shrink-0 px-3.5 py-1.5 font-mono text-xs font-extrabold ${
                        slot.activeOnB2C
                          ? "bg-[#00E588] text-[#111111]"
                          : "bg-white text-[#111111]/60"
                      }`}
                    >
                      {slot.activeOnB2C ? "Tayang" : "Nonaktif"}
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus ${slot.eventTitle}`}
                      title="Hapus event"
                      onClick={() => {
                        if (window.confirm(`Hapus permanen event "${slot.eventTitle}"?`)) {
                          void deleteEvent(slot.id);
                        }
                      }}
                      className="nb-btn shrink-0 bg-[#FF3B30] p-2 text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* RIGHT: Official Sponsor / Ad Partnership */}
        <section className="lg:col-span-6 min-w-0 space-y-6">
          <div className="nb-card bg-white p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-extrabold uppercase flex items-center gap-2 min-w-0">
              <Megaphone className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
              <span className="break-words">Official Sponsor & Partner</span>
            </h2>

            <div className="space-y-3">
              {sponsors.length === 0 ? (
                <p className="rounded-xl border-2 border-dashed border-[#111111]/25 bg-[#F8F8F6] p-5 text-center text-xs text-[#111111]/60">
                  Belum ada sponsor aktif.
                </p>
              ) : (
                sponsors.map((sp) => (
                  <div
                    key={sp.id}
                    className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-4 flex flex-wrap sm:flex-nowrap items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-sm font-extrabold break-words">
                          {sp.brandName}
                        </p>
                        <span className="shrink-0 rounded-md border border-[#111111] bg-[#FFE600] px-2 py-0.5 font-mono text-[10px] font-bold">
                          {formatIDR(sp.monthlyFee)}/bln
                        </span>
                      </div>
                      <p className="text-xs text-[#111111]/70 break-words">{sp.tagline}</p>
                      <p className="font-mono text-[10px] font-bold text-[#0044FF] break-words">
                        Lokasi: {sp.placement}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSponsorStatus(sp.id)}
                      className={`nb-btn shrink-0 px-3 py-1.5 font-mono text-xs font-extrabold ${
                        sp.active ? "bg-[#00E588] text-[#111111]" : "bg-white text-[#111111]/60"
                      }`}
                    >
                      {sp.active ? "Aktif" : "Jeda"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <form onSubmit={handleAddSponsor} className="nb-card bg-white p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-sm font-extrabold uppercase">
              Tambah Kontrak Sponsor Baru
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Nama Brand Partner *</label>
                <input
                  required
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Contoh: Telkomsel Kampus Solo"
                  className="nb-input w-full px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Deskripsi Singkat *</label>
                <input
                  required
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Promo paket data & dukungan konektivitas event kampus."
                  className="nb-input w-full px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Slot Penempatan</label>
                  <select
                    value={placement}
                    onChange={(e) =>
                      setPlacement(e.target.value as SponsorPartnerItem["placement"])
                    }
                    className="nb-input w-full px-3 py-2 text-xs"
                  >
                    <option value="Footer B2C Official Partner">Footer B2C Official Partner</option>
                    <option value="Newsletter & E-Tiket">Newsletter & E-Tiket</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Nilai Kontrak / Bln</label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={monthlyFee}
                    onChange={(e) => setMonthlyFee(Number(e.target.value))}
                    className="nb-input w-full px-3 py-2 font-mono text-sm font-bold"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#00E588] py-3 font-display text-xs font-extrabold uppercase text-[#111111]"
            >
              <Plus className="h-4 w-4 shrink-0" strokeWidth={3} />
              Aktifkan Partner & Tambah ke Revenue
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
