"use client";

import React, { useState } from "react";
import { BadgeCheck, CheckCircle2, FileText, XCircle } from "lucide-react";
import { useAdmin } from "@/lib/store";
import { VerificationRequestStatus } from "@/lib/types";

export default function CampusVerificationsPage() {
  const { verifications, approveVerification, rejectVerification } = useAdmin();
  const [filter, setFilter] = useState<"Semua" | VerificationRequestStatus>("Semua");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const visible =
    filter === "Semua"
      ? verifications
      : verifications.filter((v) => v.status === filter);

  return (
    <main className="space-y-7 min-w-0">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight break-words">
            Verifikasi Kampus & EO
          </h1>
          <p className="text-xs sm:text-sm text-[#111111]/65 mt-1">
            Validasi dokumen BEM, HMP, UKM, dan OSIS untuk hak Gratis Listing Fee
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["Semua", "Menunggu", "Disetujui", "Ditolak (EO Umum)"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`nb-btn px-3 sm:px-3.5 py-1.5 font-display text-[11px] sm:text-xs font-bold uppercase ${
                filter === s ? "bg-[#0044FF] text-white" : "bg-white text-[#111111]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </header>

      <section className="space-y-4">
        {visible.map((req) => (
          <article key={req.id} className="nb-card bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-[#111111] break-words">
                    {req.organizationName}
                  </h2>
                  {req.status === "Disetujui" && (
                    <BadgeCheck className="h-5 w-5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                  )}
                </div>
                <p className="text-xs font-semibold text-[#111111]/70 break-words">
                  {req.campusName} • PIC: {req.picName} (
                  <span className="break-all">{req.email}</span> • {req.whatsapp})
                </p>
                <p className="font-mono text-[11px] text-[#111111]/55">
                  Diajukan: {req.submittedAt}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full border-2 border-[#111111] px-3 py-1 font-mono text-xs font-extrabold ${
                  req.status === "Disetujui"
                    ? "bg-[#00E588] text-[#111111]"
                    : req.status === "Menunggu"
                      ? "bg-[#FFE600] text-[#111111]"
                      : "bg-[#FF3B30] text-white"
                }`}
              >
                {req.status}
              </span>
            </div>

            {/* Uploaded Document Summary */}
            <div className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                <FileText className="h-4 w-4 text-[#0044FF] shrink-0 mt-0.5 sm:mt-0" strokeWidth={2.5} />
                <div className="min-w-0">
                  <p className="font-bold text-[#111111] break-all sm:break-words">
                    {req.documentName}
                  </p>
                  <p className="font-mono text-[#111111]/60 break-all sm:break-words">
                    Nomor SK / Surat Tugas: {req.documentNumber}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[11px] font-bold text-[#0044FF] shrink-0">
                Lampiran Tersedia
              </span>
            </div>

            {req.reviewNote && (
              <p className="text-xs text-[#111111]/75 bg-[#F8F8F6] rounded-lg px-3.5 py-2 border border-[#111111]/15 break-words">
                <strong>Catatan Review:</strong> {req.reviewNote}
              </p>
            )}

            {req.status === "Menunggu" && (
              <div className="border-t border-[#111111]/12 pt-4 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={notes[req.id] || ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [req.id]: e.target.value }))
                  }
                  placeholder="Catatan verifikasi (opsional)..."
                  className="nb-input flex-1 min-w-0 px-3.5 py-2 text-xs"
                />
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => approveVerification(req.id, notes[req.id])}
                    className="nb-btn inline-flex items-center gap-1.5 bg-[#00E588] px-4 py-2 font-display text-xs font-extrabold uppercase text-[#111111]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    Setujui Kampus
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      rejectVerification(
                        req.id,
                        notes[req.id] || "Dialihkan ke EO Umum (Listing Fee Rp150.000)."
                      )
                    }
                    className="nb-btn inline-flex items-center gap-1.5 bg-white px-4 py-2 font-display text-xs font-bold uppercase text-[#FF3B30]"
                  >
                    <XCircle className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    Alihkan ke EO
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
