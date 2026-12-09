import { AttendeeRecord, OrganizerEvent } from "./types";

export function formatIDR(amount: number): string {
  if (amount === 0) return "Gratis";
  return `Rp${Math.round(amount).toLocaleString("id-ID")}`;
}

export function formatIDRNumber(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString("id-ID")}`;
}

export function getTotalQuota(event: OrganizerEvent): number {
  return event.tiers.reduce((sum, t) => sum + t.quota, 0);
}

export function getTotalSold(event: OrganizerEvent): number {
  return event.tiers.reduce((sum, t) => sum + t.sold, 0);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
}

export function formatNowWIB(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `07 Des 2026, ${hh}:${mm} WIB`;
}

export function exportLPJExcel(
  eventTitle: string,
  attendees: AttendeeRecord[],
  platformFeePerTicket = 2000
) {
  const paid = attendees.filter((t) => t.status !== "Pending");
  const gross = paid.reduce((sum, t) => sum + t.price, 0);
  const feeTotal = paid.reduce(
    (sum, t) => sum + (t.price > 0 ? platformFeePerTicket : 0),
    0
  );
  const net = Math.max(0, gross - feeTotal);
  const checkedIn = attendees.filter((t) => t.status === "Sudah Check-in").length;

  const esc = (v: string) =>
    v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const rows = attendees
    .map(
      (t, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${esc(t.bookingCode)}</td>
        <td>${esc(t.buyerName)}</td>
        <td>${esc(t.buyerEmail)}</td>
        <td>${esc(t.buyerWhatsapp)}</td>
        <td>${esc(t.buyerInstitution || "-")}</td>
        <td>${esc(t.tierName)}</td>
        <td>${t.price}</td>
        <td>${t.price > 0 && t.status !== "Pending" ? platformFeePerTicket : 0}</td>
        <td>${esc(t.paymentMethod)}</td>
        <td>${esc(t.status)}</td>
        <td>${esc(t.checkedInAt || "-")}</td>
      </tr>`
    )
    .join("");

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8" />
        <style>
          table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 11pt; }
          th, td { border: 1px solid #111111; padding: 6px 8px; text-align: left; }
          th { background-color: #0044FF; color: #FFFFFF; font-weight: bold; }
          .sum { background-color: #00E588; color: #111111; font-weight: bold; }
        </style>
      </head>
      <body>
        <h2>LAPORAN PERTANGGUNGJAWABAN (LPJ) — CAMPUSTIX STUDIO</h2>
        <p><strong>Event:</strong> ${esc(eventTitle)}</p>
        <p><strong>Waktu Ekspor:</strong> ${esc(formatNowWIB())}</p>
        <br/>
        <table>
          <tr><th colspan="2" class="sum">REKAPITULASI KEUANGAN & KEHADIRAN</th></tr>
          <tr><td>Total Peserta Terdaftar</td><td>${attendees.length}</td></tr>
          <tr><td>Peserta Lunas</td><td>${paid.length}</td></tr>
          <tr><td>Peserta Sudah Check-in</td><td>${checkedIn}</td></tr>
          <tr><td>Pendapatan Kotor (Rp)</td><td>${gross}</td></tr>
          <tr><td>Platform Fee Rp2.000/tiket (Rp)</td><td>${feeTotal}</td></tr>
          <tr><td><strong>Pendapatan Bersih Panitia (Rp)</strong></td><td><strong>${net}</strong></td></tr>
        </table>
        <br/>
        <table>
          <thead>
            <tr>
              <th>No</th><th>Kode</th><th>Nama</th><th>Email</th><th>WhatsApp</th>
              <th>Instansi</th><th>Kategori</th><th>Harga</th><th>Platform Fee</th>
              <th>Metode</th><th>Status</th><th>Waktu Check-in</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `LPJ-CampusTix-${slugify(eventTitle)}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
