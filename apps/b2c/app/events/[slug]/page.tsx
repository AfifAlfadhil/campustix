import React, { Suspense } from "react";
import type { Metadata } from "next";
import { EventItem } from "@/lib/types";
import { EventDetailClient } from "@/components/EventDetailClient";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function fetchEventBySlug(slug: string): Promise<EventItem | null> {
  try {
    const res = await fetch(`${API_URL}/api/events/${encodeURIComponent(slug)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { event?: EventItem };
    return data.event ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await fetchEventBySlug(slug);

  if (!event) {
    return {
      title: "Detail Event | CampusTix",
      description: "Beli tiket event kampus & pelajar Solo Raya pakai QRIS di CampusTix.",
    };
  }

  const minPrice =
    event.tiers.length > 0 ? Math.min(...event.tiers.map((t) => t.price)) : 0;
  const priceText =
    minPrice === 0 ? "Gratis" : `Mulai Rp${minPrice.toLocaleString("id-ID")}`;

  const desc = `${event.title} oleh ${event.organizerName} — ${event.dateLabel}, ${event.location}. Tiket ${priceText}. Beli cepat pakai QRIS di CampusTix.`;

  return {
    title: `${event.title} — ${event.organizerName}`,
    description: desc,
    openGraph: {
      title: `${event.title} | CampusTix`,
      description: desc,
      type: "website",
      locale: "id_ID",
      siteName: "CampusTix",
    },
    twitter: {
      card: "summary_large_image",
      title: `${event.title} | CampusTix`,
      description: desc,
    },
  };
}

async function EventSlugResolver({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await fetchEventBySlug(slug);

  const jsonLd = event
    ? {
        "@context": "https://schema.org",
        "@type": "Event",
        name: event.title,
        startDate: event.date,
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        description: event.description,
        location: {
          "@type": "Place",
          name: event.location,
          address: {
            "@type": "PostalAddress",
            addressLocality: event.city || "Surakarta",
            addressCountry: "ID",
          },
        },
        organizer: {
          "@type": "Organization",
          name: event.organizerName,
        },
        offers: event.tiers.map((tier) => ({
          "@type": "Offer",
          name: tier.name,
          price: tier.price,
          priceCurrency: "IDR",
          availability:
            tier.quota - tier.sold > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/SoldOut",
        })),
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <EventDetailClient slug={slug} />
    </>
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-5 py-12">
          <div className="nb-card bg-white p-8 font-mono text-sm">Memuat event...</div>
        </div>
      }
    >
      <EventSlugResolver params={params} />
    </Suspense>
  );
}
