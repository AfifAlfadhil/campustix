"use client";

import React, { useState } from "react";
import QRCode from "qrcode";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  Printer,
  User,
} from "lucide-react";
import { TicketRecord } from "@/lib/types";
import { downloadICS, formatIDR } from "@/lib/format";
import { QrCodeBox } from "./QrCodeBox";

export function TicketCard({
  ticket,
  compactInGroup = false,
}: {
  ticket: TicketRecord;
  /** When nested inside an Event Folder Card, hides redundant event title/date/location */
  compactInGroup?: boolean;
}) {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPNG = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 440;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#F8F8F6";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#111111";
      ctx.fillRect(34, 34, 900, 376);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(26, 26, 900, 376);
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 5;
      ctx.strokeRect(26, 26, 900, 376);

      ctx.fillStyle = "#0044FF";
      ctx.fillRect(28, 28, 610, 82);
      ctx.fillStyle = "#00E588";
      ctx.fillRect(28, 104, 610, 6);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText("CAMPUSTIX E-TICKET", 54, 76);

      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(640, 34);
      ctx.lineTo(640, 396);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#111111";
      ctx.font = "bold 26px sans-serif";
      const title =
        ticket.eventTitle.length > 36
          ? ticket.eventTitle.slice(0, 36) + "..."
          : ticket.eventTitle;
      ctx.fillText(title, 54, 166);

      ctx.fillStyle = "#0044FF";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(`${ticket.tierName} • ${formatIDR(ticket.price)}`, 54, 204);

      ctx.fillStyle = "#111111";
      ctx.font = "17px sans-serif";
      ctx.fillText(`${ticket.eventDateLabel} (${ticket.eventTimeLabel})`, 54, 250);
      ctx.fillText(ticket.eventLocation, 54, 282);
      ctx.fillText(`Peserta: ${ticket.buyerName}`, 54, 330);

      const qrDataUrl = await QRCode.toDataURL(ticket.bookingCode, {
        width: 240,
        margin: 1,
        color: { dark: "#111111", light: "#FFFFFF" },
      });

      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 678, 68, 210, 210);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = qrDataUrl;
      });

      ctx.fillStyle = "#111111";
      ctx.font = "bold 24px monospace";
      ctx.textAlign = "center";
      ctx.fillText(ticket.bookingCode, 783, 320);

      const link = document.createElement("a");
      link.download = `ETicket-${ticket.bookingCode}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  const isCheckedIn = ticket.status === "Sudah Check-in";

  return (
    <article className="relative rounded-xl border-2 border-[#111111] bg-white overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_215px]">
        {/* Main Ticket Info */}
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0">
          {compactInGroup ? (
            /* Streamlined View inside Event Group (no duplicated event title/date/location) */
            <div className="space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#0044FF] break-words">
                  {ticket.tierName} • {formatIDR(ticket.price)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 shrink-0 rounded-md border-2 border-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    isCheckedIn
                      ? "bg-[#00E588] text-[#111111]"
                      : "bg-[#0044FF] text-white"
                  }`}
                >
                  {isCheckedIn && <CheckCircle2 className="h-3 w-3 shrink-0" strokeWidth={2.5} />}
                  {isCheckedIn ? "Sudah Check-in" : "Aktif"}
                </span>
              </div>

              <div className="space-y-1 min-w-0">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase text-[#111111]/55">
                  <User className="h-3.5 w-3.5 text-[#0044FF] shrink-0" strokeWidth={2.5} />
                  Pemegang Tiket
                </p>
                <h3 className="font-display text-lg sm:text-xl font-extrabold leading-snug text-[#111111] break-words">
                  {ticket.buyerName}
                </h3>
                {ticket.buyerInstitution && (
                  <p className="text-xs text-[#111111]/65 break-words">
                    {ticket.buyerInstitution}
                  </p>
                )}
              </div>

              <p className="inline-flex items-center gap-1.5 text-xs text-[#111111]/65">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                <span>{ticket.eventTimeLabel}</span>
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#111111]/65 break-words min-w-0">
                  {ticket.organizerName}
                </span>
                <span
                  className={`inline-flex items-center gap-1 shrink-0 rounded-md border-2 border-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    isCheckedIn
                      ? "bg-[#00E588] text-[#111111]"
                      : "bg-[#0044FF] text-white"
                  }`}
                >
                  {isCheckedIn && <CheckCircle2 className="h-3 w-3 shrink-0" strokeWidth={2.5} />}
                  {isCheckedIn ? "Sudah Check-in" : "Aktif"}
                </span>
              </div>

              <div className="min-w-0">
                <h3 className="font-display text-lg font-bold leading-snug text-[#111111] break-words">
                  {ticket.eventTitle}
                </h3>
                <p className="mt-0.5 font-mono text-xs font-bold text-[#0044FF] break-words">
                  {ticket.tierName} • {formatIDR(ticket.price)}
                </p>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#111111]/70">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                  {ticket.eventDateLabel} ({ticket.eventTimeLabel})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                  {ticket.eventLocation}
                </span>
              </div>

              <p className="text-xs text-[#111111]/65 break-words">
                Pemegang: <strong className="text-[#111111]">{ticket.buyerName}</strong>
                {ticket.buyerInstitution ? ` • ${ticket.buyerInstitution}` : ""}
              </p>
            </div>
          )}

          {/* Clean Compact Actions */}
          <div className="flex flex-wrap gap-2 pt-2.5 border-t border-[#111111]/12 no-print">
            <button
              type="button"
              onClick={handleDownloadPNG}
              disabled={downloading}
              className="nb-btn inline-flex items-center gap-1.5 bg-[#00E588] px-3.5 py-1.5 font-display text-xs font-bold uppercase text-[#111111]"
            >
              <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
              {downloading ? "Membuat..." : "Unduh PNG"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="nb-btn inline-flex items-center gap-1.5 bg-white px-3.5 py-1.5 font-display text-xs font-bold uppercase text-[#111111]"
            >
              <Printer className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
              PDF
            </button>
            <button
              type="button"
              onClick={() => downloadICS(ticket)}
              className="nb-btn inline-flex items-center gap-1.5 bg-[#F8F8F6] px-3.5 py-1.5 font-display text-xs font-bold uppercase text-[#111111]"
            >
              <CalendarPlus className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
              Kalender
            </button>
          </div>
        </div>

        {/* Clean QR Stub */}
        <div className="border-t-2 md:border-t-0 md:border-l-2 border-dashed border-[#111111] bg-[#F8F8F6] p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2 min-w-0">
          <QrCodeBox value={ticket.bookingCode} size={128} />
          <p className="font-mono text-sm font-extrabold tracking-widest text-[#111111] break-all max-w-full">
            {ticket.bookingCode}
          </p>
        </div>
      </div>
    </article>
  );
}
