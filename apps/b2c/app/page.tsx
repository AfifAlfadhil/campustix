"use client";

import React, { useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { EVENT_CATEGORIES } from "@/lib/mock-data";
import { useB2C } from "@/lib/store";
import { EventCategory } from "@/lib/types";
import { CampusTixMascot } from "@/components/BrandAssets";
import { EventCard } from "@/components/EventCard";

const B2B_URL = process.env.NEXT_PUBLIC_B2B_URL || "http://localhost:3001/auth";

export default function HomePage() {
  const { events } = useB2C();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"Semua" | EventCategory>("Semua");
  const featuredRef = useRef<HTMLDivElement>(null);

  const featuredEvents = useMemo(
    () => events.filter((e) => e.featured),
    [events]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((e) => {
      const matchCategory =
        selectedCategory === "Semua" || e.category === selectedCategory;
      const matchQuery =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.organizerName.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [events, searchQuery, selectedCategory]);

  const scrollFeatured = (dir: "left" | "right") => {
    featuredRef.current?.scrollBy({
      left: dir === "left" ? -370 : 370,
      behavior: "smooth",
    });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-8 py-6 sm:py-10 space-y-10 sm:space-y-12">
      {/* FOCUSED HERO SECTION */}
      <section className="nb-card bg-[#0044FF] p-5 sm:p-9 text-white relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] items-end gap-8">
          <div className="space-y-4 max-w-2xl min-w-0">
            <h1 className="nb-heading-stroke text-[1.7rem] sm:text-4xl lg:text-5xl font-extrabold uppercase leading-[1.06] tracking-tight break-words">
              Temukan Acara Seru,
              <br />
              Beli Tiket Tanpa Ribet.
            </h1>

            <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
              Seminar, lomba, tryout, hingga konser kampus se-Solo Raya — bayar QRIS, e-tiket QR
              langsung jadi.
            </p>

            {/* Clean Prominent Search Bar */}
            <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#111111]/65"
                  strokeWidth={2.5}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari seminar, lomba, tryout, konser..."
                  aria-label="Cari event"
                  className="nb-input w-full py-3 pl-11 pr-4 text-sm sm:text-base font-medium placeholder:text-[#111111]/45"
                />
              </div>
              <a
                href="#katalog"
                className="nb-btn inline-flex items-center justify-center shrink-0 bg-[#00E588] px-6 py-3 font-display text-sm font-extrabold uppercase text-[#111111]"
              >
                Cari Event
              </a>
            </div>
          </div>

          <div className="hidden md:block -mb-9 shrink-0">
            <CampusTixMascot className="w-32 h-32" />
          </div>
        </div>
      </section>

      {/* FEATURED EVENTS */}
      {featuredEvents.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[#111111]">
              Event Pilihan
            </h2>
            {featuredEvents.length > 3 && (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollFeatured("left")}
                  aria-label="Geser kiri"
                  className="nb-btn bg-white p-1.5 text-[#111111]"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollFeatured("right")}
                  aria-label="Geser kanan"
                  className="nb-btn bg-white p-1.5 text-[#111111]"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
                </button>
              </div>
            )}
          </div>

          {featuredEvents.length <= 3 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 pt-1">
              {featuredEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div
              ref={featuredRef}
              className="flex items-stretch gap-5 sm:gap-6 overflow-x-auto pb-3 pt-1 no-scrollbar snap-x"
            >
              {featuredEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex w-[min(84vw,344px)] sm:w-[344px] shrink-0 snap-start"
                >
                  <EventCard event={event} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* EVENT CATALOG */}
      <section id="katalog" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[#111111]">
              Jelajah Event
            </h2>
            <span className="rounded-md border-2 border-[#111111] bg-white px-2 py-0.5 font-mono text-xs font-extrabold text-[#0044FF]">
              {filteredEvents.length}
            </span>
          </div>
          {(searchQuery || selectedCategory !== "Semua") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("Semua");
              }}
              className="nb-btn shrink-0 bg-white px-3 py-1 font-mono text-xs font-bold"
            >
              Reset Filter
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kategori event">
          {EVENT_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 sm:px-4 py-1.5 font-display text-[11px] sm:text-xs font-bold uppercase tracking-wide ${
                  active
                    ? "nb-pill-active bg-[#0044FF] text-white"
                    : "nb-pill bg-white text-[#111111] hover:bg-[#00E588]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Uniform 3-Column Event Grid */}
        {filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 pt-1">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="nb-card bg-white p-8 sm:p-10 text-center space-y-3">
            <CampusTixMascot className="w-16 h-16 mx-auto" />
            <h3 className="font-display text-lg font-extrabold uppercase">
              Belum Ada Event Tersedia
            </h3>
            <p className="text-xs sm:text-sm text-[#111111]/60 max-w-sm mx-auto">
              Event baru yang dipublikasikan penyelenggara akan otomatis tampil di sini.
            </p>
            <a
              href={B2B_URL}
              target="_blank"
              rel="noreferrer"
              className="nb-btn inline-flex items-center gap-1.5 bg-[#00E588] px-5 py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
            >
              <span>Pasang Event (B2B)</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            </a>
          </div>
        ) : (
          <div className="nb-card bg-white p-8 sm:p-10 text-center space-y-3">
            <CampusTixMascot className="w-16 h-16 mx-auto" />
            <h3 className="font-display text-lg font-extrabold uppercase">
              Acara Tidak Ditemukan
            </h3>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("Semua");
              }}
              className="nb-btn bg-[#0044FF] px-5 py-2 font-display text-xs font-bold uppercase text-white"
            >
              Tampilkan Semua Event
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
