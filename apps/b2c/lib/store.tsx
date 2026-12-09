"use client";

import React, { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { formatNowWIB, generateBookingCode } from "./format";
import {
  BuyerUser,
  EventItem,
  EventReview,
  PaymentMethod,
  PointHistoryItem,
  TicketRecord,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export interface ActiveSponsor {
  brandName: string;
  tagline: string;
}

export interface RemoteVoucher {
  id: string;
  code: string;
  eventId: string;
  discountType: "flat" | "percent";
  discountValue: number;
  minPurchase: number;
  active: boolean;
}

export interface AttendeeDraft {
  name: string;
  institution: string;
}

export interface PurchaseInput {
  event: EventItem;
  tierId: string;
  quantity: number;
  buyerName: string;
  buyerEmail: string;
  buyerWhatsapp: string;
  buyerInstitution: string;
  attendees?: AttendeeDraft[];
  paymentMethod: PaymentMethod;
  serviceFee: number;
  discountAmount: number;
  pointsUsed: number;
  customAnswers?: Record<string, string>;
}

interface RegisterBuyerInput {
  name: string;
  email: string;
  whatsapp: string;
  institution: string;
}

interface AccountLoyalty {
  points: number;
  history: PointHistoryItem[];
}

interface PersistedB2CState {
  user: BuyerUser | null;
  registeredBuyers: BuyerUser[];
  events: EventItem[];
  allTickets: TicketRecord[];
  allReviews: EventReview[];
  loyaltyByEmail: Record<string, AccountLoyalty>;
  vouchers: RemoteVoucher[];
  activeSponsor: ActiveSponsor | null;
  apiConnected: boolean;
}

interface B2CContextValue {
  user: BuyerUser | null;
  events: EventItem[];
  tickets: TicketRecord[];
  reviews: EventReview[];
  points: number;
  pointHistory: PointHistoryItem[];
  vouchers: RemoteVoucher[];
  activeSponsor: ActiveSponsor | null;
  apiConnected: boolean;
  loginBuyer: (email: string) => Promise<{ ok: boolean; error?: string }>;
  registerBuyer: (input: RegisterBuyerInput) => Promise<void>;
  logoutBuyer: () => void;
  purchaseTicket: (input: PurchaseInput) => TicketRecord[];
  submitReview: (
    eventId: string,
    eventTitle: string,
    rating: number,
    comment: string
  ) => boolean;
}

const STORAGE_KEY = "campustix_b2c_state_v4";

function todayLabel(): string {
  return new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const DEFAULT_STATE: PersistedB2CState = {
  user: null,
  registeredBuyers: [],
  events: [],
  allTickets: [],
  allReviews: [],
  loyaltyByEmail: {},
  vouchers: [],
  activeSponsor: null,
  apiConnected: false,
};

let clientState: PersistedB2CState | null = null;
const listeners = new Set<() => void>();

function normalizeEmail(email?: string | null): string {
  return (email || "").trim().toLowerCase();
}

function loadClientState(): PersistedB2CState {
  if (clientState) return clientState;
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedB2CState>;
      clientState = {
        user: parsed.user ?? null,
        registeredBuyers: Array.isArray(parsed.registeredBuyers)
          ? parsed.registeredBuyers
          : [],
        events: Array.isArray(parsed.events) ? parsed.events : [],
        allTickets: Array.isArray(parsed.allTickets) ? parsed.allTickets : [],
        allReviews: Array.isArray(parsed.allReviews) ? parsed.allReviews : [],
        loyaltyByEmail:
          parsed.loyaltyByEmail && typeof parsed.loyaltyByEmail === "object"
            ? parsed.loyaltyByEmail
            : {},
        vouchers: Array.isArray(parsed.vouchers) ? parsed.vouchers : [],
        activeSponsor: parsed.activeSponsor ?? null,
        apiConnected: false,
      };
      return clientState;
    }
  } catch {
    // fallback
  }
  clientState = DEFAULT_STATE;
  return clientState;
}

function updateStore(updater: (prev: PersistedB2CState) => PersistedB2CState) {
  const next = updater(loadClientState());
  clientState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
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
    const activeSp = Array.isArray(data.sponsors)
      ? data.sponsors.find(
          (s: { active?: boolean; placement?: string }) =>
            s.active && (!s.placement || s.placement.includes("Footer"))
        ) ?? data.sponsors.find((s: { active?: boolean }) => s.active)
      : null;

    updateStore((prev) => ({
      ...prev,
      events: Array.isArray(data.events) ? data.events : prev.events,
      allTickets: Array.isArray(data.tickets) ? data.tickets : prev.allTickets,
      allReviews: Array.isArray(data.reviews) ? data.reviews : prev.allReviews,
      vouchers: Array.isArray(data.vouchers) ? data.vouchers : prev.vouchers,
      activeSponsor: activeSp
        ? { brandName: activeSp.brandName, tagline: activeSp.tagline }
        : null,
      apiConnected: true,
    }));
  } catch {
    // Graceful offline fallback
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getServerSnapshot(): PersistedB2CState {
  return DEFAULT_STATE;
}

const B2CContext = createContext<B2CContextValue | null>(null);

export function B2CProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, loadClientState, getServerSnapshot);

  useEffect(() => {
    void syncFromBackend();
    const onFocus = () => {
      void syncFromBackend();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const scoped = useMemo(() => {
    const email = normalizeEmail(state.user?.email);
    if (!email) {
      return {
        tickets: [] as TicketRecord[],
        reviews: [] as EventReview[],
        points: 0,
        pointHistory: [] as PointHistoryItem[],
      };
    }

    const tickets = state.allTickets.filter(
      (t) => normalizeEmail(t.buyerEmail) === email
    );
    const reviews = state.allReviews.filter(
      (r) => normalizeEmail(r.buyerEmail) === email
    );
    const loyalty = state.loyaltyByEmail[email] ?? { points: 0, history: [] };

    return {
      tickets,
      reviews,
      points: loyalty.points,
      pointHistory: loyalty.history,
    };
  }, [state.user, state.allTickets, state.allReviews, state.loyaltyByEmail]);

  const actions = useMemo(() => {
    const loginBuyer = async (
      email: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = normalizeEmail(email);
      if (!cleanEmail) {
        return { ok: false, error: "Email wajib diisi." };
      }

      // 1. Try backend Neon/API database
      try {
        const res = await fetch(`${API_URL}/api/auth/buyer/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            updateStore((prev) => ({
              ...prev,
              user: data.user,
              registeredBuyers: [
                data.user,
                ...prev.registeredBuyers.filter(
                  (b) => normalizeEmail(b.email) !== cleanEmail
                ),
              ],
            }));
            void syncFromBackend();
            return { ok: true };
          }
        } else if (res.status === 404) {
          const data = await res.json().catch(() => ({}));
          return {
            ok: false,
            error:
              data.error ||
              "Email belum terdaftar. Silakan daftar akun terlebih dahulu.",
          };
        }
      } catch {
        // Offline fallback below
      }

      // 2. Fallback to locally registered accounts if offline
      const current = loadClientState();
      const localFound = current.registeredBuyers.find(
        (b) => normalizeEmail(b.email) === cleanEmail
      );
      if (localFound) {
        updateStore((prev) => ({ ...prev, user: localFound }));
        return { ok: true };
      }

      return {
        ok: false,
        error: "Email belum terdaftar. Silakan daftar akun terlebih dahulu.",
      };
    };

    const registerBuyer = async (input: RegisterBuyerInput) => {
      const cleanEmail = normalizeEmail(input.email);
      const today = todayLabel();
      let newUser: BuyerUser = {
        id: `usr-${Date.now()}`,
        name: input.name.trim(),
        email: cleanEmail,
        whatsapp: input.whatsapp.trim(),
        institution: input.institution.trim() || "Pelajar / Umum",
        joinedAt: today,
      };

      try {
        const res = await fetch(`${API_URL}/api/auth/buyer/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newUser),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.user) newUser = data.user;
        }
      } catch {
        // Offline fallback
      }

      updateStore((prev) => {
        const existing = prev.loyaltyByEmail[cleanEmail] ?? { points: 0, history: [] };
        return {
          ...prev,
          user: newUser,
          registeredBuyers: [
            newUser,
            ...prev.registeredBuyers.filter(
              (b) => normalizeEmail(b.email) !== cleanEmail
            ),
          ],
          loyaltyByEmail: {
            ...prev.loyaltyByEmail,
            [cleanEmail]: {
              points: existing.points + 50,
              history: [
                {
                  id: `ph-reg-${Date.now()}`,
                  date: today,
                  title: "Bonus Daftar Akun Baru CampusTix",
                  delta: 50,
                },
                ...existing.history,
              ],
            },
          },
        };
      });
    };

    const logoutBuyer = () => {
      updateStore((prev) => ({ ...prev, user: null }));
    };

    const purchaseTicket = (input: PurchaseInput): TicketRecord[] => {
      const tier =
        input.event.tiers.find((t) => t.id === input.tierId) ?? input.event.tiers[0];
      const nowStr = formatNowWIB();
      const today = todayLabel();
      const cleanBuyerEmail = normalizeEmail(input.buyerEmail);
      const created: TicketRecord[] = [];
      const perTicketDiscount = Math.round(
        input.discountAmount / Math.max(1, input.quantity)
      );
      const perTicketPoints = Math.round(
        input.pointsUsed / Math.max(1, input.quantity)
      );
      const perTicketFee = Math.round(input.serviceFee / Math.max(1, input.quantity));

      for (let i = 0; i < input.quantity; i++) {
        const holder = input.attendees?.[i];
        const holderName = holder?.name?.trim() || input.buyerName;
        const holderInstitution = holder?.institution?.trim() || input.buyerInstitution;

        created.push({
          id: `tkt-${Date.now()}-${i}`,
          bookingCode: generateBookingCode(),
          eventId: input.event.id,
          eventSlug: input.event.slug,
          eventTitle: input.event.title,
          eventDate: input.event.date,
          eventDateLabel: input.event.dateLabel,
          eventTimeLabel: input.event.timeLabel,
          eventLocation: input.event.location,
          organizerName: input.event.organizerName,
          tierId: tier.id,
          tierName: tier.name,
          price: tier.price,
          serviceFee: perTicketFee,
          discountAmount: perTicketDiscount,
          pointsUsed: perTicketPoints,
          totalPaid: Math.max(0, tier.price + perTicketFee - perTicketDiscount),
          paymentMethod: input.paymentMethod,
          buyerName: holderName,
          buyerEmail: cleanBuyerEmail,
          buyerWhatsapp: input.buyerWhatsapp,
          buyerInstitution: holderInstitution,
          status: "Lunas",
          purchasedAt: nowStr,
          certificateAvailable: false,
        });
      }

      const earnedPoints = Math.max(
        25,
        Math.round((tier.price * input.quantity) / 1000)
      );
      const newHistory: PointHistoryItem[] = [];
      if (input.pointsUsed > 0) {
        newHistory.push({
          id: `ph-use-${Date.now()}`,
          date: today,
          title: `Tukar Poin — ${input.event.title}`,
          delta: -input.pointsUsed,
        });
      }
      newHistory.push({
        id: `ph-earn-${Date.now() + 1}`,
        date: today,
        title: `Pembelian Tiket — ${input.event.title}`,
        delta: earnedPoints,
      });

      const primaryHolder = input.attendees?.[0];
      const fallbackUserName = primaryHolder?.name?.trim() || input.buyerName;
      const fallbackUserInst =
        primaryHolder?.institution?.trim() || input.buyerInstitution || "Pelajar / Umum";

      let autoCreatedBuyer: BuyerUser | null = null;
      updateStore((prev) => {
        const currentLoyalty = prev.loyaltyByEmail[cleanBuyerEmail] ?? {
          points: 0,
          history: [],
        };
        const nextUser: BuyerUser = prev.user ?? {
          id: `usr-${Date.now()}`,
          name: fallbackUserName,
          email: cleanBuyerEmail,
          whatsapp: input.buyerWhatsapp,
          institution: fallbackUserInst,
          joinedAt: today,
        };
        if (!prev.user) {
          autoCreatedBuyer = nextUser;
        }
        return {
          ...prev,
          user: nextUser,
          registeredBuyers: [
            nextUser,
            ...prev.registeredBuyers.filter(
              (b) => normalizeEmail(b.email) !== cleanBuyerEmail
            ),
          ],
          allTickets: [...created, ...prev.allTickets],
          events: prev.events.map((ev) =>
            ev.id !== input.event.id
              ? ev
              : {
                  ...ev,
                  tiers: ev.tiers.map((t) =>
                    t.id === tier.id
                      ? { ...t, sold: Math.min(t.quota, t.sold + input.quantity) }
                      : t
                  ),
                }
          ),
          loyaltyByEmail: {
            ...prev.loyaltyByEmail,
            [cleanBuyerEmail]: {
              points: Math.max(
                0,
                currentLoyalty.points - input.pointsUsed + earnedPoints
              ),
              history: [...newHistory, ...currentLoyalty.history],
            },
          },
        };
      });

      if (autoCreatedBuyer) {
        void fetch(`${API_URL}/api/auth/buyer/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(autoCreatedBuyer),
        }).catch(() => undefined);
      }

      void fetch(`${API_URL}/api/tickets/purchase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: input.event.id,
          tierId: tier.id,
          quantity: input.quantity,
          tickets: created,
        }),
      }).catch(() => undefined);

      return created;
    };

    const submitReview = (
      eventId: string,
      eventTitle: string,
      rating: number,
      comment: string
    ): boolean => {
      const current = loadClientState();
      const userEmail = normalizeEmail(current.user?.email);
      if (!current.user || !userEmail) return false;

      const participated = current.allTickets.some(
        (t) => t.eventId === eventId && normalizeEmail(t.buyerEmail) === userEmail
      );
      if (!participated) return false;

      const alreadyReviewed = current.allReviews.some(
        (r) => r.eventId === eventId && normalizeEmail(r.buyerEmail) === userEmail
      );
      if (alreadyReviewed) return false;

      const today = todayLabel();
      const reviewObj = {
        id: `rev-${Date.now()}`,
        eventId,
        eventTitle,
        buyerName: current.user.name,
        buyerEmail: userEmail,
        buyerInstitution: current.user.institution || "Mahasiswa Surakarta",
        rating,
        comment,
        createdAt: today,
      };

      updateStore((prev) => {
        const curLoyalty = prev.loyaltyByEmail[userEmail] ?? {
          points: 0,
          history: [],
        };
        return {
          ...prev,
          allReviews: [reviewObj, ...prev.allReviews],
          loyaltyByEmail: {
            ...prev.loyaltyByEmail,
            [userEmail]: {
              points: curLoyalty.points + 50,
              history: [
                {
                  id: `ph-rev-${Date.now()}`,
                  date: today,
                  title: `Bonus Ulasan — ${eventTitle}`,
                  delta: 50,
                },
                ...curLoyalty.history,
              ],
            },
          },
        };
      });

      void fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewObj),
      }).catch(() => undefined);

      return true;
    };

    return { loginBuyer, registerBuyer, logoutBuyer, purchaseTicket, submitReview };
  }, []);

  return (
    <B2CContext.Provider
      value={{
        user: state.user,
        events: state.events,
        tickets: scoped.tickets,
        reviews: scoped.reviews,
        points: scoped.points,
        pointHistory: scoped.pointHistory,
        vouchers: state.vouchers,
        activeSponsor: state.activeSponsor,
        apiConnected: state.apiConnected,
        ...actions,
      }}
    >
      {children}
    </B2CContext.Provider>
  );
}

export function useB2C(): B2CContextValue {
  const ctx = useContext(B2CContext);
  if (!ctx) throw new Error("useB2C must be used within B2CProvider");
  return ctx;
}
