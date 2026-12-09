"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, MessageSquareHeart, Star } from "lucide-react";
import { useB2B } from "@/lib/store";
import { SelectEventPrompt } from "@/components/SelectEventPrompt";

export default function ParticipantFeedbackPage() {
  const { account, activeEvent, feedbacks, toggleFeedbackFollowUp, saveFeedbackNote } =
    useB2B();
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const stats = useMemo(() => {
    const total = feedbacks.length;
    const avg =
      total > 0
        ? (feedbacks.reduce((s, f) => s + f.rating, 0) / total).toFixed(1)
        : "0.0";
    const followedUp = feedbacks.filter((f) => f.followedUp).length;
    const dist = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: feedbacks.filter((f) => f.rating === star).length,
    }));
    return { total, avg, followedUp, dist };
  }, [feedbacks]);

  if (!account || !activeEvent) {
    return (
      <SelectEventPrompt
        heading="Pilih Event"
        subtitle="Pilih event untuk melihat ulasan peserta."
      />
    );
  }

  return (
    <main className="space-y-6">
      <header className="min-w-0">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight break-words">
          Feedback Peserta
        </h1>
      </header>

      {/* Summary Row */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-4 nb-card nb-kpi-card overflow-hidden bg-[#0044FF] p-5 sm:p-6 text-white space-y-2">
          <p className="font-mono text-[11px] font-bold uppercase text-white/75">
            Skor Rata-Rata
          </p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-mono nb-kpi-number font-extrabold">{stats.avg}</span>
            <span className="font-mono text-sm text-[#00E588]">/ 5.0</span>
          </div>
          <p className="font-mono text-xs text-white/80 pt-1">
            {stats.total} ulasan
          </p>
        </div>

        <div className="md:col-span-5 nb-card overflow-hidden bg-white p-5 sm:p-6 space-y-2.5">
          <p className="font-display text-xs font-extrabold uppercase text-[#111111]/65">
            Distribusi Rating
          </p>
          {stats.dist.map((row) => {
            const pct = stats.total > 0 ? Math.round((row.count / stats.total) * 100) : 0;
            return (
              <div key={row.star} className="flex items-center gap-2.5 text-xs font-mono">
                <span className="w-8 shrink-0 font-bold">{row.star} ★</span>
                <div className="flex-1 min-w-0 h-3 rounded-full border border-[#111111] bg-[#F8F8F6] overflow-hidden">
                  <div className="h-full bg-[#00E588]" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-7 shrink-0 text-right font-bold">{row.count}</span>
              </div>
            );
          })}
        </div>

        <div className="md:col-span-3 nb-card nb-kpi-card overflow-hidden bg-[#00E588] p-5 sm:p-6 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase">
            <span className="truncate">Sudah Ditinjau</span>
            <MessageSquareHeart className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          </div>
          <p className="font-mono nb-kpi-number font-extrabold">
            {stats.followedUp}/{stats.total}
          </p>
        </div>
      </section>

      {/* Feedback Cards */}
      <section className="space-y-4">
        {feedbacks.length === 0 ? (
          <div className="nb-card bg-white p-8 text-center text-sm text-[#111111]/65">
            Belum ada ulasan peserta.
          </div>
        ) : (
          feedbacks.map((fb) => (
            <article key={fb.id} className="nb-card overflow-hidden bg-white p-5 space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-extrabold text-[#111111] break-words">
                      {fb.buyerName}
                    </h2>
                    <span className="rounded-full border border-[#111111] bg-[#F8F8F6] px-2.5 py-0.5 text-[11px] font-semibold max-w-full truncate">
                      {fb.buyerInstitution}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#111111]/55 mt-0.5 break-words">
                    {fb.createdAt}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="inline-flex items-center gap-1 rounded-lg border-2 border-[#111111] bg-[#FFE600] px-2.5 py-1 font-mono text-xs font-extrabold">
                    <Star className="h-3.5 w-3.5 fill-[#111111]" />
                    {fb.rating}.0
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFeedbackFollowUp(fb.id)}
                    className={`nb-btn inline-flex items-center gap-1.5 px-3 py-1 font-display text-xs font-bold uppercase ${
                      fb.followedUp
                        ? "bg-[#00E588] text-[#111111]"
                        : "bg-white text-[#111111]"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                    {fb.followedUp ? "Ditinjau" : "Tandai Ditinjau"}
                  </button>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#111111]/85 break-words">
                &ldquo;{fb.comment}&rdquo;
              </p>

              {/* Internal Note */}
              <div className="border-t border-[#111111]/12 pt-3 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={noteDrafts[fb.id] ?? fb.internalNote ?? ""}
                  onChange={(e) =>
                    setNoteDrafts((prev) => ({ ...prev, [fb.id]: e.target.value }))
                  }
                  placeholder="Catatan evaluasi panitia..."
                  className="nb-input flex-1 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const text = (noteDrafts[fb.id] ?? fb.internalNote ?? "").trim();
                    if (!text) return;
                    saveFeedbackNote(fb.id, text);
                  }}
                  className="nb-btn bg-[#111111] px-4 py-2 font-display text-xs font-bold uppercase text-white shrink-0"
                >
                  Simpan
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
