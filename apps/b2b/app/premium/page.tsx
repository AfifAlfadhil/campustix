"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Crown,
  Lock,
  Mail,
  Megaphone,
  Plus,
  QrCode,
  Send,
  Tag,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useB2B } from "@/lib/store";
import { formatIDRNumber } from "@/lib/format";
import { BroadcastLog, TeamMember } from "@/lib/types";
import { SelectEventPrompt } from "@/components/SelectEventPrompt";

type PremiumTab = "voucher" | "broadcast" | "team";

export default function PremiumToolsPage() {
  const {
    account,
    activeEvent,
    attendees,
    vouchers,
    broadcasts,
    teamMembers,
    upgradeEventPremium,
    createVoucher,
    toggleVoucher,
    deleteVoucher,
    sendBroadcast,
    inviteTeamMember,
    removeTeamMember,
  } = useB2B();

  const [activeTab, setActiveTab] = useState<PremiumTab>("voucher");
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  // Voucher form
  const [vCode, setVCode] = useState("");
  const [vKind, setVKind] = useState<"Voucher Diskon" | "Kode Referral">("Voucher Diskon");
  const [vReferrer, setVReferrer] = useState("");
  const [vDiscountType, setVDiscountType] = useState<"flat" | "percent">("flat");
  const [vDiscountValue, setVDiscountValue] = useState(10000);
  const [vMinPurchase, setVMinPurchase] = useState(30000);
  const [vQuota, setVQuota] = useState(50);

  // Broadcast form
  const [bChannel, setBChannel] = useState<BroadcastLog["channel"]>("WhatsApp + Email");
  const [bTarget, setBTarget] = useState<BroadcastLog["targetStatus"]>("Semua Lunas");
  const [bSubject, setBSubject] = useState("Pengingat H-1: Siapkan E-Tiket QR Kamu!");
  const [bMessage, setBMessage] = useState(
    "Halo peserta! Acara akan dimulai besok. Pastikan E-Tiket QR dari CampusTix sudah siap untuk check-in."
  );
  const [broadcastSentNotice, setBroadcastSentNotice] = useState(false);

  // Team form
  const [tName, setTName] = useState("");
  const [tEmail, setTEmail] = useState("");
  const [tRole, setTRole] = useState<TeamMember["role"]>("Divisi Registrasi (Scanner)");

  if (!account || !activeEvent) {
    return (
      <SelectEventPrompt
        heading="Pilih Event"
        subtitle="Pilih event untuk mengelola Tools Premium."
      />
    );
  }

  const isSelectedPremium = Boolean(
    activeEvent.isPremium || activeEvent.addons?.premiumPackage
  );

  const handleCreateVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSelectedPremium || !vCode.trim()) return;
    createVoucher({
      code: vCode,
      eventId: activeEvent.id,
      eventTitle: activeEvent.title,
      discountType: vDiscountType,
      discountValue: Math.max(1, Number(vDiscountValue) || 0),
      minPurchase: Math.max(0, Number(vMinPurchase) || 0),
      quota: Math.max(1, Number(vQuota) || 10),
      active: true,
      kind: vKind,
      referrerName: vKind === "Kode Referral" ? vReferrer.trim() || "Media Partner" : undefined,
    });
    setVCode("");
    setVReferrer("");
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSelectedPremium || !bSubject.trim() || !bMessage.trim()) return;
    const matchingCount = attendees.filter((a) => {
      if (bTarget === "Semua Peserta") return true;
      if (bTarget === "Menunggu Bayar") return a.status === "Pending";
      return a.status !== "Pending";
    }).length;

    sendBroadcast({
      eventId: activeEvent.id,
      eventTitle: activeEvent.title,
      channel: bChannel,
      targetStatus: bTarget,
      recipientCount: Math.max(1, matchingCount),
      subject: bSubject.trim(),
      message: bMessage.trim(),
    });
    setBroadcastSentNotice(true);
    setTimeout(() => setBroadcastSentNotice(false), 3000);
  };

  const handleInviteMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSelectedPremium || !tName.trim() || !tEmail.trim()) return;
    inviteTeamMember(activeEvent.id, tName, tEmail, tRole);
    setTName("");
    setTEmail("");
  };

  return (
    <main className="space-y-6">
      {/* Clean Header */}
      <header className="flex flex-wrap items-center gap-2.5">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight">
          Tools Premium
        </h1>
        <span
          className={`inline-flex items-center gap-1 rounded-md border-2 border-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
            isSelectedPremium
              ? "bg-[#00E588] text-[#111111]"
              : "bg-[#FFE600] text-[#111111]"
          }`}
        >
          {isSelectedPremium ? (
            <>
              <Crown className="h-3 w-3 shrink-0" strokeWidth={2.5} />
              Aktif
            </>
          ) : (
            <>
              <Lock className="h-3 w-3 shrink-0" strokeWidth={2.5} />
              Basic
            </>
          )}
        </span>
      </header>

      {/* STATE 1: LOCKED (BASIC) */}
      {!isSelectedPremium ? (
        <section className="space-y-5">
          <div className="nb-card bg-[#111111] p-6 sm:p-7 text-white flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-xl min-w-0">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold leading-snug break-words">
                Buka Fitur Pro — Rp250.000 / Event
              </h2>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                Voucher & referral, broadcast WA/Email, multi-admin panitia, dan e-tiket tanpa
                watermark.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUpgradeModalOpen(true)}
              className="nb-btn shrink-0 inline-flex items-center justify-center gap-2 bg-[#00E588] px-6 py-3.5 font-display text-xs font-extrabold uppercase text-[#111111]"
            >
              <Crown className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              Aktifkan Premium
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            <div className="nb-card bg-white p-5 space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#00E588]">
                <Tag className="h-4 w-4 text-[#111111]" strokeWidth={2.5} />
              </div>
              <h3 className="font-display text-sm font-extrabold uppercase">
                Voucher & Referral
              </h3>
              <p className="text-xs text-[#111111]/70 leading-relaxed">
                Kode diskon presale dan pelacakan penjualan media partner.
              </p>
            </div>

            <div className="nb-card bg-white p-5 space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#0044FF] text-white">
                <Megaphone className="h-4 w-4" strokeWidth={2.5} />
              </div>
              <h3 className="font-display text-sm font-extrabold uppercase">
                Broadcast Peserta
              </h3>
              <p className="text-xs text-[#111111]/70 leading-relaxed">
                Kirim pengingat jadwal & info gate ke WA dan Email peserta.
              </p>
            </div>

            <div className="nb-card bg-white p-5 space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#FFE600]">
                <Users className="h-4 w-4 text-[#111111]" strokeWidth={2.5} />
              </div>
              <h3 className="font-display text-sm font-extrabold uppercase">
                Multi-Admin Tim
              </h3>
              <p className="text-xs text-[#111111]/70 leading-relaxed">
                Akses terpisah untuk divisi registrasi, bendahara, dan promo.
              </p>
            </div>
          </div>
        </section>
      ) : (
        /* STATE 2: UNLOCKED (PREMIUM ACTIVE) */
        <>
          <div
            className="inline-flex flex-wrap gap-1.5 rounded-xl border-2 border-[#111111] bg-white p-1.5 shadow-[3px_3px_0px_#111111]"
            role="tablist"
          >
            {(
              [
                { id: "voucher" as const, label: "Voucher & Referral", count: vouchers.length, icon: Tag },
                { id: "broadcast" as const, label: "Broadcast", count: broadcasts.length, icon: Megaphone },
                { id: "team" as const, label: "Multi-Admin", count: teamMembers.length, icon: Users },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 font-display text-xs font-extrabold uppercase cursor-pointer transition-colors ${
                    active
                      ? "bg-[#0044FF] text-white"
                      : "text-[#111111]/75 hover:bg-[#F8F8F6] hover:text-[#111111]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                  <span>{tab.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      active ? "bg-white/20 text-white" : "bg-[#F8F8F6] text-[#111111]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: VOUCHER & REFERRAL */}
          {activeTab === "voucher" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
              <form
                onSubmit={handleCreateVoucher}
                className="lg:col-span-5 nb-card bg-white p-5 space-y-3.5"
              >
                <h2 className="font-display text-sm font-extrabold uppercase">
                  Buat Kode Promo / Referral
                </h2>

                <div className="grid grid-cols-2 gap-2">
                  {(["Voucher Diskon", "Kode Referral"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setVKind(k)}
                      className={`rounded-lg border-2 border-[#111111] px-2 py-1.5 font-display text-[11px] font-bold uppercase cursor-pointer ${
                        vKind === k ? "bg-[#00E588] text-[#111111]" : "bg-[#F8F8F6]"
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Kode *</label>
                  <input
                    required
                    type="text"
                    value={vCode}
                    onChange={(e) => setVCode(e.target.value.toUpperCase())}
                    placeholder={vKind === "Kode Referral" ? "REF-MEDPART1" : "PRESALE15"}
                    className="nb-input w-full px-3 py-2 font-mono text-sm uppercase"
                  />
                </div>

                {vKind === "Kode Referral" && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Partner / Duta
                    </label>
                    <input
                      type="text"
                      value={vReferrer}
                      onChange={(e) => setVReferrer(e.target.value)}
                      placeholder="Contoh: LPM Kentingan UNS"
                      className="nb-input w-full px-3 py-2 text-sm"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase mb-1">Tipe</label>
                    <select
                      value={vDiscountType}
                      onChange={(e) => setVDiscountType(e.target.value as "flat" | "percent")}
                      className="nb-input w-full px-2.5 py-2 text-xs sm:text-sm"
                    >
                      <option value="flat">Nominal (Rp)</option>
                      <option value="percent">Persen (%)</option>
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase mb-1">Nilai</label>
                    <input
                      type="number"
                      min={1}
                      value={vDiscountValue}
                      onChange={(e) => setVDiscountValue(Number(e.target.value))}
                      className="nb-input w-full px-2.5 py-2 font-mono text-sm font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase mb-1">Min. Belanja</label>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={vMinPurchase}
                      onChange={(e) => setVMinPurchase(Number(e.target.value))}
                      className="nb-input w-full px-2.5 py-2 font-mono text-sm"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase mb-1">Kuota</label>
                    <input
                      type="number"
                      min={1}
                      value={vQuota}
                      onChange={(e) => setVQuota(Number(e.target.value))}
                      className="nb-input w-full px-2.5 py-2 font-mono text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#00E588] py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
                >
                  <Plus className="h-4 w-4 shrink-0" strokeWidth={3} />
                  Simpan Kode
                </button>
              </form>

              <section className="lg:col-span-7 nb-card bg-white p-5 space-y-3.5">
                <h2 className="font-display text-sm font-extrabold uppercase">
                  Daftar Kode ({vouchers.length})
                </h2>
                {vouchers.length === 0 ? (
                  <p className="text-xs text-[#111111]/60 py-8 text-center">
                    Belum ada kode promo atau referral.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {vouchers.map((v) => (
                      <div
                        key={v.id}
                        className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md border-2 border-[#111111] bg-[#0044FF] px-2 py-0.5 font-mono text-xs font-extrabold text-white break-all">
                              {v.code}
                            </span>
                            <span className="rounded-full border border-[#111111] bg-white px-2 py-0.5 font-mono text-[10px] font-bold">
                              {v.kind}
                            </span>
                            <span className="font-mono text-xs font-extrabold text-[#111111]">
                              {v.discountType === "flat"
                                ? `-${formatIDRNumber(v.discountValue)}`
                                : `-${v.discountValue}%`}
                            </span>
                          </div>
                          {v.referrerName && (
                            <p className="text-xs font-semibold text-[#111111]/75 break-words">
                              Partner: {v.referrerName}
                            </p>
                          )}
                          <p className="font-mono text-[11px] text-[#111111]/55">
                            Terpakai {v.used}/{v.quota} • Min. {formatIDRNumber(v.minPurchase)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleVoucher(v.id)}
                            className={`nb-btn px-3 py-1 font-mono text-[11px] font-bold ${
                              v.active ? "bg-[#00E588] text-[#111111]" : "bg-white text-[#111111]/60"
                            }`}
                          >
                            {v.active ? "Aktif" : "Nonaktif"}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteVoucher(v.id)}
                            aria-label="Hapus voucher"
                            className="nb-btn bg-white p-1.5 text-[#FF3B30]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 2: BROADCAST */}
          {activeTab === "broadcast" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
              <form
                onSubmit={handleSendBroadcast}
                className="lg:col-span-6 nb-card bg-white p-5 space-y-3.5"
              >
                <h2 className="font-display text-sm font-extrabold uppercase">
                  Kirim Pengingat
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase mb-1">Saluran</label>
                    <select
                      value={bChannel}
                      onChange={(e) => setBChannel(e.target.value as BroadcastLog["channel"])}
                      className="nb-input w-full px-3 py-2 text-sm"
                    >
                      <option value="WhatsApp + Email">WhatsApp + Email</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Email">Email</option>
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase mb-1">Target</label>
                    <select
                      value={bTarget}
                      onChange={(e) => setBTarget(e.target.value as BroadcastLog["targetStatus"])}
                      className="nb-input w-full px-3 py-2 text-sm"
                    >
                      <option value="Semua Lunas">Peserta Lunas</option>
                      <option value="Menunggu Bayar">Pending Bayar</option>
                      <option value="Semua Peserta">Semua Peserta</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Judul *</label>
                  <input
                    required
                    type="text"
                    value={bSubject}
                    onChange={(e) => setBSubject(e.target.value)}
                    className="nb-input w-full px-3 py-2 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Pesan *</label>
                  <textarea
                    required
                    rows={4}
                    value={bMessage}
                    onChange={(e) => setBMessage(e.target.value)}
                    className="nb-input w-full px-3 py-2 text-sm"
                  />
                </div>

                {broadcastSentNotice && (
                  <div className="rounded-lg border-2 border-[#111111] bg-[#00E588] px-3.5 py-2 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Broadcast terkirim ke antrean!</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#00E588] py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
                >
                  <Send className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  Kirim Broadcast
                </button>
              </form>

              <section className="lg:col-span-6 nb-card bg-white p-5 space-y-3.5">
                <h2 className="font-display text-sm font-extrabold uppercase">
                  Riwayat ({broadcasts.length})
                </h2>
                {broadcasts.length === 0 ? (
                  <p className="text-xs text-[#111111]/60 py-8 text-center">
                    Belum ada riwayat broadcast.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {broadcasts.map((bc) => (
                      <article
                        key={bc.id}
                        className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-3.5 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-md border border-[#111111] bg-[#00E588] px-2 py-0.5 font-mono text-[10px] font-bold">
                            <Mail className="h-3 w-3 shrink-0" />
                            {bc.channel}
                          </span>
                          <span className="font-mono text-[11px] text-[#111111]/60">
                            {bc.sentAt}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-extrabold break-words">
                          {bc.subject}
                        </h3>
                        <p className="text-xs text-[#111111]/75 leading-relaxed break-words">
                          {bc.message}
                        </p>
                        <p className="font-mono text-[11px] font-bold text-[#0044FF]">
                          {bc.recipientCount} penerima ({bc.targetStatus})
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 3: MULTI-ADMIN */}
          {activeTab === "team" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
              <form
                onSubmit={handleInviteMember}
                className="lg:col-span-5 nb-card bg-white p-5 space-y-3.5"
              >
                <h2 className="font-display text-sm font-extrabold uppercase">
                  Undang Panitia
                </h2>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Nama *</label>
                  <input
                    required
                    type="text"
                    value={tName}
                    onChange={(e) => setTName(e.target.value)}
                    placeholder="Bima Sakti"
                    className="nb-input w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Email *</label>
                  <input
                    required
                    type="email"
                    value={tEmail}
                    onChange={(e) => setTEmail(e.target.value)}
                    placeholder="bima@student.uns.ac.id"
                    className="nb-input w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Role</label>
                  <select
                    value={tRole}
                    onChange={(e) => setTRole(e.target.value as TeamMember["role"])}
                    className="nb-input w-full px-3 py-2 text-sm"
                  >
                    <option value="Divisi Registrasi (Scanner)">Divisi Registrasi (QR Scanner)</option>
                    <option value="Bendahara / Finance">Bendahara / Finance (LPJ & Dana)</option>
                    <option value="Ticketing & Promo">Ticketing & Promo</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#00E588] py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
                >
                  <UserPlus className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  Kirim Undangan
                </button>
              </form>

              <section className="lg:col-span-7 nb-card bg-white p-5 space-y-3.5">
                <h2 className="font-display text-sm font-extrabold uppercase">
                  Tim Panitia ({teamMembers.length})
                </h2>
                {teamMembers.length === 0 ? (
                  <p className="text-xs text-[#111111]/60 py-8 text-center">
                    Belum ada anggota tambahan.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {teamMembers.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-display text-sm font-extrabold truncate max-w-full">
                              {m.name}
                            </p>
                            <span
                              className={`shrink-0 rounded-full border border-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold ${
                                m.status === "Aktif" ? "bg-[#00E588]" : "bg-[#FFE600]"
                              }`}
                            >
                              {m.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#111111]/65 truncate">{m.email}</p>
                          <p className="font-mono text-[11px] font-bold text-[#0044FF] mt-0.5 break-words">
                            {m.role}
                          </p>
                        </div>

                        {m.role !== "Owner / Ketua" && (
                          <button
                            type="button"
                            onClick={() => removeTeamMember(m.id)}
                            aria-label="Hapus anggota"
                            className="nb-btn bg-white p-1.5 text-[#FF3B30] shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}

      {/* UPGRADE MODAL */}
      {upgradeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/70 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="nb-card w-full max-w-sm bg-white overflow-hidden my-auto">
            <div className="flex items-center justify-between gap-2 border-b-2 border-[#111111] bg-[#111111] px-5 py-3 text-white">
              <div className="flex items-center gap-2 min-w-0">
                <Crown className="h-4 w-4 shrink-0 text-[#00E588]" />
                <h2 className="font-display text-sm font-extrabold uppercase truncate">
                  Aktivasi Premium
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setUpgradeModalOpen(false)}
                className="rounded-md bg-white/15 p-1 hover:bg-white/25 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-3.5 space-y-1 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="font-semibold">Paket Premium</span>
                  <span className="font-mono font-extrabold text-[#0044FF] shrink-0">
                    Rp250.000
                  </span>
                </div>
                <p className="text-xs text-[#111111]/70 truncate">{activeEvent.title}</p>
              </div>

              <div className="rounded-xl border-2 border-[#111111] bg-white p-3.5 text-center space-y-1">
                <QrCode className="h-20 w-20 mx-auto text-[#111111]" strokeWidth={1.5} />
                <p className="font-mono text-xs font-bold">QRIS PT. CAMPUSTIX INDONESIA</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  upgradeEventPremium(activeEvent.id);
                  setUpgradeModalOpen(false);
                }}
                className="nb-btn w-full bg-[#00E588] py-3 font-display text-xs font-extrabold uppercase text-[#111111]"
              >
                Bayar Lunas Rp250.000
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
