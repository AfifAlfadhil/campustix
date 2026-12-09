"use client";

import React from "react";
import Link from "next/link";
import { BadgeCheck, Calendar, MapPin } from "lucide-react";
import { EventItem } from "@/lib/types";
import { formatIDR, getLowestPrice, getTotalQuota, getTotalSold } from "@/lib/format";
import { EventPosterArt } from "./BrandAssets";

export function EventCard({ event }: { event: EventItem }) {
  const lowestPrice = getLowestPrice(event);
  const remaining = Math.max(0, getTotalQuota(event) - getTotalSold(event));

  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex h-full w-full min-w-0 flex-col overflow-hidden bg-white nb-card transition-transform duration-150 hover:-translate-y-1"
    >
      <EventPosterArt event={event} />

      <div className="flex flex-1 min-w-0 flex-col p-4 sm:p-5 gap-3">
        <div className="space-y-2 min-w-0">
          {/* Organizer */}
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#111111]/60 min-h-[1.125rem] min-w-0">
            <span className="truncate">{event.organizerName}</span>
            {event.organizerVerified && (
              <BadgeCheck
                className="h-3.5 w-3.5 shrink-0 text-[#0044FF]"
                strokeWidth={2.5}
                aria-label="Terverifikasi"
              />
            )}
          </p>

          {/* Uniform 2-Line Event Title Slot */}
          <h3 className="font-display text-base sm:text-lg font-bold leading-snug text-[#111111] group-hover:text-[#0044FF] transition-colors line-clamp-2 min-h-[2.75rem] sm:min-h-[3.1rem] break-words">
            {event.title}
          </h3>

          {/* Concise Date & Location */}
          <div className="space-y-1 pt-0.5 text-xs text-[#111111]/65 min-w-0">
            <p className="flex items-center gap-2 min-w-0">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
              <span className="truncate">{event.dateLabel}</span>
            </p>
            <p className="flex items-center gap-2 min-w-0">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
              <span className="truncate">{event.location}</span>
            </p>
          </div>
        </div>

        {/* Clean Single-Row Price Footer */}
        <div className="mt-auto border-t border-[#111111]/12 pt-3 flex items-baseline justify-between gap-2 min-w-0">
          <span className="font-mono text-base sm:text-lg font-extrabold text-[#0044FF] truncate tabular-nums">
            {formatIDR(lowestPrice)}
          </span>
          <span className="font-mono text-[11px] font-semibold text-[#111111]/55 shrink-0 whitespace-nowrap">
            {remaining === 0 ? "Habis" : `${remaining} kuota`}
          </span>
        </div>
      </div>
    </Link>
  );
}
