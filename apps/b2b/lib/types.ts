export type EventCategory =
  | "Seminar & Workshop"
  | "Lomba"
  | "Tryout"
  | "Konser & Festival"
  | "Fun Run";

export type OrganizerType = "Kampus Terverifikasi" | "Umum / EO";
export type VerificationStatus =
  | "Terverifikasi"
  | "Menunggu Verifikasi"
  | "Tidak Diperlukan (EO)";

export interface OrganizerAccount {
  id: string;
  organizationName: string;
  picName: string;
  email: string;
  whatsapp: string;
  organizerType: OrganizerType;
  verificationStatus: VerificationStatus;
  campusName?: string;
  documentName?: string;
  documentNumber?: string;
}

export interface TicketTier {
  id: string;
  name: string;
  description: string;
  price: number;
  quota: number;
  sold: number;
  salesStart?: string;
  salesEnd?: string;
}

export interface CustomFormField {
  id: string;
  label: string;
  required: boolean;
}

export interface OrganizerEvent {
  id: string;
  slug: string;
  title: string;
  category: EventCategory;
  featured: boolean;
  isPremium?: boolean;
  organizerName: string;
  organizerEmail?: string;
  organizerType: OrganizerType;
  date: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  posterTheme: "cobalt" | "mint" | "ink" | "sunset" | "acid" | "violet";
  posterImage?: string;
  description: string;
  tiers: TicketTier[];
  customFields: CustomFormField[];
  addons?: {
    featuredPromote?: boolean;
    premiumPackage?: boolean;
    watermarkFree?: boolean;
  };
}

export type AttendeeStatus = "Lunas" | "Pending" | "Sudah Check-in";

export interface AttendeeRecord {
  id: string;
  bookingCode: string;
  eventId: string;
  eventTitle: string;
  tierName: string;
  price: number;
  paymentMethod: "QRIS" | "Virtual Account" | "E-Wallet";
  buyerName: string;
  buyerEmail: string;
  buyerWhatsapp: string;
  buyerInstitution: string;
  status: AttendeeStatus;
  purchasedAt: string;
  checkedInAt?: string;
}

export interface SettlementRecord {
  id: string;
  eventId?: string;
  eventTitle?: string;
  organizerName?: string;
  organizerEmail?: string;
  date: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  amount: number;
  status: "Selesai" | "Diproses" | "Menunggu Rekonsiliasi";
}

export interface DailySalesPoint {
  label: string;
  tickets: number;
  revenue: number;
}

export interface OrganizerVoucher {
  id: string;
  code: string;
  eventId: string;
  eventTitle: string;
  discountType: "flat" | "percent";
  discountValue: number;
  minPurchase: number;
  quota: number;
  used: number;
  active: boolean;
  kind: "Voucher Diskon" | "Kode Referral";
  referrerName?: string;
}

export interface BroadcastLog {
  id: string;
  eventId: string;
  eventTitle: string;
  channel: "WhatsApp" | "Email" | "WhatsApp + Email";
  targetStatus: "Semua Lunas" | "Menunggu Bayar" | "Semua Peserta";
  recipientCount: number;
  subject: string;
  message: string;
  sentAt: string;
}

export interface TeamMember {
  id: string;
  eventId: string;
  name: string;
  email: string;
  role:
    | "Owner / Ketua"
    | "Bendahara / Finance"
    | "Divisi Registrasi (Scanner)"
    | "Ticketing & Promo";
  status: "Aktif" | "Diundang";
}

export interface ParticipantFeedback {
  id: string;
  eventId: string;
  eventTitle: string;
  buyerName: string;
  buyerEmail?: string;
  buyerInstitution: string;
  rating: number;
  comment: string;
  createdAt: string;
  followedUp: boolean;
  internalNote?: string;
}
