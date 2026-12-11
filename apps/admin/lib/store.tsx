"use client";

import React, { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  AdminEventItem,
  AdminSession,
  CampusVerificationRequest,
  EscrowSettlementRequest,
  FeaturedSlotItem,
  RevenueStreamItem,
  SponsorPartnerItem,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface PersistedAdminState {
  session: AdminSession | null;
  events: AdminEventItem[];
  verifications: CampusVerificationRequest[];
  settlements: EscrowSettlementRequest[];
  featuredSlots: FeaturedSlotItem[];
  sponsors: SponsorPartnerItem[];
  revenueStreams: RevenueStreamItem[];
}

interface AdminContextValue extends PersistedAdminState {
  loginAdmin: (email: string) => void;
  logoutAdmin: () => void;
  deleteEvent: (id: string) => Promise<{ ok: boolean; error?: string }>;
  approveVerification: (id: string, note?: string) => void;
  rejectVerification: (id: string, note: string) => void;
  markReconciled: (id: string) => void;
  approveSettlement: (id: string) => void;
  holdSettlement: (id: string) => void;
  toggleFeaturedSlot: (id: string) => void;
  toggleSponsorStatus: (id: string) => void;
  addSponsorPartner: (
    brandName: string,
    tagline: string,
    placement: SponsorPartnerItem["placement"],
    monthlyFee: number
  ) => void;
}

const STORAGE_KEY = "campustix_admin_state_v2";

const EMPTY_REVENUE_STREAMS: RevenueStreamItem[] = [
  {
    id: "rev-platform",
    label: "1. Platform Fee (Transaksi Tiket)",
    unitRule: "Rp2.000 / tiket berbayar",
    actualMonthly: 0,
    targetMonthly: 5000000,
  },
  {
    id: "rev-listing",
    label: "2. Listing Fee (EO Umum)",
    unitRule: "Rp150.000 / event umum",
    actualMonthly: 0,
    targetMonthly: 750000,
  },
  {
    id: "rev-featured",
    label: "3. Featured Event & Paid Promote",
    unitRule: "Rp250.000 / event",
    actualMonthly: 0,
    targetMonthly: 1000000,
  },
  {
    id: "rev-premium",
    label: "4. Paket Premium Penyelenggara",
    unitRule: "Rp250.000 / event",
    actualMonthly: 0,
    targetMonthly: 750000,
  },
  {
    id: "rev-sponsor",
    label: "5. Official Sponsor & Ad Partnership",
    unitRule: "Kontrak bulanan partner B2C",
    actualMonthly: 0,
    targetMonthly: 750000,
  },
];

const DEFAULT_STATE: PersistedAdminState = {
  session: null,
  events: [],
  verifications: [],
  settlements: [],
  featuredSlots: [],
  sponsors: [],
  revenueStreams: EMPTY_REVENUE_STREAMS,
};

let clientState: PersistedAdminState | null = null;
const listeners = new Set<() => void>();

function loadClientState(): PersistedAdminState {
  if (clientState) return clientState;
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedAdminState>;
      clientState = {
        session: parsed.session ?? null,
        events: Array.isArray(parsed.events) ? parsed.events : [],
        verifications: Array.isArray(parsed.verifications) ? parsed.verifications : [],
        settlements: Array.isArray(parsed.settlements) ? parsed.settlements : [],
        featuredSlots: Array.isArray(parsed.featuredSlots) ? parsed.featuredSlots : [],
        sponsors: Array.isArray(parsed.sponsors) ? parsed.sponsors : [],
        revenueStreams:
          Array.isArray(parsed.revenueStreams) && parsed.revenueStreams.length > 0
            ? parsed.revenueStreams
            : EMPTY_REVENUE_STREAMS,
      };
      return clientState;
    }
  } catch {
    // fallback
  }
  clientState = DEFAULT_STATE;
  return clientState;
}

function updateStore(updater: (prev: PersistedAdminState) => PersistedAdminState) {
  const next = updater(loadClientState());
  clientState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  listeners.forEach((l) => l());
}

async function syncFromBackend() {
  if (typeof window === "undefined") return;
  try {
    const res = await fetch(`${API_URL}/api/state`, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();

    updateStore((prev) => ({
      ...prev,
      events: Array.isArray(data.events)
        ? data.events.map(
            (ev: {
              id: string;
              slug?: string;
              title: string;
              category?: string;
              organizerName?: string;
              organizerEmail?: string;
              organizerType?: string;
              dateLabel?: string;
              timeLabel?: string;
              location?: string;
              featured?: boolean;
              isPremium?: boolean;
              addons?: { premiumPackage?: boolean };
              tiers?: Array<{ sold?: number; quota?: number }>;
            }) => {
              const tiers = Array.isArray(ev.tiers) ? ev.tiers : [];
              return {
                id: ev.id,
                slug: ev.slug || ev.id,
                title: ev.title,
                category: ev.category || "Event",
                organizerName: ev.organizerName || "Penyelenggara",
                organizerEmail: ev.organizerEmail,
                organizerType: ev.organizerType,
                dateLabel: ev.dateLabel || "-",
                timeLabel: ev.timeLabel,
                location: ev.location || "-",
                featured: Boolean(ev.featured),
                isPremium: Boolean(ev.isPremium || ev.addons?.premiumPackage),
                ticketsSold: tiers.reduce((sum, t) => sum + (Number(t.sold) || 0), 0),
                totalQuota: tiers.reduce((sum, t) => sum + (Number(t.quota) || 0), 0),
              };
            }
          )
        : prev.events,
      verifications: Array.isArray(data.verifications)
        ? data.verifications
        : prev.verifications,
      settlements: Array.isArray(data.settlements)
        ? data.settlements
        : prev.settlements,
      featuredSlots: Array.isArray(data.events)
        ? data.events.map(
            (ev: {
              id: string;
              title: string;
              organizerName: string;
              dateLabel?: string;
              featured?: boolean;
            }) => ({
              id: ev.id,
              eventTitle: ev.title,
              organizerName: ev.organizerName,
              packageFee: 250000,
              periodLabel: ev.dateLabel || "-",
              activeOnB2C: Boolean(ev.featured),
            })
          )
        : prev.featuredSlots,
      sponsors: Array.isArray(data.sponsors) ? data.sponsors : prev.sponsors,
      revenueStreams:
        Array.isArray(data.revenueStreams) && data.revenueStreams.length > 0
          ? data.revenueStreams
          : prev.revenueStreams,
    }));
  } catch {
    // Graceful offline fallback
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getServerSnapshot(): PersistedAdminState {
  return DEFAULT_STATE;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, loadClientState, getServerSnapshot);

  useEffect(() => {
    void syncFromBackend();
    const onFocus = () => {
      void syncFromBackend();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const actions = useMemo(() => {
    const loginAdmin = (email: string) => {
      const clean = email.trim().toLowerCase();
      const name = clean
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
      updateStore((prev) => ({
        ...prev,
        session: {
          name: name || "Admin CampusTix",
          email: clean,
          role: "Super Admin & Finance",
        },
      }));
    };

    const logoutAdmin = () => {
      updateStore((prev) => ({ ...prev, session: null }));
    };

    const deleteEvent = async (id: string): Promise<{ ok: boolean; error?: string }> => {
      updateStore((prev) => ({
        ...prev,
        events: prev.events.filter((ev) => ev.id !== id),
        featuredSlots: prev.featuredSlots.filter((f) => f.id !== id),
        settlements: prev.settlements.filter((s) => s.eventId !== id),
      }));

      try {
        const res = await fetch(`${API_URL}/api/events/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          void syncFromBackend();
          return { ok: false, error: data.error || "Gagal menghapus event di server." };
        }
        return { ok: true };
      } catch {
        return { ok: true };
      }
    };

    const approveVerification = (id: string, note?: string) => {
      const reviewNote =
        note?.trim() || "Dokumen organisasi kampus valid. Gratis Listing Fee aktif.";
      updateStore((prev) => ({
        ...prev,
        verifications: prev.verifications.map((v) =>
          v.id === id ? { ...v, status: "Disetujui", reviewNote } : v
        ),
      }));
      void fetch(`${API_URL}/api/verifications`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "Disetujui", reviewNote }),
      }).catch(() => undefined);
    };

    const rejectVerification = (id: string, note: string) => {
      const reviewNote =
        note.trim() ||
        "Dokumen belum sesuai kriteria organisasi kampus; dialihkan ke skema EO Umum.";
      updateStore((prev) => ({
        ...prev,
        verifications: prev.verifications.map((v) =>
          v.id === id ? { ...v, status: "Ditolak (EO Umum)", reviewNote } : v
        ),
      }));
      void fetch(`${API_URL}/api/verifications`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "Ditolak (EO Umum)", reviewNote }),
      }).catch(() => undefined);
    };

    const markReconciled = (id: string) => {
      updateStore((prev) => ({
        ...prev,
        settlements: prev.settlements.map((s) =>
          s.id === id ? { ...s, status: "Terrekonsiliasi" } : s
        ),
      }));
      void fetch(`${API_URL}/api/settlements`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "Terrekonsiliasi" }),
      }).catch(() => undefined);
    };

    const approveSettlement = (id: string) => {
      updateStore((prev) => ({
        ...prev,
        settlements: prev.settlements.map((s) =>
          s.id === id ? { ...s, status: "Selesai Ditransfer" } : s
        ),
      }));
      void fetch(`${API_URL}/api/settlements`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "Selesai Ditransfer" }),
      }).catch(() => undefined);
    };

    const holdSettlement = (id: string) => {
      updateStore((prev) => ({
        ...prev,
        settlements: prev.settlements.map((s) =>
          s.id === id ? { ...s, status: "Ditahan" } : s
        ),
      }));
      void fetch(`${API_URL}/api/settlements`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "Ditahan" }),
      }).catch(() => undefined);
    };

    const toggleFeaturedSlot = (id: string) => {
      updateStore((prev) => ({
        ...prev,
        events: prev.events.map((ev) =>
          ev.id === id ? { ...ev, featured: !ev.featured } : ev
        ),
        featuredSlots: prev.featuredSlots.map((f) =>
          f.id === id ? { ...f, activeOnB2C: !f.activeOnB2C } : f
        ),
      }));
      void fetch(`${API_URL}/api/events/featured`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      }).catch(() => undefined);
    };

    const toggleSponsorStatus = (id: string) => {
      updateStore((prev) => ({
        ...prev,
        sponsors: prev.sponsors.map((sp) =>
          sp.id === id ? { ...sp, active: !sp.active } : sp
        ),
      }));
      void fetch(`${API_URL}/api/sponsors`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      }).catch(() => undefined);
    };

    const addSponsorPartner = (
      brandName: string,
      tagline: string,
      placement: SponsorPartnerItem["placement"],
      monthlyFee: number
    ) => {
      const item: SponsorPartnerItem = {
        id: `sp-${Date.now()}`,
        brandName: brandName.trim(),
        tagline: tagline.trim(),
        placement,
        monthlyFee: Math.max(0, monthlyFee),
        active: true,
      };
      updateStore((prev) => ({
        ...prev,
        sponsors: [item, ...prev.sponsors],
        revenueStreams: prev.revenueStreams.map((r) =>
          r.id === "rev-sponsor"
            ? { ...r, actualMonthly: r.actualMonthly + item.monthlyFee }
            : r
        ),
      }));
      void fetch(`${API_URL}/api/sponsors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      }).catch(() => undefined);
    };

    return {
      loginAdmin,
      logoutAdmin,
      deleteEvent,
      approveVerification,
      rejectVerification,
      markReconciled,
      approveSettlement,
      holdSettlement,
      toggleFeaturedSlot,
      toggleSponsorStatus,
      addSponsorPartner,
    };
  }, []);

  return (
    <AdminContext.Provider value={{ ...state, ...actions }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}
