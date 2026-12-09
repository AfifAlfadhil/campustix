"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Calendar,
  Crown,
  Eye,
  Footprints,
  GraduationCap,
  ImagePlus,
  Lock,
  MapPin,
  Music,
  Plus,
  QrCode,
  Rocket,
  ShieldCheck,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { useB2B } from "@/lib/store";
import { formatIDR, formatIDRNumber, slugify } from "@/lib/format";
import {
  CustomFormField,
  EventCategory,
  OrganizerEvent,
  OrganizerType,
  TicketTier,
} from "@/lib/types";

const CATEGORIES: EventCategory[] = [
  "Seminar & Workshop",
  "Lomba",
  "Tryout",
  "Konser & Festival",
  "Fun Run",
];

const THEMES: Array<{
  id: OrganizerEvent["posterTheme"];
  label: string;
  bg: string;
  shape: string;
  iconBg: string;
  iconColor: string;
  dot: string;
}> = [
  {
    id: "cobalt",
    label: "Cobalt",
    bg: "bg-[#0044FF]",
    shape: "#00E588",
    iconBg: "bg-white",
    iconColor: "text-[#0044FF]",
    dot: "#FFFFFF24",
  },
  {
    id: "mint",
    label: "Mint",
    bg: "bg-[#00E588]",
    shape: "#0044FF",
    iconBg: "bg-white",
    iconColor: "text-[#111111]",
    dot: "#11111118",
  },
  {
    id: "ink",
    label: "Black",
    bg: "bg-[#111111]",
    shape: "#00E588",
    iconBg: "bg-[#00E588]",
    iconColor: "text-[#111111]",
    dot: "#00E58822",
  },
  {
    id: "acid",
    label: "Yellow",
    bg: "bg-[#FFE600]",
    shape: "#0044FF",
    iconBg: "bg-white",
    iconColor: "text-[#111111]",
    dot: "#11111118",
  },
  {
    id: "sunset",
    label: "Sunset",
    bg: "bg-[#FF5E3A]",
    shape: "#FFE600",
    iconBg: "bg-white",
    iconColor: "text-[#111111]",
    dot: "#1111111C",
  },
  {
    id: "violet",
    label: "Violet",
    bg: "bg-[#5B2EFF]",
    shape: "#00E588",
    iconBg: "bg-white",
    iconColor: "text-[#5B2EFF]",
    dot: "#FFFFFF22",
  },
];

function PreviewCategoryIcon({
  category,
  className,
}: {
  category: EventCategory;
  className?: string;
}) {
  switch (category) {
    case "Konser & Festival":
      return <Music className={className} strokeWidth={2.25} />;
    case "Seminar & Workshop":
      return <GraduationCap className={className} strokeWidth={2.25} />;
    case "Lomba":
      return <Trophy className={className} strokeWidth={2.25} />;
    case "Tryout":
      return <BookOpen className={className} strokeWidth={2.25} />;
    case "Fun Run":
      return <Footprints className={className} strokeWidth={2.25} />;
  }
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak didukung"));
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function CreateEventPage() {
  const router = useRouter();
  const { account, createEvent } = useB2B();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  // Organizer type automatically follows the registered B2B account (no duplicate choice)
  const organizerType: OrganizerType = account?.organizerType ?? "Kampus Terverifikasi";
  const isCampusVerified =
    organizerType === "Kampus Terverifikasi" && account?.verificationStatus === "Terverifikasi";
  const isCampusPending =
    organizerType === "Kampus Terverifikasi" &&
    account?.verificationStatus === "Menunggu Verifikasi";

  // Step 1
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<EventCategory>("Seminar & Workshop");
  const [organizerNameDraft, setOrganizerNameDraft] = useState<string | null>(null);
  const organizerName = organizerNameDraft ?? (account?.organizationName || "BEM UNS Surakarta");
  const [date, setDate] = useState("2026-12-28");
  const [timeLabel, setTimeLabel] = useState("09:00 – 14:00 WIB");
  const [location, setLocation] = useState("Auditorium G.P.H. Haryo Mataram UNS");
  const [posterTheme, setPosterTheme] = useState<OrganizerEvent["posterTheme"]>("cobalt");
  const [posterImage, setPosterImage] = useState<string>("");
  const [posterImageName, setPosterImageName] = useState<string>("");
  const [posterError, setPosterError] = useState<string>("");
  const [description, setDescription] = useState("");

  // Step 2
  const [tiers, setTiers] = useState<TicketTier[]>([
    {
      id: "t-1",
      name: "Presale Mahasiswa",
      description: "Akses acara + E-Sertifikat",
      price: 25000,
      quota: 150,
      sold: 0,
      salesStart: "2026-12-07",
      salesEnd: "2026-12-27",
    },
  ]);

  // Step 3
  const [customFields, setCustomFields] = useState<CustomFormField[]>([
    { id: "cf-1", label: "NIM / Asal Sekolah", required: true },
  ]);
  const [newField, setNewField] = useState("");
  const [addonFeatured, setAddonFeatured] = useState(false);
  const [addonPremium, setAddonPremium] = useState(false);
  const [watermarkFree, setWatermarkFree] = useState(true);

  const hasPremiumForEvent = addonPremium;

  const formattedDateLabel = useMemo(() => {
    const parsedDate = new Date(`${date}T00:00:00`);
    if (isNaN(parsedDate.getTime())) return date || "Jadwal menyusul";
    return parsedDate.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }, [date]);

  const lowestTierPrice = useMemo(() => {
    if (tiers.length === 0) return 0;
    return Math.min(...tiers.map((t) => Math.max(0, Number(t.price) || 0)));
  }, [tiers]);

  const sim = useMemo(() => {
    const totalQuota = tiers.reduce((s, t) => s + Number(t.quota || 0), 0);
    const paidQuota = tiers.reduce(
      (s, t) => s + (Number(t.price) > 0 ? Number(t.quota || 0) : 0),
      0
    );
    const maxGross = tiers.reduce(
      (s, t) => s + Number(t.price || 0) * Number(t.quota || 0),
      0
    );
    const platformFee = paidQuota * 2000;
    const listingFee = organizerType === "Kampus Terverifikasi" ? 0 : 150000;
    const addonCost = (addonFeatured ? 250000 : 0) + (addonPremium ? 250000 : 0);
    const upfrontDue = listingFee + addonCost;
    return {
      totalQuota,
      paidQuota,
      maxGross,
      platformFee,
      listingFee,
      addonCost,
      upfrontDue,
      estimatedNet: Math.max(0, maxGross - platformFee - upfrontDue),
    };
  }, [tiers, organizerType, addonFeatured, addonPremium]);

  const activeTheme = THEMES.find((t) => t.id === posterTheme) ?? THEMES[0];

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPosterError("File harus berupa gambar (JPG, PNG, atau WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPosterError("Ukuran gambar maksimal 5 MB.");
      return;
    }
    try {
      setPosterError("");
      const dataUrl = await compressImageToDataUrl(file);
      setPosterImage(dataUrl);
      setPosterImageName(file.name);
    } catch {
      setPosterError("Gagal memproses gambar. Coba gambar lain.");
    }
  };

  const addTier = () => {
    setTiers((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        name: `Reguler ${prev.length + 1}`,
        description: "Akses penuh acara",
        price: 40000,
        quota: 100,
        sold: 0,
        salesStart: "2026-12-07",
        salesEnd: date,
      },
    ]);
  };

  const finalizePublish = () => {
    const finalTitle = title.trim() || "Event Kampus Baru Surakarta";

    createEvent({
      id: `evt-${Date.now()}`,
      slug: `${slugify(finalTitle)}-${Date.now().toString().slice(-4)}`,
      title: finalTitle,
      category,
      featured: addonFeatured,
      isPremium: hasPremiumForEvent,
      organizerName: organizerName.trim() || account?.organizationName || "Panitia Kampus",
      organizerEmail: account?.email,
      organizerType,
      date,
      dateLabel: formattedDateLabel,
      timeLabel,
      location: location.trim() || "Surakarta",
      posterTheme,
      posterImage: posterImage || undefined,
      description: description.trim() || "Acara kampus resmi melalui CampusTix.",
      tiers: tiers.map((t) => ({
        ...t,
        price: Math.max(0, Number(t.price) || 0),
        quota: Math.max(1, Number(t.quota) || 1),
        sold: 0,
      })),
      customFields: hasPremiumForEvent ? customFields : [],
      addons: {
        featuredPromote: addonFeatured,
        premiumPackage: hasPremiumForEvent,
        watermarkFree: hasPremiumForEvent && watermarkFree,
      },
    });
    setInvoiceModalOpen(false);
    router.push("/");
  };

  const handlePublishClick = () => {
    if (sim.upfrontDue > 0) {
      setInvoiceModalOpen(true);
      return;
    }
    finalizePublish();
  };

  if (!account) {
    return (
      <main className="mx-auto max-w-xl py-12">
        <div className="nb-card bg-white p-6 sm:p-8 text-center space-y-4">
          <h1 className="font-display text-xl sm:text-2xl font-extrabold uppercase">
            Masuk Akun Penyelenggara
          </h1>
          <p className="text-sm text-[#111111]/70">
            Silakan masuk ke akun organisasi atau EO sebelum membuat event baru.
          </p>
          <Link
            href="/auth"
            className="nb-btn inline-block bg-[#00E588] px-6 py-3 font-display text-xs font-extrabold uppercase text-[#111111]"
          >
            Masuk Studio
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight break-words">
            Buat Event Baru
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { n: 1 as const, label: "1. Info" },
              { n: 2 as const, label: "2. Tiket" },
              { n: 3 as const, label: "3. Add-on" },
            ] as const
          ).map((s) => (
            <button
              key={s.n}
              type="button"
              onClick={() => setStep(s.n)}
              className={`px-3 sm:px-3.5 py-2 font-display text-xs font-bold uppercase ${
                step === s.n
                  ? "nb-pill-active bg-[#0044FF] text-white"
                  : step > s.n
                    ? "nb-pill bg-[#00E588] text-[#111111]"
                    : "nb-pill bg-white text-[#111111]/60"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
        <div className="lg:col-span-7 xl:col-span-8 min-w-0">
          {/* STEP 1 */}
          {step === 1 && (
            <section className="nb-card bg-white p-5 sm:p-7 space-y-5">
              {/* Read-only Organizer Tier Strip (inherited from B2B Account) */}
              <div
                className={`rounded-xl border-2 border-[#111111] px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${
                  isCampusVerified
                    ? "bg-[#00E588]/20"
                    : isCampusPending
                      ? "bg-[#FFE600]/35"
                      : "bg-[#F8F8F6]"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {organizerType === "Kampus Terverifikasi" ? (
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                  ) : (
                    <BadgeCheck className="h-4 w-4 shrink-0 text-[#111111]" strokeWidth={2.5} />
                  )}
                  <span className="font-display text-xs font-extrabold uppercase truncate">
                    {isCampusPending
                      ? "Organisasi Kampus • Menunggu Verifikasi SK/KTM"
                      : organizerType}
                  </span>
                </div>
                <span className="font-mono text-[11px] font-extrabold text-[#0044FF] shrink-0">
                  {sim.listingFee === 0 ? "Listing Gratis" : "Listing Rp150.000"}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5">
                    Nama Event *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Solo Tech Talks 2026"
                    className="nb-input w-full px-3.5 py-2.5 text-sm font-semibold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="min-w-0">
                    <label className="block text-xs font-bold uppercase mb-1.5">Kategori</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as EventCategory)}
                      className="nb-input w-full px-3.5 py-2.5 text-sm"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-bold uppercase mb-1.5">
                      Nama Penyelenggara
                    </label>
                    <input
                      type="text"
                      value={organizerName}
                      onChange={(e) => setOrganizerNameDraft(e.target.value)}
                      className="nb-input w-full px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="min-w-0">
                    <label className="block text-xs font-bold uppercase mb-1.5">Tanggal</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="nb-input w-full px-3.5 py-2.5 font-mono text-sm"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-bold uppercase mb-1.5">Waktu</label>
                    <input
                      type="text"
                      value={timeLabel}
                      onChange={(e) => setTimeLabel(e.target.value)}
                      className="nb-input w-full px-3.5 py-2.5 font-mono text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5">Lokasi</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="nb-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                {/* Custom Uploaded Poster Background */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-bold uppercase">
                      Poster / Banner (Opsional)
                    </label>
                    {posterImage && (
                      <button
                        type="button"
                        onClick={() => {
                          setPosterImage("");
                          setPosterImageName("");
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#FF3B30] hover:underline cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePosterUpload}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full rounded-xl border-2 border-dashed border-[#111111] bg-[#F8F8F6] hover:bg-[#00E588]/15 px-4 py-3.5 flex flex-col sm:flex-row items-center justify-center gap-3 transition-colors cursor-pointer overflow-hidden"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-white">
                      <ImagePlus className="h-4 w-4 text-[#0044FF]" strokeWidth={2.5} />
                    </div>
                    <div className="min-w-0 flex-1 text-center sm:text-left">
                      <p className="font-display text-xs font-extrabold uppercase text-[#111111] break-all sm:truncate">
                        {posterImageName
                          ? `Terunggah: ${posterImageName}`
                          : "Unggah Poster (JPG, PNG, WebP)"}
                      </p>
                      <p className="text-[11px] text-[#111111]/60 mt-0.5">
                        Rasio 16:10 • Maks. 5 MB
                      </p>
                    </div>
                  </button>

                  {posterError && (
                    <p className="text-xs font-semibold text-[#FF3B30]">{posterError}</p>
                  )}
                </div>

                {/* Preset Color Theme Fallback */}
                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5">
                    {posterImage ? "Warna Cadangan" : "Warna Poster"}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPosterTheme(t.id)}
                        className={`inline-flex items-center gap-2 rounded-lg border-2 border-[#111111] px-3 py-1.5 text-xs font-bold cursor-pointer ${
                          posterTheme === t.id ? "bg-[#111111] text-white" : "bg-white"
                        }`}
                      >
                        <span className={`h-3 w-3 rounded-xs border border-[#111111] ${t.bg}`} />
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1.5">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Jelaskan detail kegiatan, pembicara, atau benefit peserta..."
                    className="nb-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="nb-btn inline-flex items-center gap-2 bg-[#00E588] px-6 py-3 font-display text-xs font-extrabold uppercase"
                >
                  Lanjut ke Tiket
                  <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                </button>
              </div>
            </section>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <section className="nb-card bg-white p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-base sm:text-lg font-extrabold uppercase">
                  Kategori Tiket & Kuota
                </h2>
                <button
                  type="button"
                  onClick={addTier}
                  className="nb-btn inline-flex items-center gap-1.5 bg-[#00E588] px-3.5 py-2 font-display text-xs font-extrabold uppercase shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={3} />
                  Tambah Tiket
                </button>
              </div>

              <div className="space-y-4">
                {tiers.map((tier, idx) => (
                  <div
                    key={tier.id}
                    className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-4 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#0044FF]">
                        TIKET #{idx + 1}
                      </span>
                      {tiers.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setTiers((prev) => prev.filter((x) => x.id !== tier.id))
                          }
                          className="text-xs font-bold text-[#FF3B30] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="min-w-0">
                        <label className="block text-xs font-bold uppercase mb-1">Nama</label>
                        <input
                          type="text"
                          value={tier.name}
                          onChange={(e) =>
                            setTiers((prev) =>
                              prev.map((x) =>
                                x.id === tier.id ? { ...x, name: e.target.value } : x
                              )
                            )
                          }
                          className="nb-input w-full px-3 py-2 text-sm font-semibold"
                        />
                      </div>
                      <div className="min-w-0">
                        <label className="block text-xs font-bold uppercase mb-1">
                          Harga (0 = Gratis)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={5000}
                          value={tier.price}
                          onChange={(e) =>
                            setTiers((prev) =>
                              prev.map((x) =>
                                x.id === tier.id
                                  ? { ...x, price: Number(e.target.value) }
                                  : x
                              )
                            )
                          }
                          className="nb-input w-full px-3 py-2 font-mono text-sm font-bold"
                        />
                      </div>
                      <div className="min-w-0">
                        <label className="block text-xs font-bold uppercase mb-1">Kuota</label>
                        <input
                          type="number"
                          min={1}
                          value={tier.quota}
                          onChange={(e) =>
                            setTiers((prev) =>
                              prev.map((x) =>
                                x.id === tier.id
                                  ? { ...x, quota: Number(e.target.value) }
                                  : x
                              )
                            )
                          }
                          className="nb-input w-full px-3 py-2 font-mono text-sm font-bold"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="nb-btn bg-white px-5 py-3 font-display text-xs font-bold uppercase"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="nb-btn inline-flex items-center gap-2 bg-[#00E588] px-6 py-3 font-display text-xs font-extrabold uppercase"
                >
                  Lanjut ke Add-on
                  <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                </button>
              </div>
            </section>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <section className="nb-card bg-white p-5 sm:p-7 space-y-6">
              {/* Per-Event Paywalled Premium Custom Form & Branding */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-extrabold uppercase">
                    Custom Form & Branding
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border-2 border-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
                      hasPremiumForEvent
                        ? "bg-[#00E588] text-[#111111]"
                        : "bg-[#FFE600] text-[#111111]"
                    }`}
                  >
                    {hasPremiumForEvent ? (
                      <>
                        <Crown className="h-3 w-3 shrink-0" /> Premium Aktif
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3 shrink-0" /> Paket Premium
                      </>
                    )}
                  </span>
                </div>

                {!hasPremiumForEvent ? (
                  <div className="rounded-xl border-2 border-dashed border-[#111111] bg-[#F8F8F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="font-display text-sm font-extrabold">
                        Buka Tools Premium (+Rp250.000)
                      </p>
                      <p className="text-xs text-[#111111]/65">
                        Custom Form, Voucher/Referral, Broadcast WA/Email, Multi-Admin & tanpa watermark.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAddonPremium(true)}
                      className="nb-btn shrink-0 bg-[#111111] px-4 py-2 font-display text-xs font-extrabold uppercase text-[#00E588]"
                    >
                      Aktifkan
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      {customFields.map((cf) => (
                        <div
                          key={cf.id}
                          className="rounded-lg border-2 border-[#111111] bg-[#F8F8F6] px-4 py-2.5 flex items-center justify-between gap-2 text-sm"
                        >
                          <span className="font-semibold min-w-0 break-words">{cf.label}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setCustomFields((prev) => prev.filter((x) => x.id !== cf.id))
                            }
                            className="text-xs font-bold text-[#FF3B30] cursor-pointer shrink-0"
                          >
                            Hapus
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={newField}
                        onChange={(e) => setNewField(e.target.value)}
                        placeholder="Contoh: Ukuran Kaos atau Link Karya"
                        className="nb-input flex-1 px-3.5 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newField.trim()) return;
                          setCustomFields((prev) => [
                            ...prev,
                            { id: `cf-${Date.now()}`, label: newField.trim(), required: false },
                          ]);
                          setNewField("");
                        }}
                        className="nb-btn bg-[#111111] px-4 py-2 font-display text-xs font-bold uppercase text-white shrink-0"
                      >
                        Tambah
                      </button>
                    </div>

                    <label className="flex items-center justify-between gap-3 rounded-lg border-2 border-[#111111] bg-[#00E588]/20 px-4 py-2.5 text-xs font-bold cursor-pointer">
                      <span className="min-w-0 break-words">
                        E-Tiket & E-Sertifikat Tanpa Watermark
                      </span>
                      <input
                        type="checkbox"
                        checked={watermarkFree}
                        onChange={(e) => setWatermarkFree(e.target.checked)}
                        className="h-4 w-4 shrink-0 accent-[#0044FF]"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="border-t border-[#111111]/12 pt-5 space-y-3">
                <h3 className="font-display text-sm font-extrabold uppercase">
                  Add-on Event (Opsional)
                </h3>

                <label className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-3.5 cursor-pointer">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold break-words">
                      Featured Event & Paid Promote
                    </p>
                    <p className="font-mono text-xs text-[#0044FF] mt-0.5">+Rp250.000</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={addonFeatured}
                    onChange={(e) => setAddonFeatured(e.target.checked)}
                    className="h-5 w-5 shrink-0 accent-[#0044FF]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-3.5 cursor-pointer">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold break-words">
                      Paket Premium Event
                    </p>
                    <p className="font-mono text-xs text-[#0044FF] mt-0.5">+Rp250.000</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={addonPremium}
                    onChange={(e) => setAddonPremium(e.target.checked)}
                    className="h-5 w-5 shrink-0 accent-[#0044FF]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="nb-btn bg-white px-5 py-3 font-display text-xs font-bold uppercase"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handlePublishClick}
                  className="nb-btn inline-flex items-center justify-center gap-2 bg-[#00E588] px-5 sm:px-6 py-3 font-display text-xs sm:text-sm font-extrabold uppercase text-[#111111] text-center"
                >
                  <Rocket className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  <span>
                    {sim.upfrontDue > 0
                      ? `Bayar (${formatIDRNumber(sim.upfrontDue)})`
                      : "Publikasikan Event"}
                  </span>
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Right: LIVE PREVIEW + Simulasi Biaya */}
        <aside className="lg:col-span-5 xl:col-span-4 min-w-0 lg:sticky lg:top-8 space-y-5">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold uppercase text-[#111111]">
              <Eye className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
              Live Preview
            </span>

            <article className="flex flex-col overflow-hidden bg-white nb-card">
              <div
                className={`relative w-full aspect-[16/10] ${activeTheme.bg} overflow-hidden border-b-2 border-[#111111] flex items-center justify-center select-none`}
                style={
                  posterImage
                    ? undefined
                    : {
                        backgroundImage: `radial-gradient(${activeTheme.dot} 1.5px, transparent 1.5px)`,
                        backgroundSize: "18px 18px",
                      }
                }
              >
                {posterImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={posterImage}
                      alt={title || "Preview poster event"}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/45 via-transparent to-[#111111]/20" />
                  </>
                ) : (
                  <>
                    <div
                      className="pointer-events-none absolute -right-10 -bottom-10 h-32 w-32 rounded-full border-2 border-[#111111]"
                      style={{ backgroundColor: activeTheme.shape }}
                    />
                    <div className="pointer-events-none absolute -left-6 -top-6 h-16 w-16 rotate-12 rounded-xl border-2 border-[#111111] bg-white/15" />
                    <div
                      className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#111111] shadow-[4px_4px_0px_#111111] ${activeTheme.iconBg} ${activeTheme.iconColor}`}
                    >
                      <PreviewCategoryIcon category={category} className="h-6 w-6" />
                    </div>
                  </>
                )}

                <span className="absolute bottom-3 left-3 z-10 max-w-[calc(100%-1.5rem)] truncate rounded-md border-2 border-[#111111] bg-white px-2.5 py-0.5 font-display text-[11px] font-bold uppercase text-[#111111] shadow-[2px_2px_0px_#111111]">
                  {category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4 gap-3.5 min-w-0">
                <div className="space-y-2 min-w-0">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#111111]/65 min-h-[1.125rem] min-w-0">
                    <span className="truncate">
                      {organizerName.trim() || "Nama Penyelenggara"}
                    </span>
                    {organizerType === "Kampus Terverifikasi" && (
                      <BadgeCheck
                        className="h-4 w-4 shrink-0 text-[#0044FF]"
                        strokeWidth={2.5}
                      />
                    )}
                  </p>

                  <h3 className="font-display text-base font-bold leading-snug text-[#111111] line-clamp-2 min-h-[2.75rem] break-words">
                    {title.trim() || "Nama Event Kampus Kamu"}
                  </h3>

                  <div className="space-y-1 text-xs text-[#111111]/70 min-w-0">
                    <p className="flex items-center gap-2 min-w-0">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                      <span className="truncate">{formattedDateLabel}</span>
                    </p>
                    <p className="flex items-center gap-2 min-w-0">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                      <span className="truncate">
                        {location.trim() || "Lokasi Acara Surakarta"}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-auto border-t border-[#111111]/15 pt-3 flex items-center justify-between gap-2 min-w-0">
                  <span className="font-mono text-base font-extrabold text-[#0044FF] truncate tabular-nums">
                    {formatIDR(lowestTierPrice)}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#111111]/60 shrink-0">
                    {sim.totalQuota} kuota
                  </span>
                </div>
              </div>
            </article>
          </div>

          {/* Fee Simulation */}
          <div className="nb-card nb-kpi-card overflow-hidden bg-white p-5 space-y-3.5">
            <h3 className="font-display text-sm font-extrabold uppercase">Simulasi Biaya</h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between gap-2 text-[#111111]/70">
                <span>Total Kuota</span>
                <span className="font-mono font-bold text-[#111111] shrink-0">
                  {sim.totalQuota} tiket
                </span>
              </div>
              <div className="flex justify-between gap-2 text-[#111111]/70">
                <span>Listing Fee</span>
                <span className="font-mono font-bold text-[#0044FF] shrink-0">
                  {sim.listingFee === 0 ? "GRATIS" : formatIDRNumber(sim.listingFee)}
                </span>
              </div>
              <div className="flex justify-between gap-2 text-[#111111]/70">
                <span>Platform Fee</span>
                <span className="font-mono font-semibold text-[#111111] shrink-0">
                  Rp2.000/tiket
                </span>
              </div>
              <div className="flex justify-between gap-2 text-[#111111]/70">
                <span>Potensi Kotor</span>
                <span className="font-mono font-semibold text-[#111111] shrink-0 tabular-nums">
                  {formatIDRNumber(sim.maxGross)}
                </span>
              </div>
              {sim.addonCost > 0 && (
                <div className="flex justify-between gap-2 text-[#111111]/70">
                  <span>Add-on</span>
                  <span className="font-mono font-semibold text-[#111111] shrink-0 tabular-nums">
                    {formatIDRNumber(sim.addonCost)}
                  </span>
                </div>
              )}
            </div>

            {sim.upfrontDue > 0 && (
              <div className="rounded-lg border-2 border-[#111111] bg-[#FFE600] px-3 py-2 flex justify-between items-center gap-2 text-xs font-bold">
                <span>Tagihan Awal</span>
                <span className="font-mono font-extrabold tabular-nums">
                  {formatIDRNumber(sim.upfrontDue)}
                </span>
              </div>
            )}

            <div className="border-t-2 border-[#111111]/12 pt-3">
              <p className="text-xs text-[#111111]/60">Estimasi Bersih</p>
              <p className="font-mono nb-kpi-currency font-extrabold text-[#0044FF] mt-0.5 tabular-nums">
                {formatIDRNumber(sim.estimatedNet)}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* INVOICE MODAL */}
      {invoiceModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/70 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="nb-card w-full max-w-sm bg-white overflow-hidden my-auto">
            <div className="flex items-center justify-between gap-2 border-b-2 border-[#111111] bg-[#0044FF] px-5 py-3.5 text-white">
              <h2 className="font-display text-sm font-extrabold uppercase truncate">
                Tagihan Publikasi
              </h2>
              <button
                type="button"
                onClick={() => setInvoiceModalOpen(false)}
                className="rounded-md bg-white/15 p-1 hover:bg-white/25 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-3.5 space-y-2 text-xs">
                {sim.listingFee > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="min-w-0">Listing Fee EO Umum</span>
                    <span className="font-mono font-bold shrink-0">
                      {formatIDRNumber(sim.listingFee)}
                    </span>
                  </div>
                )}
                {addonFeatured && (
                  <div className="flex justify-between gap-2">
                    <span className="min-w-0">Featured Event</span>
                    <span className="font-mono font-bold shrink-0">Rp250.000</span>
                  </div>
                )}
                {addonPremium && (
                  <div className="flex justify-between gap-2">
                    <span className="min-w-0">Paket Premium</span>
                    <span className="font-mono font-bold shrink-0">Rp250.000</span>
                  </div>
                )}
                <div className="border-t border-[#111111]/20 pt-2 flex justify-between gap-2 text-sm font-extrabold">
                  <span>Total</span>
                  <span className="font-mono text-[#0044FF] shrink-0">
                    {formatIDRNumber(sim.upfrontDue)}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border-2 border-[#111111] p-3.5 text-center space-y-1.5">
                <QrCode className="h-20 w-20 mx-auto text-[#111111]" strokeWidth={1.5} />
                <p className="font-mono text-xs font-bold">QRIS PT. CAMPUSTIX INDONESIA</p>
              </div>

              <button
                type="button"
                onClick={finalizePublish}
                className="nb-btn w-full bg-[#00E588] py-3 font-display text-xs font-extrabold uppercase text-[#111111]"
              >
                Bayar Lunas & Publikasikan
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
