export type EventCategory =
  | "Seminar & Workshop"
  | "Lomba"
  | "Tryout"
  | "Konser & Festival"
  | "Fun Run";

export interface BuyerUser {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  institution: string;
  joinedAt: string;
}

export interface TicketTier {
  id: string;
  name: string;
  description: string;
  price: number;
  quota: number;
  sold: number;
}

export interface CustomFormField {
  id: string;
  label: string;
  placeholder: string;
  required: boolean;
}

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  category: EventCategory;
  featured: boolean;
  isPremium?: boolean;
  organizerName: string;
  organizerEmail?: string;
  organizerVerified: boolean;
  organizerCampus: string;
  date: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  city: string;
  posterTheme: "cobalt" | "mint" | "ink" | "sunset" | "acid" | "violet";
  posterImage?: string;
  description: string;
  highlights: string[];
  terms: string[];
  tiers: TicketTier[];
  customFields: CustomFormField[];
  certificateReady?: boolean;
}

export type TicketStatus = "Lunas" | "Pending" | "Sudah Check-in";
export type PaymentMethod = "QRIS" | "Virtual Account" | "E-Wallet";

export interface TicketRecord {
  id: string;
  bookingCode: string;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  eventDate: string;
  eventDateLabel: string;
  eventTimeLabel: string;
  eventLocation: string;
  organizerName: string;
  tierId: string;
  tierName: string;
  price: number;
  serviceFee: number;
  discountAmount: number;
  pointsUsed: number;
  totalPaid: number;
  paymentMethod: PaymentMethod;
  buyerName: string;
  buyerEmail: string;
  buyerWhatsapp: string;
  buyerInstitution: string;
  status: TicketStatus;
  purchasedAt: string;
  checkedInAt?: string;
  certificateAvailable: boolean;
}

export interface PointHistoryItem {
  id: string;
  date: string;
  title: string;
  delta: number;
}

export interface EventReview {
  id: string;
  eventId: string;
  eventTitle: string;
  buyerName?: string;
  buyerEmail?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface DynamicVoucher {
  id?: string;
  eventId?: string;
  code: string;
  discountType: "flat" | "percent";
  discountValue: number;
  minPurchase: number;
  active: boolean;
}

export interface ActiveSponsor {
  brandName: string;
  tagline: string;
}
