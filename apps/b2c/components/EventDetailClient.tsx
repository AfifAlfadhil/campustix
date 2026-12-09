"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Link2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  Share2,
  Sparkles,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { PROMO_CODES } from "@/lib/mock-data";
import { AttendeeDraft, useB2C } from "@/lib/store";
import { formatIDR, formatIDRNumber } from "@/lib/format";
import { EventPosterArt } from "./BrandAssets";
import { QrCodeBox } from "./QrCodeBox";

const MAX_TICKETS_PER_ACCOUNT_EVENT = 5;

export function EventDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const { user, events, tickets, vouchers, points, purchaseTicket } = useB2C();
  const event = useMemo(() => events.find((e) => e.slug === slug), [events, slug]);

  const [selectedTierId, setSelectedTierId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [step, setStep] = useState<"form" | "payment" | "success">("form");
  const [copiedLink, setCopiedLink] = useState(false);

  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerWhatsapp, setBuyerWhatsapp] = useState("");
  const [attendees, setAttendees] = useState<AttendeeDraft[]>([
    { name: "", institution: "" },
  ]);
  const [activeAttendeeIdx, setActiveAttendeeIdx] = useState(0);
  const [formError, setFormError] = useState("");

  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState("");
  const [usePoints, setUsePoints] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<
    "QRIS" | "Virtual Account" | "E-Wallet"
  >("QRIS");
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [createdSummary, setCreatedSummary] = useState<
    Array<{ code: string; name: string }>
  >([]);

  useEffect(() => {
    if (!checkoutOpen || step !== "payment") return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [checkoutOpen, step]);

  if (!event) {
    return (
      <main className="mx-auto max-w-3xl px-4 sm:px-5 py-14 sm:py-16 text-center">
        <div className="nb-card bg-white p-8 sm:p-10 space-y-4">
          <h1 className="font-display text-xl sm:text-2xl font-extrabold uppercase">
            Event Tidak Ditemukan
          </h1>
          <Link
            href="/"
            className="nb-btn inline-flex items-center gap-2 bg-[#0044FF] px-5 py-2.5 font-display text-xs font-bold uppercase text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Katalog
          </Link>
        </div>
      </main>
    );
  }

  const defaultTier =
    event.tiers.find((t) => t.quota - t.sold > 0) ?? event.tiers[0];
  const activeTier =
    event.tiers.find((t) => t.id === selectedTierId) ?? defaultTier;
  const tierRemaining = Math.max(0, activeTier.quota - activeTier.sold);

  const ownedForEvent = tickets.filter((t) => t.eventId === event.id).length;
  const remainingAccountQuota = Math.max(
    0,
    MAX_TICKETS_PER_ACCOUNT_EVENT - ownedForEvent
  );
  const maxBuyable = Math.min(tierRemaining, remainingAccountQuota);
  const effectiveQty = maxBuyable > 0 ? Math.min(quantity, maxBuyable) : 1;

  const subtotal = activeTier.price * effectiveQty;
  const serviceFee = subtotal === 0 ? 0 : Math.max(2500, Math.round(subtotal * 0.015));

  const dynamicVoucher = appliedPromo
    ? vouchers.find(
        (v) =>
          v.active &&
          v.code.toUpperCase() === appliedPromo &&
          (!v.eventId || v.eventId === event.id)
      )
    : null;
  const builtInPromo = appliedPromo ? PROMO_CODES[appliedPromo] : null;

  let promoDiscount = 0;
  if (dynamicVoucher && subtotal >= dynamicVoucher.minPurchase) {
    promoDiscount =
      dynamicVoucher.discountType === "percent"
        ? Math.round((subtotal * dynamicVoucher.discountValue) / 100)
        : dynamicVoucher.discountValue;
  } else if (builtInPromo && subtotal >= builtInPromo.minPurchase) {
    promoDiscount = builtInPromo.discountFlat;
  }

  const maxPointValue = Math.min(points * 100, Math.floor(subtotal * 0.5));
  const pointsDiscount = usePoints && subtotal > 0 ? maxPointValue : 0;
  const pointsToRedeem = Math.floor(pointsDiscount / 100);

  const totalDiscount = promoDiscount + pointsDiscount;
  const grandTotal = Math.max(0, subtotal + serviceFee - totalDiscount);

  const handleCopyLink = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `https://campustix.id/events/${event.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const handleShareWhatsApp = () => {
    const shareUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `https://campustix.id/events/${event.slug}`;
    const minPrice = Math.min(...event.tiers.map((t) => t.price));
    const text = `Yuk ikutan *${event.title}* oleh ${event.organizerName}!\nTanggal: ${event.dateLabel}\nLokasi: ${event.location}\nTiket mulai ${formatIDR(minPrice)}\n\nDaftar cepat di CampusTix:\n${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleAskOrganizerWA = () => {
    const text = `Halo Panitia ${event.organizerName}, saya ingin bertanya mengenai acara *${event.title}* di CampusTix.`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleDownloadQRIS = async () => {
    try {
      const qrDataUrl = await QRCode.toDataURL(
        `CAMPUSTIX-QRIS-${event.id}-${grandTotal}`,
        { width: 320, margin: 2, color: { dark: "#111111", light: "#FFFFFF" } }
      );
      const canvas = document.createElement("canvas");
      canvas.width = 520;
      canvas.height = 680;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#F8F8F6";
      ctx.fillRect(0, 0, 520, 680);
      ctx.fillStyle = "#0044FF";
      ctx.fillRect(24, 24, 472, 92);
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, 472, 632);

      ctx.fillStyle = "#00E588";
      ctx.font = "bold 16px monospace";
      ctx.fillText("CAMPUSTIX QRIS PAYMENT", 48, 60);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText(event.title.slice(0, 34), 48, 94);

      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 100, 148, 320, 320);
        ctx.fillStyle = "#111111";
        ctx.font = "bold 16px monospace";
        ctx.textAlign = "center";
        ctx.fillText("TOTAL TAGIHAN", 260, 512);
        ctx.fillStyle = "#0044FF";
        ctx.font = "bold 36px monospace";
        ctx.fillText(formatIDRNumber(grandTotal), 260, 558);
        ctx.fillStyle = "#444444";
        ctx.font = "14px sans-serif";
        ctx.fillText("Unggah gambar ini di aplikasi m-banking / e-wallet kamu", 260, 604);
        ctx.fillText(`Sisa waktu bayar: ${formatTimer(secondsLeft)}`, 260, 628);

        const link = document.createElement("a");
        link.download = `QRIS-CampusTix-${event.slug}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
      };
      img.src = qrDataUrl;
    } catch {
      // ignore download error
    }
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const anyVoucher = vouchers.find((v) => v.active && v.code.toUpperCase() === code);
    if (anyVoucher && anyVoucher.eventId && anyVoucher.eventId !== event.id) {
      setPromoError("Kode voucher ini hanya berlaku untuk event lain.");
      setAppliedPromo(null);
      return;
    }
    const foundDynamic = anyVoucher;
    const foundBuiltIn = PROMO_CODES[code];
    if (!foundDynamic && !foundBuiltIn) {
      setPromoError("Kode tidak ditemukan untuk event ini.");
      setAppliedPromo(null);
      return;
    }
    const minReq = foundDynamic ? foundDynamic.minPurchase : foundBuiltIn.minPurchase;
    if (subtotal < minReq) {
      setPromoError(`Minimal pembelian ${formatIDRNumber(minReq)}.`);
      setAppliedPromo(null);
      return;
    }
    setPromoError("");
    setAppliedPromo(code);
  };

  const handleOpenCheckout = () => {
    if (maxBuyable <= 0) return;
    const count = effectiveQty;
    setBuyerEmail(user ? user.email : "");
    setBuyerWhatsapp(user ? user.whatsapp : "");

    const initialSlots: AttendeeDraft[] = Array.from({ length: count }, (_, idx) => {
      if (idx === 0 && user) {
        return { name: user.name, institution: user.institution };
      }
      return { name: "", institution: "" };
    });

    setAttendees(initialSlots);
    setActiveAttendeeIdx(0);
    setFormError("");
    setAppliedPromo(null);
    setPromoInput("");
    setPromoError("");
    setUsePoints(false);
    setStep("form");
    setSecondsLeft(600);
    setCheckoutOpen(true);
  };

  const updateAttendeeField = (
    idx: number,
    field: keyof AttendeeDraft,
    value: string
  ) => {
    setAttendees((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
    if (formError) setFormError("");
  };

  const handleCopyInstitutionToAll = () => {
    const baseInst = attendees[0]?.institution?.trim() || user?.institution || "";
    if (!baseInst) return;
    setAttendees((prev) =>
      prev.map((item, i) =>
        i === 0 || item.institution.trim() ? item : { ...item, institution: baseInst }
      )
    );
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const emailVal = user ? user.email : buyerEmail.trim();
    if (!emailVal || !buyerWhatsapp.trim()) {
      setFormError("Lengkapi email dan nomor WhatsApp pemesan.");
      return;
    }

    const missingIdx = attendees.findIndex((a) => !a.name.trim());
    if (missingIdx !== -1) {
      setActiveAttendeeIdx(missingIdx);
      setFormError(`Nama Peserta #${missingIdx + 1} belum diisi.`);
      return;
    }

    setFormError("");
    if (grandTotal === 0) {
      handleConfirmPayment();
      return;
    }
    setSecondsLeft(600);
    setStep("payment");
  };

  const handleConfirmPayment = () => {
    const primary = attendees[0] ?? { name: user?.name || "Peserta", institution: "" };
    const created = purchaseTicket({
      event,
      tierId: activeTier.id,
      quantity: effectiveQty,
      buyerName: primary.name.trim(),
      buyerEmail: user ? user.email : buyerEmail.trim(),
      buyerWhatsapp: buyerWhatsapp.trim(),
      buyerInstitution: primary.institution.trim(),
      attendees: attendees.map((a) => ({
        name: a.name.trim(),
        institution: a.institution.trim(),
      })),
      paymentMethod,
      discountAmount: totalDiscount,
      pointsUsed: pointsToRedeem,
      serviceFee,
    });
    setCreatedSummary(
      created.map((c) => ({ code: c.bookingCode, name: c.buyerName }))
    );
    setStep("success");
  };

  const activeAttendee = attendees[activeAttendeeIdx] ?? {
    name: "",
    institution: "",
  };
  const filledAttendeesCount = attendees.filter((a) => a.name.trim().length > 0).length;

  const buyButtonDisabled = maxBuyable === 0;
  const buyButtonLabel =
    tierRemaining === 0
      ? "Tiket Habis"
      : remainingAccountQuota === 0
        ? `Batas ${MAX_TICKETS_PER_ACCOUNT_EVENT} Tiket Tercapai`
        : "Beli Tiket";

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-8 py-6 sm:py-8 pb-24 lg:pb-14">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-display font-bold uppercase text-[#111111]/70 hover:text-[#0044FF]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          Kembali
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="nb-btn inline-flex items-center gap-1.5 bg-[#00E588] px-3 py-1.5 font-display text-xs font-extrabold uppercase text-[#111111]"
          >
            <Share2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
            Bagikan WA
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="nb-btn inline-flex items-center gap-1.5 bg-white px-3 py-1.5 font-display text-xs font-bold uppercase text-[#111111]"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={3} />
                Tersalin
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                Salin Link
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2-Column Detail Layout */}
      <div className="grid grid-cols-1 gap-7 lg:gap-9 lg:grid-cols-12 items-start">
        {/* LEFT: Event Content */}
        <article className="lg:col-span-7 min-w-0 nb-card bg-white overflow-hidden">
          <EventPosterArt event={event} />

          <div className="p-5 sm:p-7 space-y-6 min-w-0">
            <header className="space-y-3 min-w-0">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#111111]/65 min-w-0">
                <span className="break-words">{event.organizerName}</span>
                {event.organizerVerified && (
                  <BadgeCheck className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-[#111111] break-words">
                {event.title}
              </h1>

              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-[#111111]/75">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <Calendar className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                  <span className="break-words">
                    {event.dateLabel} • {event.timeLabel}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <MapPin className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                  <span className="break-words">{event.location}</span>
                </span>
              </div>
            </header>

            <hr className="border-t-2 border-[#111111]/10" />

            <section className="space-y-3 min-w-0">
              <h2 className="font-display text-base font-extrabold uppercase tracking-tight">
                Tentang Acara
              </h2>
              <p className="text-sm leading-relaxed text-[#111111]/80 break-words">
                {event.description}
              </p>

              {event.highlights.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {event.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-[#111111]/85">
                      <CheckCircle2
                        className="h-4 w-4 text-[#0044FF] shrink-0 mt-0.5"
                        strokeWidth={2.5}
                      />
                      <span className="break-words min-w-0">{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <hr className="border-t-2 border-[#111111]/10" />

            <section className="space-y-2.5 min-w-0">
              <h2 className="font-display text-base font-extrabold uppercase tracking-tight">
                Syarat & Ketentuan
              </h2>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm leading-relaxed text-[#111111]/75 break-words">
                {event.terms.map((term, idx) => (
                  <li key={idx}>{term}</li>
                ))}
              </ol>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleAskOrganizerWA}
                  className="inline-flex items-center gap-1.5 text-xs font-display font-bold uppercase text-[#0044FF] hover:underline cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  <span>Tanya Panitia via WA</span>
                </button>
              </div>
            </section>
          </div>
        </article>

        {/* RIGHT: Clean Sticky Ticket Picker */}
        <aside className="lg:col-span-5 min-w-0 lg:sticky lg:top-24">
          <div className="nb-card bg-white p-5 sm:p-6 space-y-5">
            <h2 className="font-display text-lg font-extrabold uppercase">Pilih Tiket</h2>

            <div className="space-y-2.5">
              {event.tiers.map((tier) => {
                const rem = Math.max(0, tier.quota - tier.sold);
                const selected = tier.id === activeTier.id;
                const soldOut = rem === 0;

                return (
                  <button
                    key={tier.id}
                    type="button"
                    disabled={soldOut}
                    onClick={() => {
                      setSelectedTierId(tier.id);
                      setQuantity(1);
                    }}
                    className={`w-full text-left rounded-xl border-2 border-[#111111] p-3.5 transition-all cursor-pointer ${
                      selected
                        ? "bg-[#0044FF]/6 shadow-[3px_3px_0px_#0044FF] border-[#0044FF]"
                        : "bg-[#F8F8F6] hover:bg-white"
                    } ${soldOut ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <p className="font-display text-sm font-bold text-[#111111] break-words">
                          {tier.name}
                        </p>
                        <p className="text-xs text-[#111111]/60 leading-snug break-words">
                          {tier.description}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-extrabold text-[#0044FF] shrink-0 tabular-nums">
                        {formatIDR(tier.price)}
                      </span>
                    </div>
                    <p className="mt-2 font-mono text-[11px] font-semibold text-[#111111]/55">
                      {soldOut ? "Habis" : `Tersisa ${rem}`}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="block text-sm font-bold text-[#111111]">Jumlah</span>
                <span className="block font-mono text-[11px] text-[#111111]/55">
                  {ownedForEvent > 0
                    ? `Sudah punya ${ownedForEvent}/${MAX_TICKETS_PER_ACCOUNT_EVENT}`
                    : `Maks. ${MAX_TICKETS_PER_ACCOUNT_EVENT} tiket/akun`}
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={effectiveQty <= 1 || buyButtonDisabled}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi"
                  className="nb-btn bg-white p-2 disabled:opacity-45"
                >
                  <Minus className="h-4 w-4" strokeWidth={2.5} />
                </button>
                <span className="w-6 text-center font-mono text-base font-extrabold">
                  {buyButtonDisabled ? 0 : effectiveQty}
                </span>
                <button
                  type="button"
                  disabled={effectiveQty >= maxBuyable || buyButtonDisabled}
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, maxBuyable), q + 1))
                  }
                  aria-label="Tambah"
                  className="nb-btn bg-white p-2 disabled:opacity-45"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                </button>
              </div>
            </div>

            <div className="border-t-2 border-[#111111]/12 pt-4 space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-[#111111]/65">Total</span>
                <span className="font-mono text-xl font-extrabold text-[#111111] tabular-nums">
                  {buyButtonDisabled ? "Rp0" : formatIDR(subtotal)}
                </span>
              </div>
              <button
                type="button"
                disabled={buyButtonDisabled}
                onClick={handleOpenCheckout}
                className="nb-btn w-full bg-[#00E588] py-3 font-display text-sm font-extrabold uppercase tracking-wide text-[#111111] disabled:opacity-50"
              >
                {buyButtonLabel}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#111111] bg-white px-4 py-3 lg:hidden no-print">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[#111111]/60 truncate">
              {activeTier.name} ({buyButtonDisabled ? 0 : effectiveQty}x)
            </p>
            <p className="font-mono text-base font-extrabold text-[#0044FF] truncate tabular-nums">
              {buyButtonDisabled ? "Rp0" : formatIDR(subtotal)}
            </p>
          </div>
          <button
            type="button"
            disabled={buyButtonDisabled}
            onClick={handleOpenCheckout}
            className="nb-btn shrink-0 bg-[#00E588] px-5 py-2.5 font-display text-xs font-extrabold uppercase text-[#111111] disabled:opacity-50"
          >
            {tierRemaining === 0
              ? "Habis"
              : remainingAccountQuota === 0
                ? "Batas 5 Tiket"
                : "Beli Tiket"}
          </button>
        </div>
      </div>

      {/* COMPACT CHECKOUT MODAL */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/70 p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="nb-card relative my-auto w-full max-w-lg bg-[#F8F8F6] overflow-hidden max-h-[84vh] flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b-2 border-[#111111] bg-white px-4 py-3 shrink-0">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-bold uppercase text-[#0044FF] truncate">
                  {step === "form"
                    ? `Langkah 1/2 • ${effectiveQty} Tiket`
                    : step === "payment"
                      ? "Langkah 2/2 • Pembayaran"
                      : "Pembayaran Berhasil"}
                </p>
                <h2 className="font-display text-sm font-extrabold text-[#111111] truncate">
                  {event.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Tutup"
                className="nb-btn shrink-0 bg-[#F8F8F6] p-1"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>

            <div className="overflow-y-auto p-3.5 sm:p-4 space-y-3">
              {step === "form" && (
                <form onSubmit={handleProceedToPayment} className="space-y-3">
                  {/* 1. Buyer Contact */}
                  <div className="nb-card-sm bg-white p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[11px] font-extrabold uppercase text-[#111111]/70">
                        Kontak Pemesan
                      </span>
                      {!user && (
                        <Link
                          href="/auth"
                          className="font-display text-[11px] font-extrabold uppercase text-[#0044FF] hover:underline shrink-0"
                        >
                          Masuk
                        </Link>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="min-w-0">
                        <label className="block text-[10px] font-bold uppercase text-[#111111]/60 mb-1">
                          Email *
                        </label>
                        <input
                          required
                          type="email"
                          value={user ? user.email : buyerEmail}
                          disabled={Boolean(user)}
                          onChange={(e) => setBuyerEmail(e.target.value)}
                          placeholder="nama@student.uns.ac.id"
                          className="nb-input w-full px-3 py-1.5 text-xs disabled:opacity-75 disabled:bg-[#00E588]/15"
                        />
                      </div>
                      <div className="min-w-0">
                        <label className="block text-[10px] font-bold uppercase text-[#111111]/60 mb-1">
                          WhatsApp *
                        </label>
                        <input
                          required
                          type="tel"
                          value={buyerWhatsapp}
                          onChange={(e) => setBuyerWhatsapp(e.target.value)}
                          placeholder="0812xxxxxxxx"
                          className="nb-input w-full px-3 py-1.5 font-mono text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 2. Per-Ticket Participant Details */}
                  <div className="nb-card-sm bg-white p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-extrabold uppercase text-[#111111]">
                        <Users className="h-3.5 w-3.5 text-[#0044FF] shrink-0" strokeWidth={2.5} />
                        Pemegang Tiket ({filledAttendeesCount}/{effectiveQty})
                      </span>
                      {effectiveQty > 1 && (
                        <button
                          type="button"
                          onClick={handleCopyInstitutionToAll}
                          className="font-mono text-[10px] font-bold text-[#0044FF] hover:underline cursor-pointer"
                        >
                          Samakan Instansi
                        </button>
                      )}
                    </div>

                    {effectiveQty > 1 && (
                      <div className="flex flex-wrap gap-1.5">
                        {attendees.map((att, idx) => {
                          const isFilled = att.name.trim().length > 0;
                          const isCurrent = idx === activeAttendeeIdx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActiveAttendeeIdx(idx)}
                              className={`inline-flex items-center gap-1 rounded-md border-2 px-2.5 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                                isCurrent
                                  ? "border-[#111111] bg-[#0044FF] text-white"
                                  : isFilled
                                    ? "border-[#111111] bg-[#00E588]/30 text-[#111111]"
                                    : "border-[#111111]/35 bg-[#F8F8F6] text-[#111111]/75"
                              }`}
                            >
                              {isFilled && <Check className="h-3 w-3 shrink-0" strokeWidth={3} />}
                              <span>Peserta {idx + 1}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="min-w-0">
                        <label className="block text-[10px] font-bold uppercase text-[#111111]/60 mb-1">
                          {effectiveQty > 1
                            ? `Nama Peserta #${activeAttendeeIdx + 1} *`
                            : "Nama Peserta *"}
                        </label>
                        <input
                          required
                          type="text"
                          value={activeAttendee.name}
                          onChange={(e) =>
                            updateAttendeeField(activeAttendeeIdx, "name", e.target.value)
                          }
                          placeholder={
                            activeAttendeeIdx === 0
                              ? "Nama untuk E-Tiket & Sertifikat"
                              : `Nama peserta #${activeAttendeeIdx + 1}`
                          }
                          className="nb-input w-full px-3 py-1.5 text-xs"
                        />
                      </div>
                      <div className="min-w-0">
                        <label className="block text-[10px] font-bold uppercase text-[#111111]/60 mb-1">
                          Instansi / Kampus
                        </label>
                        <input
                          type="text"
                          value={activeAttendee.institution}
                          onChange={(e) =>
                            updateAttendeeField(
                              activeAttendeeIdx,
                              "institution",
                              e.target.value
                            )
                          }
                          placeholder="UNS / UMS / SMA"
                          className="nb-input w-full px-3 py-1.5 text-xs"
                        />
                      </div>
                    </div>

                    {event.customFields.length > 0 && (
                      <div className="pt-1.5 border-t border-[#111111]/10 grid grid-cols-1 gap-2">
                        {event.customFields.map((field) => (
                          <div key={field.id}>
                            <label className="block text-[10px] font-bold uppercase text-[#111111]/60 mb-1 break-words">
                              {field.label} {field.required ? "*" : ""}
                            </label>
                            <input
                              required={field.required}
                              type="text"
                              value={customAnswers[field.id] || ""}
                              onChange={(e) =>
                                setCustomAnswers((prev) => ({
                                  ...prev,
                                  [field.id]: e.target.value,
                                }))
                              }
                              placeholder={field.placeholder}
                              className="nb-input w-full px-3 py-1.5 text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 3. Merged Compact Promo + Price Summary */}
                  <div className="nb-card-sm bg-white p-3 space-y-2.5">
                    {subtotal > 0 && (
                      <div className="space-y-2 pb-2.5 border-b border-[#111111]/12">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={promoInput}
                            onChange={(e) => setPromoInput(e.target.value)}
                            placeholder="Kode voucher / referral"
                            className="nb-input flex-1 min-w-0 px-3 py-1.5 font-mono text-xs uppercase"
                          />
                          <button
                            type="button"
                            onClick={handleApplyPromo}
                            className="nb-btn shrink-0 bg-[#111111] px-3.5 py-1.5 font-display text-[11px] font-bold uppercase text-white"
                          >
                            Pakai
                          </button>
                        </div>
                        {promoError && (
                          <p className="text-[11px] font-semibold text-[#FF3B30]">{promoError}</p>
                        )}
                        {appliedPromo && promoDiscount > 0 && (
                          <p className="font-mono text-[11px] font-bold text-[#0044FF]">
                            {appliedPromo} aktif (-{formatIDRNumber(promoDiscount)})
                          </p>
                        )}

                        {points > 0 && (
                          <label className="flex items-center justify-between gap-2 cursor-pointer">
                            <span className="flex items-center gap-1.5 text-[11px] font-semibold min-w-0">
                              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                              <span className="truncate">
                                Tukar {points} Poin (-{formatIDRNumber(maxPointValue)})
                              </span>
                            </span>
                            <input
                              type="checkbox"
                              checked={usePoints}
                              onChange={(e) => setUsePoints(e.target.checked)}
                              className="h-3.5 w-3.5 shrink-0 accent-[#0044FF]"
                            />
                          </label>
                        )}
                      </div>
                    )}

                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between gap-2 text-[#111111]/70">
                        <span className="truncate">
                          {effectiveQty}x {activeTier.name}
                        </span>
                        <span className="font-mono font-semibold text-[#111111] shrink-0 tabular-nums">
                          {formatIDR(subtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 text-[#111111]/70">
                        <span>Biaya layanan</span>
                        <span className="font-mono font-semibold text-[#111111] shrink-0 tabular-nums">
                          {serviceFee === 0 ? "Rp0" : formatIDRNumber(serviceFee)}
                        </span>
                      </div>
                      {totalDiscount > 0 && (
                        <div className="flex justify-between gap-2 text-[#0044FF]">
                          <span>Potongan</span>
                          <span className="font-mono font-bold shrink-0 tabular-nums">
                            -{formatIDRNumber(totalDiscount)}
                          </span>
                        </div>
                      )}
                      <div className="border-t border-[#111111]/15 pt-2 mt-1 flex items-baseline justify-between gap-2">
                        <span className="font-display text-xs font-extrabold uppercase">
                          Total Bayar
                        </span>
                        <span className="font-mono text-base sm:text-lg font-extrabold text-[#0044FF] shrink-0 tabular-nums">
                          {formatIDR(grandTotal)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {formError && (
                    <p className="rounded-lg border-2 border-[#111111] bg-[#FFE600] px-3 py-2 font-mono text-[11px] font-bold text-[#111111]">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="nb-btn w-full bg-[#00E588] py-3 font-display text-xs sm:text-sm font-extrabold uppercase text-[#111111]"
                  >
                    {grandTotal === 0 ? "Klaim Tiket Gratis" : "Lanjut ke Pembayaran"}
                  </button>
                </form>
              )}

              {step === "payment" && (
                <div className="space-y-3.5">
                  <div className="nb-card-sm bg-[#FFE600] px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-extrabold uppercase">
                      <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                      Batas Waktu
                    </span>
                    <span className="font-mono text-sm font-extrabold tabular-nums">
                      {formatTimer(secondsLeft)}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "QRIS", label: "QRIS", icon: QrCode },
                        { id: "Virtual Account", label: "VA Bank", icon: CreditCard },
                        { id: "E-Wallet", label: "E-Wallet", icon: Wallet },
                      ] as const
                    ).map((m) => {
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`nb-btn py-2 px-1.5 flex flex-col items-center gap-1 font-display text-[11px] font-bold uppercase ${
                            paymentMethod === m.id
                              ? "bg-[#0044FF] text-white"
                              : "bg-white text-[#111111]"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                          <span className="truncate max-w-full">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="nb-card-sm bg-white p-4 text-center space-y-3">
                    <div>
                      <p className="text-[11px] text-[#111111]/60">Total Tagihan</p>
                      <p className="font-mono text-xl sm:text-2xl font-extrabold text-[#0044FF] tabular-nums">
                        {formatIDRNumber(grandTotal)}
                      </p>
                    </div>

                    {paymentMethod === "QRIS" && (
                      <div className="flex flex-col items-center gap-2.5">
                        <QrCodeBox
                          value={`CAMPUSTIX-QRIS-${event.id}-${grandTotal}`}
                          size={164}
                        />
                        <button
                          type="button"
                          onClick={handleDownloadQRIS}
                          className="nb-btn inline-flex items-center gap-1.5 bg-[#F8F8F6] px-3.5 py-1.5 font-display text-[11px] font-bold uppercase text-[#111111]"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                          Unduh QRIS
                        </button>
                      </div>
                    )}

                    {paymentMethod === "Virtual Account" && (
                      <div className="rounded-lg border-2 border-[#111111] bg-[#F8F8F6] p-3 space-y-1">
                        <p className="text-[11px] text-[#111111]/65">Nomor Virtual Account</p>
                        <p className="font-mono text-base font-extrabold tracking-wider break-all">
                          8808 0812 3456 7890
                        </p>
                      </div>
                    )}

                    {paymentMethod === "E-Wallet" && (
                      <div className="grid grid-cols-2 gap-2">
                        {["GoPay", "OVO", "DANA", "ShopeePay"].map((w) => (
                          <div
                            key={w}
                            className="rounded-lg border-2 border-[#111111] bg-[#F8F8F6] py-2 font-display text-xs font-bold uppercase"
                          >
                            {w}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-1 flex flex-col-reverse sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={() => setStep("form")}
                        className="nb-btn bg-white px-4 py-2.5 font-display text-xs font-bold uppercase"
                      >
                        Kembali
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmPayment}
                        className="nb-btn flex-1 bg-[#00E588] py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
                      >
                        Bayar Lunas
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {step === "success" && (
                <div className="nb-card-sm bg-white p-5 text-center space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#111111] bg-[#00E588]">
                    <CheckCircle2 className="h-7 w-7 text-[#111111]" strokeWidth={2.5} />
                  </div>
                  <h3 className="font-display text-lg font-extrabold uppercase">
                    {createdSummary.length} E-Tiket QR Siap!
                  </h3>
                  <div className="space-y-1.5 text-left">
                    {createdSummary.map((item) => (
                      <div
                        key={item.code}
                        className="rounded-lg border-2 border-[#111111] bg-[#F8F8F6] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-bold truncate">{item.name}</span>
                        <span className="font-mono font-extrabold text-[#0044FF] shrink-0">
                          {item.code}
                        </span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutOpen(false);
                      router.push("/tickets");
                    }}
                    className="nb-btn w-full bg-[#00E588] py-3 font-display text-xs sm:text-sm font-extrabold uppercase text-[#111111]"
                  >
                    Buka Dompet Tiket
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
