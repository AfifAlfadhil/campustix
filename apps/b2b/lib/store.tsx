"use client";

import React, { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { formatNowWIB } from "./format";
import {
  AttendeeRecord,
  BroadcastLog,
  DailySalesPoint,
  OrganizerAccount,
  OrganizerEvent,
  OrganizerType,
  OrganizerVoucher,
  ParticipantFeedback,
  SettlementRecord,
  TeamMember,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export type ScanResult =
  | { status: "valid"; attendee: AttendeeRecord }
  | { status: "duplicate"; attendee: AttendeeRecord }
  | { status: "pending"; attendee: AttendeeRecord }
  | { status: "wrong_event"; code: string; eventTitle: string }
  | { status: "not_found"; code: string };

interface RegisterOrganizerInput {
  organizationName: string;
  picName: string;
  email: string;
  whatsapp: string;
  organizerType: OrganizerType;
  campusName?: string;
  documentName?: string;
  documentNumber?: string;
}

interface PersistedB2BState {
  account: OrganizerAccount | null;
  registeredOrganizers: OrganizerAccount[];
  activeEventId: string | null;
  allEvents: OrganizerEvent[];
  allAttendees: AttendeeRecord[];
  allSettlements: SettlementRecord[];
  allVouchers: OrganizerVoucher[];
  allBroadcasts: BroadcastLog[];
  allTeamMembers: TeamMember[];
  allFeedbacks: ParticipantFeedback[];
}

interface B2BContextValue {
  account: OrganizerAccount | null;
  events: OrganizerEvent[];
  activeEventId: string | null;
  activeEvent: OrganizerEvent | null;
  selectEvent: (eventId: string | null) => void;
  attendees: AttendeeRecord[];
  settlements: SettlementRecord[];
  vouchers: OrganizerVoucher[];
  broadcasts: BroadcastLog[];
  teamMembers: TeamMember[];
  feedbacks: ParticipantFeedback[];
  dailySales: DailySalesPoint[];
  isEventPremium: (eventId: string) => boolean;
  loginOrganizer: (email: string) => Promise<{ ok: boolean; error?: string }>;
  registerOrganizer: (input: RegisterOrganizerInput) => Promise<void>;
  logoutOrganizer: () => void;
  createEvent: (event: OrganizerEvent) => void;
  updateEvent: (eventId: string, patch: Partial<OrganizerEvent>) => Promise<{ ok: boolean; error?: string }>;
  scanTicketCode: (rawCode: string, targetEventId: string) => ScanResult;
  toggleCheckIn: (attendeeId: string) => void;
  markPaid: (attendeeId: string) => void;
  requestSettlement: (
    eventId: string,
    eventTitle: string,
    bankName: string,
    accountNumber: string,
    accountHolder: string,
    amount: number
  ) => void;
  upgradeEventPremium: (eventId: string) => void;
  createVoucher: (voucher: Omit<OrganizerVoucher, "id" | "used">) => void;
  toggleVoucher: (voucherId: string) => void;
  deleteVoucher: (voucherId: string) => void;
  sendBroadcast: (input: Omit<BroadcastLog, "id" | "sentAt">) => void;
  inviteTeamMember: (
    eventId: string,
    name: string,
    email: string,
    role: TeamMember["role"]
  ) => void;
  removeTeamMember: (memberId: string) => void;
  toggleFeedbackFollowUp: (feedbackId: string) => void;
  saveFeedbackNote: (feedbackId: string, note: string) => void;
}

const STORAGE_KEY = "campustix_b2b_state_v5";

function todayLabel(): string {
  return new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const DEFAULT_STATE: PersistedB2BState = {
  account: null,
  registeredOrganizers: [],
  activeEventId: null,
  allEvents: [],
  allAttendees: [],
  allSettlements: [],
  allVouchers: [],
  allBroadcasts: [],
  allTeamMembers: [],
  allFeedbacks: [],
};

let clientState: PersistedB2BState | null = null;
const listeners = new Set<() => void>();

function normalizeEmail(email?: string | null): string {
  return (email || "").trim().toLowerCase();
}

function matchesOrganizerEvent(ev: OrganizerEvent, account: OrganizerAccount): boolean {
  const accEmail = normalizeEmail(account.email);
  const evEmail = normalizeEmail(ev.organizerEmail);
  if (evEmail && accEmail) {
    return evEmail === accEmail;
  }
  return ev.organizerName.trim().toLowerCase() === account.organizationName.trim().toLowerCase();
}

function matchesEventSettlement(st: SettlementRecord, event: OrganizerEvent): boolean {
  if (st.eventId) {
    return st.eventId === event.id;
  }
  if (st.eventTitle) {
    return st.eventTitle.trim().toLowerCase() === event.title.trim().toLowerCase();
  }
  return false;
}

function loadClientState(): PersistedB2BState {
  if (clientState) return clientState;
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedB2BState>;
      clientState = {
        account: parsed.account ?? null,
        registeredOrganizers: Array.isArray(parsed.registeredOrganizers)
          ? parsed.registeredOrganizers
          : [],
        activeEventId: typeof parsed.activeEventId === "string" ? parsed.activeEventId : null,
        allEvents: Array.isArray(parsed.allEvents) ? parsed.allEvents : [],
        allAttendees: Array.isArray(parsed.allAttendees) ? parsed.allAttendees : [],
        allSettlements: Array.isArray(parsed.allSettlements) ? parsed.allSettlements : [],
        allVouchers: Array.isArray(parsed.allVouchers) ? parsed.allVouchers : [],
        allBroadcasts: Array.isArray(parsed.allBroadcasts) ? parsed.allBroadcasts : [],
        allTeamMembers: Array.isArray(parsed.allTeamMembers) ? parsed.allTeamMembers : [],
        allFeedbacks: Array.isArray(parsed.allFeedbacks) ? parsed.allFeedbacks : [],
      };
      return clientState;
    }
  } catch {
    // ignore storage errors
  }
  clientState = DEFAULT_STATE;
  return clientState;
}

function updateStore(updater: (prev: PersistedB2BState) => PersistedB2BState) {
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

function mapAdminSettlementStatus(
  status: string
): "Selesai" | "Diproses" | "Menunggu Rekonsiliasi" {
  if (status === "Selesai Ditransfer" || status === "Selesai") return "Selesai";
  if (status === "Terrekonsiliasi" || status === "Diproses") return "Diproses";
  return "Menunggu Rekonsiliasi";
}

function buildDailySales(attendees: AttendeeRecord[]): DailySalesPoint[] {
  const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  const buckets = days.map((label) => ({ label, tickets: 0, revenue: 0 }));
  if (attendees.length === 0) return buckets;
  for (const a of attendees) {
    const parsed = Date.parse(a.purchasedAt || "");
    const idx = Number.isNaN(parsed) ? 6 : (new Date(parsed).getDay() + 6) % 7;
    buckets[idx].tickets += 1;
    buckets[idx].revenue += Number(a.price) || 0;
  }
  return buckets;
}

async function syncFromBackend() {
  if (typeof window === "undefined") return;
  try {
    const res = await fetch(`${API_URL}/api/state`, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();

    updateStore((prev) => {
      let nextAccount = prev.account;
      if (nextAccount && Array.isArray(data.verifications)) {
        const match = data.verifications.find(
          (v: { email?: string; organizationName?: string }) =>
            normalizeEmail(v.email) === normalizeEmail(nextAccount?.email) ||
            v.organizationName === nextAccount?.organizationName
        );
        if (match) {
          if (match.status === "Disetujui") {
            nextAccount = {
              ...nextAccount,
              organizerType: "Kampus Terverifikasi",
              verificationStatus: "Terverifikasi",
            };
          } else if (match.status === "Ditolak (EO Umum)") {
            nextAccount = {
              ...nextAccount,
              organizerType: "Umum / EO",
              verificationStatus: "Tidak Diperlukan (EO)",
            };
          }
        }
      }

      return {
        ...prev,
        account: nextAccount,
        allEvents: Array.isArray(data.events) ? data.events : prev.allEvents,
        allAttendees: Array.isArray(data.tickets) ? data.tickets : prev.allAttendees,
        allSettlements: Array.isArray(data.settlements)
          ? data.settlements.map(
              (s: {
                id: string;
                eventId?: string;
                eventTitle?: string;
                organizerName?: string;
                organizerEmail?: string;
                requestedAt?: string;
                date?: string;
                bankName: string;
                accountNumber: string;
                accountHolder: string;
                netPayout?: number;
                amount?: number;
                status: string;
              }) => ({
                id: s.id,
                eventId: s.eventId,
                eventTitle: s.eventTitle,
                organizerName: s.organizerName,
                organizerEmail: s.organizerEmail,
                date: s.requestedAt || s.date || todayLabel(),
                bankName: s.bankName,
                accountNumber: s.accountNumber,
                accountHolder: s.accountHolder,
                amount: typeof s.netPayout === "number" ? s.netPayout : s.amount || 0,
                status: mapAdminSettlementStatus(s.status),
              })
            )
          : prev.allSettlements,
        allVouchers: Array.isArray(data.vouchers) ? data.vouchers : prev.allVouchers,
        allBroadcasts: Array.isArray(data.broadcasts) ? data.broadcasts : prev.allBroadcasts,
        allTeamMembers: Array.isArray(data.teamMembers)
          ? data.teamMembers
          : prev.allTeamMembers,
        allFeedbacks: Array.isArray(data.reviews) ? data.reviews : prev.allFeedbacks,
      };
    });
  } catch {
    // Graceful offline fallback
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getServerSnapshot(): PersistedB2BState {
  return DEFAULT_STATE;
}

const B2BContext = createContext<B2BContextValue | null>(null);

export function B2BProvider({ children }: { children: React.ReactNode }) {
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
    const acc = state.account;
    if (!acc) {
      return {
        events: [] as OrganizerEvent[],
        activeEvent: null as OrganizerEvent | null,
        attendees: [] as AttendeeRecord[],
        settlements: [] as SettlementRecord[],
        vouchers: [] as OrganizerVoucher[],
        broadcasts: [] as BroadcastLog[],
        teamMembers: [] as TeamMember[],
        feedbacks: [] as ParticipantFeedback[],
        dailySales: buildDailySales([]),
      };
    }

    const events = state.allEvents.filter((ev) => matchesOrganizerEvent(ev, acc));
    const activeEvent = state.activeEventId
      ? events.find((e) => e.id === state.activeEventId) ?? null
      : null;

    if (!activeEvent) {
      return {
        events,
        activeEvent: null,
        attendees: [] as AttendeeRecord[],
        settlements: [] as SettlementRecord[],
        vouchers: [] as OrganizerVoucher[],
        broadcasts: [] as BroadcastLog[],
        teamMembers: [] as TeamMember[],
        feedbacks: [] as ParticipantFeedback[],
        dailySales: buildDailySales([]),
      };
    }

    const attendees = state.allAttendees.filter((a) => a.eventId === activeEvent.id);

    return {
      events,
      activeEvent,
      attendees,
      settlements: state.allSettlements.filter((s) => matchesEventSettlement(s, activeEvent)),
      vouchers: state.allVouchers.filter((v) => v.eventId === activeEvent.id),
      broadcasts: state.allBroadcasts.filter((b) => b.eventId === activeEvent.id),
      teamMembers: state.allTeamMembers.filter((m) => m.eventId === activeEvent.id),
      feedbacks: state.allFeedbacks.filter((f) => f.eventId === activeEvent.id),
      dailySales: buildDailySales(attendees),
    };
  }, [state]);

  const actions = useMemo(() => {
    const selectEvent = (eventId: string | null) => {
      updateStore((prev) => ({ ...prev, activeEventId: eventId }));
    };

    const isEventPremium = (eventId: string): boolean => {
      const current = loadClientState();
      const ev = current.allEvents.find((e) => e.id === eventId);
      return Boolean(ev?.isPremium || ev?.addons?.premiumPackage);
    };

    const loginOrganizer = async (
      email: string
    ): Promise<{ ok: boolean; error?: string }> => {
      const cleanEmail = normalizeEmail(email);
      if (!cleanEmail) {
        return { ok: false, error: "Email organisasi wajib diisi." };
      }

      try {
        const res = await fetch(`${API_URL}/api/auth/organizer/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.account) {
            updateStore((prev) => ({
              ...prev,
              account: data.account,
              activeEventId: null,
              registeredOrganizers: [
                data.account,
                ...prev.registeredOrganizers.filter(
                  (o) => normalizeEmail(o.email) !== cleanEmail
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
              "Akun penyelenggara belum terdaftar. Silakan daftar terlebih dahulu.",
          };
        }
      } catch {
        // Offline fallback below
      }

      const current = loadClientState();
      const localFound = current.registeredOrganizers.find(
        (o) => normalizeEmail(o.email) === cleanEmail
      );
      if (localFound) {
        updateStore((prev) => ({
          ...prev,
          account: localFound,
          activeEventId: null,
        }));
        return { ok: true };
      }

      return {
        ok: false,
        error: "Akun penyelenggara belum terdaftar. Silakan daftar terlebih dahulu.",
      };
    };

    const registerOrganizer = async (input: RegisterOrganizerInput) => {
      const isCampus = input.organizerType === "Kampus Terverifikasi";
      const cleanEmail = normalizeEmail(input.email);
      let newAccount: OrganizerAccount = {
        id: `org-${Date.now()}`,
        organizationName: input.organizationName.trim(),
        picName: input.picName.trim(),
        email: cleanEmail,
        whatsapp: input.whatsapp.trim(),
        organizerType: input.organizerType,
        verificationStatus: isCampus
          ? "Menunggu Verifikasi"
          : "Tidak Diperlukan (EO)",
        campusName: input.campusName?.trim() || undefined,
        documentName: input.documentName?.trim() || undefined,
        documentNumber: input.documentNumber?.trim() || undefined,
      };

      try {
        const res = await fetch(`${API_URL}/api/auth/organizer/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            organizationName: newAccount.organizationName,
            picName: newAccount.picName,
            email: cleanEmail,
            whatsapp: newAccount.whatsapp,
            organizerType: newAccount.organizerType,
            campusName: newAccount.campusName,
            documentName: newAccount.documentName,
            documentNumber: newAccount.documentNumber,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.account) newAccount = data.account;
        }
      } catch {
        // Offline fallback
      }

      updateStore((prev) => ({
        ...prev,
        activeEventId: null,
        account: newAccount,
        registeredOrganizers: [
          newAccount,
          ...prev.registeredOrganizers.filter(
            (o) => normalizeEmail(o.email) !== cleanEmail
          ),
        ],
      }));
    };

    const logoutOrganizer = () => {
      updateStore((prev) => ({ ...prev, account: null, activeEventId: null }));
    };

    const createEvent = (event: OrganizerEvent) => {
      const current = loadClientState();
      const acc = current.account;
      const stamped: OrganizerEvent = {
        ...event,
        organizerEmail: normalizeEmail(event.organizerEmail || acc?.email),
        isPremium: Boolean(event.isPremium || event.addons?.premiumPackage),
      };

      const ownerTeamMember: TeamMember | null = acc
        ? {
            id: `tm-owner-${Date.now()}`,
            eventId: stamped.id,
            name: acc.picName,
            email: acc.email,
            role: "Owner / Ketua",
            status: "Aktif",
          }
        : null;

      updateStore((prev) => ({
        ...prev,
        activeEventId: stamped.id,
        allEvents: [stamped, ...prev.allEvents],
        allTeamMembers: ownerTeamMember
          ? [...prev.allTeamMembers, ownerTeamMember]
          : prev.allTeamMembers,
      }));

      void fetch(`${API_URL}/api/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(stamped),
      }).catch(() => undefined);

      if (ownerTeamMember) {
        void fetch(`${API_URL}/api/team`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ownerTeamMember),
        }).catch(() => undefined);
      }
    };

    const updateEvent = async (
      eventId: string,
      patch: Partial<OrganizerEvent>
    ): Promise<{ ok: boolean; error?: string }> => {
      const current = loadClientState();
      const existing = current.allEvents.find((e) => e.id === eventId);
      if (!existing) {
        return { ok: false, error: "Event tidak ditemukan." };
      }
      const merged: OrganizerEvent = {
        ...existing,
        ...patch,
        id: existing.id,
        slug: existing.slug,
        posterImage:
          patch.posterImage === ""
            ? undefined
            : patch.posterImage !== undefined
              ? patch.posterImage
              : existing.posterImage,
      };

      updateStore((prev) => ({
        ...prev,
        allEvents: prev.allEvents.map((e) => (e.id === eventId ? merged : e)),
        allAttendees: prev.allAttendees.map((a) =>
          a.eventId === eventId ? { ...a, eventTitle: merged.title } : a
        ),
        allVouchers: prev.allVouchers.map((v) =>
          v.eventId === eventId ? { ...v, eventTitle: merged.title } : v
        ),
      }));

      try {
        const res = await fetch(`${API_URL}/api/events/${encodeURIComponent(eventId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: merged.title,
            category: merged.category,
            organizerName: merged.organizerName,
            date: merged.date,
            dateLabel: merged.dateLabel,
            timeLabel: merged.timeLabel,
            location: merged.location,
            posterTheme: merged.posterTheme,
            posterImage: patch.posterImage === "" ? "" : merged.posterImage,
            description: merged.description,
            tiers: merged.tiers,
            customFields: merged.customFields,
          }),
        });
        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          if (data.event) {
            updateStore((prev) => ({
              ...prev,
              allEvents: prev.allEvents.map((e) => (e.id === eventId ? data.event : e)),
            }));
          }
          return { ok: true };
        }
        const err = await res.json().catch(() => ({}));
        return { ok: false, error: err.error || "Gagal menyimpan perubahan event." };
      } catch {
        return { ok: true };
      }
    };

    const scanTicketCode = (rawCode: string, targetEventId: string): ScanResult => {
      const norm = rawCode.trim().toUpperCase();
      const current = loadClientState();
      const acc = current.account;
      if (!acc) return { status: "not_found", code: norm || "BELUM LOGIN" };

      const found = current.allAttendees.find(
        (a) =>
          a.bookingCode.toUpperCase() === norm ||
          norm.includes(a.bookingCode.toUpperCase())
      );

      if (!found) {
        return { status: "not_found", code: norm || "KODE KOSONG" };
      }

      if (found.eventId !== targetEventId) {
        return {
          status: "wrong_event",
          code: found.bookingCode,
          eventTitle: found.eventTitle,
        };
      }

      if (found.status === "Pending") {
        return { status: "pending", attendee: found };
      }
      if (found.status === "Sudah Check-in") {
        return { status: "duplicate", attendee: found };
      }

      const checkedAt = formatNowWIB();
      const updated: AttendeeRecord = {
        ...found,
        status: "Sudah Check-in",
        checkedInAt: checkedAt,
      };
      updateStore((prev) => ({
        ...prev,
        allAttendees: prev.allAttendees.map((a) => (a.id === found.id ? updated : a)),
      }));

      void fetch(`${API_URL}/api/scanner/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: found.bookingCode, allowedEventIds: [targetEventId] }),
      }).catch(() => undefined);

      return { status: "valid", attendee: updated };
    };

    const toggleCheckIn = (attendeeId: string) => {
      updateStore((prev) => ({
        ...prev,
        allAttendees: prev.allAttendees.map((a) => {
          if (a.id !== attendeeId) return a;
          if (a.status === "Sudah Check-in") {
            return { ...a, status: "Lunas", checkedInAt: undefined };
          }
          return { ...a, status: "Sudah Check-in", checkedInAt: formatNowWIB() };
        }),
      }));

      void fetch(`${API_URL}/api/attendees/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: attendeeId, action: "toggle_checkin" }),
      }).catch(() => undefined);
    };

    const markPaid = (attendeeId: string) => {
      updateStore((prev) => ({
        ...prev,
        allAttendees: prev.allAttendees.map((a) =>
          a.id === attendeeId ? { ...a, status: "Lunas" } : a
        ),
      }));

      void fetch(`${API_URL}/api/attendees/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: attendeeId, action: "mark_paid" }),
      }).catch(() => undefined);
    };

    const requestSettlement = (
      eventId: string,
      eventTitle: string,
      bankName: string,
      accountNumber: string,
      accountHolder: string,
      amount: number
    ) => {
      const current = loadClientState();
      const acc = current.account;
      if (!acc) return;
      const newRec: SettlementRecord = {
        id: `set-${Date.now()}`,
        eventId,
        eventTitle,
        organizerName: acc.organizationName,
        organizerEmail: normalizeEmail(acc.email),
        date: todayLabel(),
        bankName,
        accountNumber,
        accountHolder,
        amount,
        status: "Menunggu Rekonsiliasi",
      };
      updateStore((prev) => ({
        ...prev,
        allSettlements: [newRec, ...prev.allSettlements],
      }));

      void fetch(`${API_URL}/api/settlements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: newRec.id,
          eventId,
          eventTitle,
          organizerName: acc.organizationName,
          organizerEmail: normalizeEmail(acc.email),
          bankName,
          accountNumber,
          accountHolder,
          amount,
        }),
      }).catch(() => undefined);
    };

    const upgradeEventPremium = (eventId: string) => {
      updateStore((prev) => ({
        ...prev,
        allEvents: prev.allEvents.map((ev) =>
          ev.id === eventId
            ? {
                ...ev,
                isPremium: true,
                addons: { ...(ev.addons || {}), premiumPackage: true },
              }
            : ev
        ),
      }));
      void fetch(`${API_URL}/api/premium/upgrade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId }),
      }).catch(() => undefined);
    };

    const createVoucher = (voucher: Omit<OrganizerVoucher, "id" | "used">) => {
      const item: OrganizerVoucher = {
        ...voucher,
        id: `vch-${Date.now()}`,
        code: voucher.code.trim().toUpperCase(),
        used: 0,
      };
      updateStore((prev) => ({
        ...prev,
        allVouchers: [item, ...prev.allVouchers],
      }));

      void fetch(`${API_URL}/api/vouchers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      }).catch(() => undefined);
    };

    const toggleVoucher = (voucherId: string) => {
      updateStore((prev) => ({
        ...prev,
        allVouchers: prev.allVouchers.map((v) =>
          v.id === voucherId ? { ...v, active: !v.active } : v
        ),
      }));

      void fetch(`${API_URL}/api/vouchers`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: voucherId, action: "toggle" }),
      }).catch(() => undefined);
    };

    const deleteVoucher = (voucherId: string) => {
      updateStore((prev) => ({
        ...prev,
        allVouchers: prev.allVouchers.filter((v) => v.id !== voucherId),
      }));

      void fetch(`${API_URL}/api/vouchers`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: voucherId, action: "delete" }),
      }).catch(() => undefined);
    };

    const sendBroadcast = (input: Omit<BroadcastLog, "id" | "sentAt">) => {
      const item: BroadcastLog = {
        ...input,
        id: `bc-${Date.now()}`,
        sentAt: formatNowWIB(),
      };
      updateStore((prev) => ({
        ...prev,
        allBroadcasts: [item, ...prev.allBroadcasts],
      }));

      void fetch(`${API_URL}/api/broadcasts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      }).catch(() => undefined);
    };

    const inviteTeamMember = (
      eventId: string,
      name: string,
      email: string,
      role: TeamMember["role"]
    ) => {
      const item: TeamMember = {
        id: `tm-${Date.now()}`,
        eventId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        status: "Diundang",
      };
      updateStore((prev) => ({
        ...prev,
        allTeamMembers: [...prev.allTeamMembers, item],
      }));

      void fetch(`${API_URL}/api/team`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      }).catch(() => undefined);
    };

    const removeTeamMember = (memberId: string) => {
      updateStore((prev) => ({
        ...prev,
        allTeamMembers: prev.allTeamMembers.filter((m) => m.id !== memberId),
      }));

      void fetch(`${API_URL}/api/team/${memberId}`, {
        method: "DELETE",
      }).catch(() => undefined);
    };

    const toggleFeedbackFollowUp = (feedbackId: string) => {
      updateStore((prev) => ({
        ...prev,
        allFeedbacks: prev.allFeedbacks.map((f) =>
          f.id === feedbackId ? { ...f, followedUp: !f.followedUp } : f
        ),
      }));

      void fetch(`${API_URL}/api/reviews`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: feedbackId, action: "toggle" }),
      }).catch(() => undefined);
    };

    const saveFeedbackNote = (feedbackId: string, note: string) => {
      updateStore((prev) => ({
        ...prev,
        allFeedbacks: prev.allFeedbacks.map((f) =>
          f.id === feedbackId ? { ...f, internalNote: note, followedUp: true } : f
        ),
      }));

      void fetch(`${API_URL}/api/reviews`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: feedbackId, action: "note", note }),
      }).catch(() => undefined);
    };

    return {
      selectEvent,
      isEventPremium,
      loginOrganizer,
      registerOrganizer,
      logoutOrganizer,
      createEvent,
      updateEvent,
      scanTicketCode,
      toggleCheckIn,
      markPaid,
      requestSettlement,
      upgradeEventPremium,
      createVoucher,
      toggleVoucher,
      deleteVoucher,
      sendBroadcast,
      inviteTeamMember,
      removeTeamMember,
      toggleFeedbackFollowUp,
      saveFeedbackNote,
    };
  }, []);

  return (
    <B2BContext.Provider
      value={{
        account: state.account,
        events: scoped.events,
        activeEventId: scoped.activeEvent?.id ?? null,
        activeEvent: scoped.activeEvent,
        attendees: scoped.attendees,
        settlements: scoped.settlements,
        vouchers: scoped.vouchers,
        broadcasts: scoped.broadcasts,
        teamMembers: scoped.teamMembers,
        feedbacks: scoped.feedbacks,
        dailySales: scoped.dailySales,
        ...actions,
      }}
    >
      {children}
    </B2BContext.Provider>
  );
}

export function useB2B(): B2BContextValue {
  const ctx = useContext(B2BContext);
  if (!ctx) throw new Error("useB2B must be used within B2BProvider");
  return ctx;
}
