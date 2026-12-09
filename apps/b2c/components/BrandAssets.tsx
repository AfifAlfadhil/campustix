import React from "react";
import {
  BookOpen,
  Footprints,
  GraduationCap,
  Music,
  Trophy,
} from "lucide-react";
import { EventCategory, EventItem } from "@/lib/types";

export function CampusTixMascot({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Maskot CampusTix"
    >
      <path
        d="M16 116V62C16 32.1766 36.1766 12 60 12C83.8234 12 104 32.1766 104 62V116H16Z"
        fill="#0044FF"
        stroke="#111111"
        strokeWidth="4"
      />
      <circle cx="46" cy="58" r="15" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
      <circle cx="51" cy="58" r="7" fill="#111111" />
      <circle cx="53.5" cy="55.5" r="2" fill="#FFFFFF" />
      <circle cx="77" cy="58" r="15" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
      <circle cx="82" cy="58" r="7" fill="#111111" />
      <circle cx="84.5" cy="55.5" r="2" fill="#FFFFFF" />
      <circle cx="64" cy="84" r="7" fill="#00E588" stroke="#111111" strokeWidth="3" />
    </svg>
  );
}

const POSTER_THEMES: Record<
  EventItem["posterTheme"],
  { bg: string; shape: string; iconBg: string; iconColor: string; dot: string }
> = {
  cobalt: {
    bg: "bg-[#0044FF]",
    shape: "#00E588",
    iconBg: "bg-white",
    iconColor: "text-[#0044FF]",
    dot: "#FFFFFF24",
  },
  mint: {
    bg: "bg-[#00E588]",
    shape: "#0044FF",
    iconBg: "bg-white",
    iconColor: "text-[#111111]",
    dot: "#11111118",
  },
  ink: {
    bg: "bg-[#111111]",
    shape: "#00E588",
    iconBg: "bg-[#00E588]",
    iconColor: "text-[#111111]",
    dot: "#00E58822",
  },
  acid: {
    bg: "bg-[#FFE600]",
    shape: "#0044FF",
    iconBg: "bg-white",
    iconColor: "text-[#111111]",
    dot: "#11111118",
  },
  sunset: {
    bg: "bg-[#FF5E3A]",
    shape: "#FFE600",
    iconBg: "bg-white",
    iconColor: "text-[#111111]",
    dot: "#1111111C",
  },
  violet: {
    bg: "bg-[#5B2EFF]",
    shape: "#00E588",
    iconBg: "bg-white",
    iconColor: "text-[#5B2EFF]",
    dot: "#FFFFFF22",
  },
};

function CategoryIcon({
  category,
  className,
}: {
  category: EventCategory;
  className?: string;
}) {
  switch (category) {
    case "Konser & Festival":
      return <Music className={className} strokeWidth={2.25} />;
    case "Seminar & Workshop":
      return <GraduationCap className={className} strokeWidth={2.25} />;
    case "Lomba":
      return <Trophy className={className} strokeWidth={2.25} />;
    case "Tryout":
      return <BookOpen className={className} strokeWidth={2.25} />;
    case "Fun Run":
      return <Footprints className={className} strokeWidth={2.25} />;
  }
}

export function EventPosterArt({
  event,
  aspect = "video",
}: {
  event: EventItem;
  aspect?: "video" | "wide";
}) {
  const theme = POSTER_THEMES[event.posterTheme] ?? POSTER_THEMES.cobalt;
  const aspectClass = aspect === "wide" ? "aspect-[21/9]" : "aspect-[16/10]";

  return (
    <div
      className={`relative w-full shrink-0 ${aspectClass} ${theme.bg} overflow-hidden border-b-2 border-[#111111] flex items-center justify-center select-none`}
      style={
        event.posterImage
          ? undefined
          : {
              backgroundImage: `radial-gradient(${theme.dot} 1.5px, transparent 1.5px)`,
              backgroundSize: "18px 18px",
            }
      }
    >
      {event.posterImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={event.posterImage}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/45 via-transparent to-transparent" />
        </>
      ) : (
        <>
          <div
            className="pointer-events-none absolute -right-10 -bottom-10 h-36 w-36 rounded-full border-2 border-[#111111]"
            style={{ backgroundColor: theme.shape }}
          />
          <div className="pointer-events-none absolute -left-6 -top-6 h-20 w-20 rotate-12 rounded-xl border-2 border-[#111111] bg-white/15" />

          <div
            className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#111111] shadow-[4px_4px_0px_#111111] ${theme.iconBg} ${theme.iconColor}`}
          >
            <CategoryIcon category={event.category} className="h-7 w-7" />
          </div>
        </>
      )}

      {/* Single Clean Category Pill */}
      <span className="absolute bottom-3 left-3 z-10 max-w-[calc(100%-1.5rem)] truncate rounded-md border-2 border-[#111111] bg-white px-2.5 py-0.5 font-display text-[10px] sm:text-[11px] font-bold uppercase text-[#111111] shadow-[2px_2px_0px_#111111]">
        {event.category}
      </span>
    </div>
  );
}
