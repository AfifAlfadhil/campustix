"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ImagePlus,
  MapPin,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { useB2B } from "@/lib/store";
import {
  CustomFormField,
  EventCategory,
  OrganizerEvent,
  TicketTier,
} from "@/lib/types";
import { SelectEventPrompt } from "@/components/SelectEventPrompt";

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
  text: string;
}> = [
  { id: "cobalt", label: "Biru", bg: "bg-[#0044FF]", text: "text-white" },
  { id: "mint", label: "Hijau", bg: "bg-[#00E588]", text: "text-[#111111]" },
  { id: "ink", label: "Hitam", bg: "bg-[#111111]", text: "text-white" },
  { id: "acid", label: "Kuning", bg: "bg-[#FFE600]", text: "text-[#111111]" },
  { id: "sunset", label: "Oranye", bg: "bg-[#FF5E3A]", text: "text-white" },
  { id: "violet", label: "Ungu", bg: "bg-[#5B2EFF]", text: "text-white" },
];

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

function EditEventForm({ event }: { event: OrganizerEvent }) {
  const router = useRouter();
  const { updateEvent } = useB2B();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isPremium = Boolean(event.isPremium || event.addons?.premiumPackage);

  const [title, setTitle] = useState(event.title);
  const [category, setCategory] = useState<EventCategory>(event.category);
  const [organizerName, setOrganizerName] = useState(event.organizerName);
  const [date, setDate] = useState(event.date);
  const [timeLabel, setTimeLabel] = useState(event.timeLabel);
  const [location, setLocation] = useState(event.location);
  const [posterTheme, setPosterTheme] = useState<OrganizerEvent["posterTheme"]>(
    event.posterTheme
  );
  const [posterImage, setPosterImage] = useState<string>(event.posterImage || "");
  const [posterRemoved, setPosterRemoved] = useState(false);
  const [posterError, setPosterError] = useState("");
  const [description, setDescription] = useState(event.description);
  const [tiers, setTiers] = useState<TicketTier[]>(
    event.tiers.length > 0
      ? event.tiers
      : [
          {
            id: "t-default-1",
            name: "Tiket Reguler",
            description: "Akses acara",
            price: 0,
            quota: 100,
            sold: 0,
          },
        ]
  );
  const [customFields, setCustomFields] = useState<CustomFormField[]>(
    Array.isArray(event.customFields) ? event.customFields : []
  );
  const [newField, setNewField] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const formattedDateLabel = useMemo(() => {
    const parsedDate = new Date(`${date}T00:00:00`);
    if (isNaN(parsedDate.getTime())) return event.dateLabel || date || "Jadwal menyusul";
    return parsedDate.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }, [date, event.dateLabel]);

  const activeTheme = THEMES.find((t) => t.id === posterTheme) ?? THEMES[0];

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPosterError("File harus berupa gambar (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPosterError("Ukuran gambar maksimal 5 MB.");
      return;
    }
    setPosterError("");
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setPosterImage(dataUrl);
      setPosterRemoved(false);
    } catch {
      setPosterError("Gagal memproses gambar poster.");
    }
  };

  const updateTier = (id: string, patch: Partial<TicketTier>) => {
    setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const addTier = () => {
    setTiers((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        name: "Tiket Baru",
        description: "Akses acara",
        price: 25000,
        quota: 100,
        sold: 0,
      },
    ]);
  };

  const removeTier = (id: string) => {
    setTiers((prev) => {
      if (prev.length <= 1) return prev;
      const target = prev.find((t) => t.id === id);
      if (target && target.sold > 0) return prev;
      return prev.filter((t) => t.id !== id);
    });
  };

  const addCustomField = () => {
    const label = newField.trim();
    if (!label) return;
    setCustomFields((prev) => [
      ...prev,
      { id: `cf-${Date.now()}`, label, required: false },
    ]);
    setNewField("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) {
      setErrorMsg("Judul acara dan lokasi wajib diisi.");
      return;
    }
    setErrorMsg("");
    setSaving(true);
    const res = await updateEvent(event.id, {
      title: title.trim(),
      category,
      organizerName: organizerName.trim() || event.organizerName,
      date,
      dateLabel: formattedDateLabel,
      timeLabel: timeLabel.trim() || event.timeLabel,
      location: location.trim(),
      posterTheme,
      posterImage: posterRemoved ? "" : posterImage || undefined,
      description: description.trim() || event.description,
      tiers: tiers.map((t) => {
        const minQuota = Math.max(1, t.sold || 0);
        return {
          ...t,
          name: t.name.trim() || "Tiket",
          price: Math.max(0, Number(t.price) || 0),
          quota: Math.max(minQuota, Number(t.quota) || minQuota),
        };
      }),
      customFields: isPremium ? customFields : event.customFields,
    });
    setSaving(false);

    if (!res.ok) {
      setErrorMsg(res.error || "Gagal menyimpan perubahan event.");
      return;
    }
    setSavedNotice(true);
    setTimeout(() => {
      router.push("/");
    }, 650);
  };

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase text-[#111111]/65 hover:text-[#0044FF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.5} />
            Kembali ke Overview
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight break-words">
            Edit Event
          </h1>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Editable Form */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* Section 1: Info Dasar */}
          <section className="nb-card bg-white p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-extrabold uppercase">
              1. Informasi Event
            </h2>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Judul Acara *</label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="nb-input w-full px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    className="nb-input w-full px-3 py-2.5 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Nama Penyelenggara</label>
                  <input
                    type="text"
                    value={organizerName}
                    onChange={(e) => setOrganizerName(e.target.value)}
                    className="nb-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Tanggal *</label>
                  <input
                    required
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="nb-input w-full px-3.5 py-2.5 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Waktu *</label>
                  <input
                    required
                    type="text"
                    value={timeLabel}
                    onChange={(e) => setTimeLabel(e.target.value)}
                    placeholder="09:00 – 14:00 WIB"
                    className="nb-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Lokasi / Venue *</label>
                <input
                  required
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="nb-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Deskripsi Acara</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="nb-input w-full px-3.5 py-2.5 text-sm resize-y"
                />
              </div>
            </div>
          </section>

          {/* Section 2: Poster & Tema */}
          <section className="nb-card bg-white p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-extrabold uppercase flex items-center gap-2">
              <ImagePlus className="h-4 w-4 text-[#0044FF]" strokeWidth={2.5} />
              2. Poster & Warna Tema
            </h2>

            <div className="flex flex-wrap gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPosterTheme(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[#111111] px-3 py-1.5 font-display text-xs font-bold cursor-pointer ${t.bg} ${t.text} ${
                    posterTheme === t.id ? "shadow-[3px_3px_0px_#111111] -translate-y-0.5" : "opacity-80"
                  }`}
                >
                  {posterTheme === t.id && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePosterUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="nb-btn inline-flex items-center gap-1.5 bg-[#F8F8F6] px-4 py-2 font-display text-xs font-extrabold uppercase text-[#111111]"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={2.5} />
                {posterImage ? "Ganti Poster" : "Unggah Poster"}
              </button>
              {posterImage && (
                <button
                  type="button"
                  onClick={() => {
                    setPosterImage("");
                    setPosterRemoved(true);
                  }}
                  className="nb-btn inline-flex items-center gap-1.5 bg-white px-3.5 py-2 font-display text-xs font-bold uppercase text-[#FF3B30]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                  Hapus Poster
                </button>
              )}
            </div>
            {posterError && (
              <p className="font-mono text-xs font-bold text-[#FF3B30]">{posterError}</p>
            )}
          </section>

          {/* Section 3: Tiket & Kuota */}
          <section className="nb-card bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-extrabold uppercase">
                3. Kategori Tiket & Kuota
              </h2>
              <button
                type="button"
                onClick={addTier}
                className="nb-btn inline-flex items-center gap-1 bg-[#00E588] px-3 py-1.5 font-display text-xs font-extrabold uppercase text-[#111111]"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={3} />
                Tambah Kategori
              </button>
            </div>

            <div className="space-y-3.5">
              {tiers.map((tier, idx) => (
                <div
                  key={tier.id}
                  className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold uppercase text-[#0044FF]">
                      Tiket #{idx + 1} • Terjual: {tier.sold}
                    </span>
                    {tiers.length > 1 && tier.sold === 0 && (
                      <button
                        type="button"
                        onClick={() => removeTier(tier.id)}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#FF3B30] cursor-pointer hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1">
                        Nama Kategori *
                      </label>
                      <input
                        required
                        type="text"
                        value={tier.name}
                        onChange={(e) => updateTier(tier.id, { name: e.target.value })}
                        className="nb-input w-full px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1">
                        Fasilitas / Keterangan
                      </label>
                      <input
                        type="text"
                        value={tier.description}
                        onChange={(e) => updateTier(tier.id, { description: e.target.value })}
                        className="nb-input w-full px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1">
                        Harga (Rp) — 0 untuk Gratis
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={tier.price}
                        onChange={(e) =>
                          updateTier(tier.id, { price: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="nb-input w-full px-3 py-2 font-mono text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1">
                        Kuota (min. {Math.max(1, tier.sold)})
                      </label>
                      <input
                        type="number"
                        min={Math.max(1, tier.sold)}
                        value={tier.quota}
                        onChange={(e) =>
                          updateTier(tier.id, {
                            quota: Math.max(Math.max(1, tier.sold), Number(e.target.value) || 1),
                          })
                        }
                        className="nb-input w-full px-3 py-2 font-mono text-sm font-bold"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Optional Custom Fields if Event is Pro */}
          {isPremium && (
            <section className="nb-card bg-white p-5 sm:p-6 space-y-4">
              <h2 className="font-display text-base font-extrabold uppercase">
                4. Formulir Tambahan Peserta (Pro)
              </h2>

              <div className="space-y-2">
                {customFields.map((cf) => (
                  <div
                    key={cf.id}
                    className="flex items-center justify-between gap-2 rounded-lg border-2 border-[#111111] bg-[#F8F8F6] px-3.5 py-2 text-xs"
                  >
                    <span className="font-semibold truncate">{cf.label}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomFields((prev) => prev.filter((item) => item.id !== cf.id))
                      }
                      className="text-[#FF3B30] cursor-pointer"
                      aria-label={`Hapus field ${cf.label}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newField}
                  onChange={(e) => setNewField(e.target.value)}
                  placeholder="Contoh: Ukuran Kaos / Asal Prodi"
                  className="nb-input flex-1 px-3 py-2 text-xs sm:text-sm"
                />
                <button
                  type="button"
                  onClick={addCustomField}
                  className="nb-btn bg-[#0044FF] px-4 py-2 font-display text-xs font-extrabold uppercase text-white"
                >
                  Tambah
                </button>
              </div>
            </section>
          )}
        </div>

        {/* RIGHT: Live Preview & Save */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-6 min-w-0">
          <div className="nb-card bg-white overflow-hidden">
            <div
              className={`relative h-36 border-b-2 border-[#111111] p-4 flex flex-col justify-between overflow-hidden ${activeTheme.bg} ${activeTheme.text}`}
            >
              {posterImage && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={posterImage}
                    alt={title}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[#111111]/45" />
                </>
              )}
              <span className="relative z-10 self-start rounded-md border-2 border-[#111111] bg-white px-2 py-0.5 font-display text-[10px] font-extrabold uppercase text-[#111111]">
                {category}
              </span>
              <p className="relative z-10 font-display text-base font-extrabold leading-tight line-clamp-2 text-white drop-shadow">
                {title || "Judul Event"}
              </p>
            </div>

            <div className="p-4 space-y-2 text-xs text-[#111111]/70">
              <p className="font-bold text-[#111111] truncate">{organizerName}</p>
              <p className="flex items-center gap-1.5 min-w-0">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                <span className="truncate">
                  {formattedDateLabel} • {timeLabel}
                </span>
              </p>
              <p className="flex items-center gap-1.5 min-w-0">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                <span className="truncate">{location}</span>
              </p>
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-xl border-2 border-[#111111] bg-[#FFE600] px-3.5 py-2.5 font-mono text-xs font-bold text-[#111111]">
              {errorMsg}
            </p>
          )}

          {savedNotice && (
            <div className="rounded-xl border-2 border-[#111111] bg-[#00E588] px-3.5 py-2.5 flex items-center gap-2 font-mono text-xs font-bold text-[#111111]">
              <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              Perubahan event berhasil disimpan!
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#00E588] py-3 font-display text-sm font-extrabold uppercase text-[#111111]"
          >
            <Save className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>

          <Link
            href="/"
            className="nb-btn w-full inline-flex items-center justify-center bg-white py-2.5 font-display text-xs font-bold uppercase text-[#111111]"
          >
            Batal
          </Link>
        </aside>
      </form>
    </main>
  );
}

export default function EditEventPage() {
  const { account, activeEvent } = useB2B();

  if (!account || !activeEvent) {
    return (
      <SelectEventPrompt
        heading="Edit Event"
        subtitle="Pilih event yang ingin diperbarui informasinya"
      />
    );
  }

  return <EditEventForm key={activeEvent.id} event={activeEvent} />;
}
