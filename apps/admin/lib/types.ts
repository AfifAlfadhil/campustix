export interface AdminSession {
  name: string;
  email: string;
  role: "Super Admin & Finance" | "Operations & Verification";
}

export type VerificationRequestStatus = "Menunggu" | "Disetujui" | "Ditolak (EO Umum)";

export interface CampusVerificationRequest {
  id: string;
  organizationName: string;
  campusName: string;
  picName: string;
  email: string;
  whatsapp: string;
  documentName: string;
  documentNumber: string;
  submittedAt: string;
  status: VerificationRequestStatus;
  reviewNote?: string;
}

export type AdminSettlementStatus =
  | "Menunggu Rekonsiliasi"
  | "Terrekonsiliasi"
  | "Selesai Ditransfer"
  | "Ditahan";

export interface EscrowSettlementRequest {
  id: string;
  eventId?: string | null;
  organizerName: string;
  eventTitle: string;
  ticketsSold: number;
  grossEscrow: number;
  platformFeeCut: number;
  netPayout: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  requestedAt: string;
  status: AdminSettlementStatus;
}

export interface AdminEventItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  organizerName: string;
  organizerEmail?: string;
  organizerType?: string;
  dateLabel: string;
  timeLabel?: string;
  location: string;
  featured: boolean;
  isPremium: boolean;
  ticketsSold: number;
  totalQuota: number;
}

export interface FeaturedSlotItem {
  id: string;
  eventTitle: string;
  organizerName: string;
  packageFee: number;
  periodLabel: string;
  activeOnB2C: boolean;
}

export interface SponsorPartnerItem {
  id: string;
  brandName: string;
  tagline: string;
  placement: "Footer B2C Official Partner" | "Newsletter & E-Tiket";
  monthlyFee: number;
  active: boolean;
}

export interface RevenueStreamItem {
  id: string;
  label: string;
  unitRule: string;
  actualMonthly: number;
  targetMonthly: number;
}
