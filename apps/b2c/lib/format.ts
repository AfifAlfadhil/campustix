import { EventItem, TicketRecord } from "./types";

export function formatIDR(amount: number): string {
  if (amount === 0) return "Gratis";
  return `Rp${Math.round(amount).toLocaleString("id-ID")}`;
}

export function formatIDRNumber(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString("id-ID")}`;
}

export function getLowestPrice(event: EventItem): number {
  if (!event.tiers.length) return 0;
  return Math.min(...event.tiers.map((t) => t.price));
}

export function getTotalQuota(event: EventItem): number {
  return event.tiers.reduce((sum, t) => sum + t.quota, 0);
}

export function getTotalSold(event: EventItem): number {
  return event.tiers.reduce((sum, t) => sum + t.sold, 0);
}

export function generateBookingCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CTIX-${num}`;
}

export function formatNowWIB(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `07 Des 2026, ${hh}:${mm} WIB`;
}

export function downloadICS(ticket: TicketRecord) {
  const cleanDate = ticket.eventDate.replace(/-/g, "");
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CampusTix//E-Ticket//ID",
    "BEGIN:VEVENT",
    `UID:${ticket.bookingCode}@campustix.id`,
    `DTSTART:${cleanDate}T090000`,
    `DTEND:${cleanDate}T150000`,
    `SUMMARY:${ticket.eventTitle} (${ticket.tierName})`,
    `LOCATION:${ticket.eventLocation}`,
    `DESCRIPTION:Kode Booking CampusTix: ${ticket.bookingCode}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${ticket.bookingCode}-${ticket.eventSlug}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
