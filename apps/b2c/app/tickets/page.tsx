"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Lock,
  LogIn,
  MapPin,
  Sparkles,
  Star,
  Ticket,
} from "lucide-react";
import { useB2C } from "@/lib/store";
import { TicketCard } from "@/components/TicketCard";
import { TicketRecord } from "@/lib/types";

type WalletTab = "tiket" | "sertifikat" | "poin";

interface EventTicketGroup {
  eventId: string;
  eventTitle: string;
  eventSlug: string;
  organizerName: string;
  eventDateLabel: string;
  eventTimeLabel: string;
  eventLocation: string;
  tickets: TicketRecord[];
}

function downloadCertificatePNG(ticket: TicketRecord) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 840;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#F8F8F6";
  ctx.fillRect(0, 0, 1200, 840);
  ctx.fillStyle = "#111111";
  ctx.fillRect(56, 56, 1100, 740);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(42, 42, 1100, 740);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 8;
  ctx.strokeRect(42, 42, 1100, 740);

  ctx.fillStyle = "#0044FF";
  ctx.fillRect(46, 46, 1092, 145);
  ctx.fillStyle = "#00E588";
  ctx.fillRect(46, 185, 1092, 12);

  ctx.fillStyle = "#00E588";
  ctx.font = "bold 22px monospace";
  ctx.fillText("CAMPUSTIX E-CERTIFICATE", 96, 104);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText("SERTIFIKAT PARTISIPASI", 96, 158);

  ctx.fillStyle = "#111111";
  ctx.font = "bold 20px monospace";
  ctx.fillText("DIBERIKAN KEPADA:", 96, 276);
  ctx.fillStyle = "#0044FF";
  ctx.font = "bold 52px sans-serif";
  ctx.fillText(ticket.buyerName.toUpperCase(), 96, 344);

  ctx.fillStyle = "#111111";
  ctx.font = "24px sans-serif";
  ctx.fillText("Atas partisipasi aktif sebagai PESERTA pada acara:", 96, 444);
  ctx.font = "bold 34px sans-serif";
  ctx.fillText(ticket.eventTitle.slice(0, 46), 96, 498);
  ctx.font = "22px sans-serif";
  ctx.fillStyle = "#444444";
  ctx.fillText(`${ticket.organizerName} • ${ticket.eventDateLabel}`, 96, 544);

  ctx.fillStyle = "#00E588";
  ctx.fillRect(96, 626, 420, 82);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 4;
  ctx.strokeRect(96, 626, 420, 82);
  ctx.fillStyle = "#111111";
  ctx.font = "bold 18px monospace";
  ctx.fillText(`VERIFIED: ${ticket.bookingCode}`, 118, 674);

  const link = document.createElement("a");
  link.download = `E-Sertifikat-${ticket.bookingCode}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function TicketsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, tickets, points, pointHistory, reviews, submitReview } = useB2C();

  const tabParam = searchParams.get("tab");
  const activeTab: WalletTab =
    tabParam === "sertifikat" || tabParam === "poin" ? tabParam : "tiket";

  const setActiveTab = (tab: WalletTab) => {
    router.replace(tab === "tiket" ? "/tickets" : `/tickets?tab=${tab}`, {
      scroll: false,
    });
  };

  // Group tickets by eventId
  const groupedEvents = useMemo<EventTicketGroup[]>(() => {
    const map = new Map<string, EventTicketGroup>();
    for (const t of tickets) {
      const existing = map.get(t.eventId);
      if (existing) {
        existing.tickets.push(t);
      } else {
        map.set(t.eventId, {
          eventId: t.eventId,
          eventTitle: t.eventTitle,
          eventSlug: t.eventSlug,
          organizerName: t.organizerName,
          eventDateLabel: t.eventDateLabel,
          eventTimeLabel: t.eventTimeLabel,
          eventLocation: t.eventLocation,
          tickets: [t],
        });
      }
    }
    return Array.from(map.values());
  }, [tickets]);

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [selectedTicketIdx, setSelectedTicketIdx] = useState<Record<string, number>>({});

  const isGroupExpanded = (eventId: string, index: number) => {
    if (eventId in expandedGroups) return expandedGroups[eventId];
    return index === 0;
  };

  const toggleGroup = (eventId: string, currentlyExpanded: boolean) => {
    setExpandedGroups((prev) => ({ ...prev, [eventId]: !currentlyExpanded }));
  };

  // Group certificates by eventId, sorting unlocked first
  const certificateGroups = useMemo(() => {
    return groupedEvents
      .map((group) => {
        const unlocked = group.tickets.filter(
          (t) => t.status === "Sudah Check-in" || t.certificateAvailable
        );
        return { ...group, unlocked };
      })
      .sort((a, b) => b.unlocked.length - a.unlocked.length);
  }, [groupedEvents]);

  const totalUnlockedCertificates = useMemo(
    () => certificateGroups.reduce((sum, g) => sum + g.unlocked.length, 0),
    [certificateGroups]
  );

  const handleBulkDownloadCertificates = (unlockedTickets: TicketRecord[]) => {
    unlockedTickets.forEach((ticket, i) => {
      setTimeout(() => {
        downloadCertificatePNG(ticket);
      }, i * 250);
    });
  };

  const participatedEvents = useMemo(
    () =>
      groupedEvents.map((g) => ({
        eventId: g.eventId,
        eventTitle: g.eventTitle,
      })),
    [groupedEvents]
  );

  const reviewedEventIds = useMemo(
    () => new Set(reviews.map((r) => r.eventId)),
    [reviews]
  );

  const eligibleReviewEvents = useMemo(
    () => participatedEvents.filter((ev) => !reviewedEventIds.has(ev.eventId)),
    [participatedEvents, reviewedEventIds]
  );

  const [selectedReviewEventId, setSelectedReviewEventId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSent, setReviewSent] = useState(false);

  const activeReviewEventId = eligibleReviewEvents.some(
    (e) => e.eventId === selectedReviewEventId
  )
    ? selectedReviewEventId
    : eligibleReviewEvents[0]?.eventId ?? "";

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ev = eligibleReviewEvents.find((item) => item.eventId === activeReviewEventId);
    if (!ev || !comment.trim()) return;
    const ok = submitReview(ev.eventId, ev.eventTitle, rating, comment.trim());
    if (ok) {
      setComment("");
      setReviewSent(true);
      setTimeout(() => setReviewSent(false), 3000);
    }
  };

  if (!user) {
    return (
      <main className="mx-auto max-w-lg px-4 sm:px-8 py-12 sm:py-16">
        <div className="nb-card bg-white p-6 sm:p-9 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#0044FF] text-[#00E588]">
            <Lock className="h-6 w-6" strokeWidth={2.5} />
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold uppercase">
            Masuk untuk Melihat Tiketmu
          </h1>
          <p className="text-xs sm:text-sm text-[#111111]/65 leading-relaxed">
            E-Tiket QR, E-Sertifikat, dan Poin tersimpan khusus untuk akun yang terdaftar.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <Link
              href="/auth"
              className="nb-btn inline-flex items-center gap-2 bg-[#00E588] px-5 py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
            >
              <LogIn className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              Masuk / Daftar
            </Link>
            <Link
              href="/"
              className="nb-btn inline-flex items-center gap-2 bg-white px-5 py-2.5 font-display text-xs font-bold uppercase text-[#111111]"
            >
              Jelajah Event
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-8 py-7 sm:py-10 space-y-6">
      {/* Clean Minimal Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#111111]">
            Dompet Tiket
          </h1>
          <p className="text-xs text-[#111111]/60 mt-0.5 truncate">{user.email}</p>
        </div>

        {/* Clean Tabs Inline on Desktop */}
        <div className="flex flex-wrap gap-2 no-print" role="tablist">
          {(
            [
              { id: "tiket", label: `Tiket (${groupedEvents.length})`, icon: Ticket },
              {
                id: "sertifikat",
                label: `Sertifikat (${totalUnlockedCertificates})`,
                icon: Award,
              },
              { id: "poin", label: `Poin (${points})`, icon: Sparkles },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-display text-xs font-bold uppercase ${
                  active
                    ? "nb-pill-active bg-[#0044FF] text-white"
                    : "nb-pill bg-white text-[#111111] hover:bg-[#00E588]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* TAB 1: DOMPET TIKET TERKELOMPOK PER EVENT */}
      {activeTab === "tiket" && (
        <section className="space-y-4">
          {groupedEvents.length > 0 ? (
            groupedEvents.map((group, groupIdx) => {
              const expanded = isGroupExpanded(group.eventId, groupIdx);
              const activeIdx = Math.min(
                selectedTicketIdx[group.eventId] ?? 0,
                group.tickets.length - 1
              );
              const activeTicket = group.tickets[activeIdx] ?? group.tickets[0];
              const checkedInCount = group.tickets.filter(
                (t) => t.status === "Sudah Check-in"
              ).length;

              return (
                <div key={group.eventId} className="nb-card bg-white overflow-hidden">
                  {/* Event Folder Header */}
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.eventId, expanded)}
                    aria-expanded={expanded}
                    className={`w-full text-left p-4 sm:p-5 flex items-start sm:items-center justify-between gap-3 cursor-pointer transition-colors ${
                      expanded
                        ? "bg-[#F8F8F6] border-b-2 border-[#111111]"
                        : "bg-white hover:bg-[#F8F8F6]/70"
                    }`}
                  >
                    <div className="min-w-0 space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border-2 border-[#111111] bg-[#0044FF] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase text-white">
                          {group.tickets.length} Tiket
                        </span>
                        {checkedInCount > 0 && (
                          <span className="rounded-md border border-[#111111] bg-[#00E588] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111111]">
                            {checkedInCount}/{group.tickets.length} Check-in
                          </span>
                        )}
                      </div>

                      <h2 className="font-display text-base sm:text-lg font-extrabold text-[#111111] leading-snug break-words">
                        {group.eventTitle}
                      </h2>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#111111]/65">
                        <span className="inline-flex items-center gap-1 min-w-0">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                          <span className="truncate">{group.eventDateLabel}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 min-w-0">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                          <span className="truncate">{group.eventLocation}</span>
                        </span>
                      </div>

                      {!expanded && group.tickets.length > 1 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {group.tickets.map((t, idx) => (
                            <span
                              key={t.id}
                              className="rounded-md border border-[#111111]/25 bg-[#F8F8F6] px-2 py-0.5 text-[11px] font-semibold text-[#111111]/75 max-w-[160px] truncate"
                            >
                              #{idx + 1} {t.buyerName}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <span className="inline-flex items-center justify-center shrink-0 rounded-lg border-2 border-[#111111] bg-white p-1.5 text-[#111111]">
                      {expanded ? (
                        <ChevronUp className="h-4 w-4" strokeWidth={2.5} />
                      ) : (
                        <ChevronDown className="h-4 w-4" strokeWidth={2.5} />
                      )}
                    </span>
                  </button>

                  {/* Expanded Single-Ticket View (no duplicated event info inside TicketCard) */}
                  {expanded && (
                    <div className="p-4 sm:p-5 space-y-3.5 bg-[#F8F8F6]/50">
                      {group.tickets.length > 1 && (
                        <div className="flex flex-wrap gap-1.5 no-print">
                          {group.tickets.map((t, idx) => {
                            const isActive = idx === activeIdx;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() =>
                                  setSelectedTicketIdx((prev) => ({
                                    ...prev,
                                    [group.eventId]: idx,
                                  }))
                                }
                                className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[#111111] px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer max-w-full ${
                                  isActive
                                    ? "bg-[#0044FF] text-white"
                                    : "bg-white text-[#111111] hover:bg-[#00E588]/30"
                                }`}
                              >
                                <span className="font-mono shrink-0">#{idx + 1}</span>
                                <span className="truncate max-w-[150px]">{t.buyerName}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <TicketCard ticket={activeTicket} compactInGroup />
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="nb-card bg-white p-8 sm:p-10 text-center space-y-3">
              <h2 className="font-display text-lg font-extrabold uppercase">
                Belum Ada Tiket
              </h2>
              <p className="text-xs sm:text-sm text-[#111111]/65 max-w-sm mx-auto">
                Tiket event yang kamu beli akan otomatis tersimpan di sini.
              </p>
              <Link
                href="/"
                className="nb-btn inline-block bg-[#00E588] px-5 py-2.5 font-display text-xs font-extrabold uppercase"
              >
                Jelajah Event
              </Link>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: SERTIFIKAT TERKELOMPOK PER EVENT */}
      {activeTab === "sertifikat" && (
        <section className="space-y-4">
          {certificateGroups.length > 0 ? (
            certificateGroups.map((group) => (
              <div key={group.eventId} className="nb-card bg-white overflow-hidden">
                <div className="p-4 sm:p-5 border-b-2 border-[#111111] bg-[#F8F8F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <span
                      className={`inline-block rounded-md border-2 border-[#111111] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
                        group.unlocked.length > 0 ? "bg-[#00E588]" : "bg-white"
                      }`}
                    >
                      {group.unlocked.length} / {group.tickets.length} Siap Diunduh
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-extrabold leading-snug text-[#111111] break-words">
                      {group.eventTitle}
                    </h3>
                    <p className="text-xs text-[#111111]/60 truncate">
                      {group.organizerName} • {group.eventDateLabel}
                    </p>
                  </div>

                  {group.unlocked.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleBulkDownloadCertificates(group.unlocked)}
                      className="nb-btn self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 bg-[#0044FF] px-3.5 py-2 font-display text-xs font-extrabold uppercase text-white"
                    >
                      <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                      Unduh Semua ({group.unlocked.length})
                    </button>
                  )}
                </div>

                <ul className="divide-y divide-[#111111]/12">
                  {group.tickets.map((ticket, idx) => {
                    const isUnlocked =
                      ticket.status === "Sudah Check-in" || ticket.certificateAvailable;
                    return (
                      <li
                        key={ticket.id}
                        className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-[#111111] truncate">
                            <span className="font-mono text-xs text-[#0044FF] mr-1.5">
                              #{idx + 1}
                            </span>
                            {ticket.buyerName}
                          </p>
                          <p className="font-mono text-[11px] text-[#111111]/55 truncate">
                            {ticket.bookingCode} • {ticket.tierName}
                          </p>
                        </div>

                        {isUnlocked ? (
                          <button
                            type="button"
                            onClick={() => downloadCertificatePNG(ticket)}
                            className="nb-btn self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 bg-[#00E588] px-3.5 py-1.5 font-display text-xs font-extrabold uppercase text-[#111111]"
                          >
                            <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                            Unduh PNG
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 self-start sm:self-center shrink-0 rounded-md border border-[#111111]/35 bg-[#F8F8F6] px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111]/65">
                            <Lock className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                            Menunggu Check-in
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          ) : (
            <div className="nb-card bg-white p-8 sm:p-10 text-center space-y-2">
              <h2 className="font-display text-lg font-extrabold uppercase">
                Belum Ada Sertifikat
              </h2>
              <p className="text-xs sm:text-sm text-[#111111]/65">
                E-Sertifikat otomatis terbuka setelah check-in QR di lokasi acara.
              </p>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: POIN & EVALUASI */}
      {activeTab === "poin" && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-5 min-w-0">
            <div className="nb-card bg-white p-5 space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase text-[#111111]/55">Poin Loyalitas</p>
                  <p className="font-mono text-2xl sm:text-3xl font-extrabold text-[#0044FF] mt-0.5 tabular-nums">
                    {points} PTS
                  </p>
                </div>
                <span className="font-mono text-xs text-[#111111]/60 shrink-0">
                  = Rp{(points * 100).toLocaleString("id-ID")}
                </span>
              </div>

              {pointHistory.length > 0 ? (
                <ul className="divide-y divide-[#111111]/12 pt-1">
                  {pointHistory.map((item) => (
                    <li
                      key={item.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#111111] truncate">{item.title}</p>
                        <p className="font-mono text-[11px] text-[#111111]/50">{item.date}</p>
                      </div>
                      <span
                        className={`font-mono text-xs font-extrabold shrink-0 whitespace-nowrap ${
                          item.delta > 0 ? "text-[#0044FF]" : "text-[#111111]/60"
                        }`}
                      >
                        {item.delta > 0 ? `+${item.delta}` : item.delta} PTS
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#111111]/55">Belum ada riwayat poin.</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5 min-w-0">
            {participatedEvents.length === 0 ? (
              <div className="nb-card bg-white p-5 space-y-3">
                <h2 className="font-display text-base font-extrabold uppercase">
                  Ulasan Event
                </h2>
                <p className="text-xs text-[#111111]/65 leading-relaxed">
                  Ulasan hanya tersedia untuk event yang tiketnya dimiliki oleh akun ini.
                </p>
                <Link
                  href="/"
                  className="nb-btn inline-block bg-[#00E588] px-4 py-2 font-display text-xs font-extrabold uppercase text-[#111111]"
                >
                  Cari Event
                </Link>
              </div>
            ) : eligibleReviewEvents.length === 0 ? (
              <div className="nb-card bg-white p-5 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-[#0044FF]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  Semua event yang diikuti sudah diulas
                </div>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="nb-card bg-white p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-extrabold uppercase">
                    Beri Ulasan Event
                  </h2>
                  <span className="font-mono text-xs font-bold text-[#0044FF] shrink-0">
                    +50 PTS
                  </span>
                </div>

                <select
                  aria-label="Pilih event"
                  value={activeReviewEventId}
                  onChange={(e) => setSelectedReviewEventId(e.target.value)}
                  className="nb-input w-full px-3 py-2 text-sm"
                >
                  {eligibleReviewEvents.map((ev) => (
                    <option key={ev.eventId} value={ev.eventId}>
                      {ev.eventTitle}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`nb-btn p-1.5 ${star <= rating ? "bg-[#FFE600]" : "bg-white"}`}
                      aria-label={`${star} bintang`}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          star <= rating ? "fill-[#111111] text-[#111111]" : "text-[#111111]/30"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tulis pengalamanmu mengikuti acara ini..."
                  className="nb-input w-full px-3 py-2 text-sm"
                />

                <button
                  type="submit"
                  className="nb-btn w-full bg-[#00E588] py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
                >
                  Kirim Ulasan
                </button>

                {reviewSent && (
                  <p className="font-mono text-xs font-bold text-[#0044FF]">
                    +50 PTS ditambahkan & ulasan terkirim ke panitia.
                  </p>
                )}
              </form>
            )}

            {reviews.length > 0 && (
              <div className="nb-card bg-white p-5 space-y-2.5">
                <h3 className="font-display text-sm font-extrabold uppercase">
                  Ulasan Kamu ({reviews.length})
                </h3>
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-lg border border-[#111111]/15 bg-[#F8F8F6] p-3.5 space-y-1 min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <p className="text-xs font-bold text-[#111111] truncate">{rev.eventTitle}</p>
                      <span className="font-mono text-xs font-bold shrink-0">
                        {"★".repeat(rev.rating)}
                      </span>
                    </div>
                    <p className="text-xs text-[#111111]/75 break-words">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

export default function TicketsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 sm:px-5 py-12">
          <div className="nb-card bg-white p-8 font-mono text-sm">Memuat tiket...</div>
        </div>
      }
    >
      <TicketsContent />
    </Suspense>
  );
}
