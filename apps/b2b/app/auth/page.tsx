"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Clock,
  FileUp,
  LogOut,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { useB2B } from "@/lib/store";
import { OrganizerType } from "@/lib/types";

export default function OrganizerAuthPage() {
  const router = useRouter();
  const { account, loginOrganizer, registerOrganizer, logoutOrganizer } = useB2B();

  const [showSwitchForm, setShowSwitchForm] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [organizationName, setOrganizationName] = useState("");
  const [picName, setPicName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regWhatsapp, setRegWhatsapp] = useState("");
  const [organizerType, setOrganizerType] = useState<OrganizerType>(
    "Kampus Terverifikasi"
  );
  const [campusName, setCampusName] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [documentName, setDocumentName] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) return;
    setAuthError("");
    setSubmitting(true);
    const result = await loginOrganizer(loginEmail);
    setSubmitting(false);
    if (!result.ok) {
      setAuthError(result.error || "Akun penyelenggara belum terdaftar.");
      return;
    }
    setShowSwitchForm(false);
    router.push("/");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!organizationName.trim() || !picName.trim() || !regEmail.trim()) return;
    setAuthError("");
    setSubmitting(true);
    await registerOrganizer({
      organizationName,
      picName,
      email: regEmail,
      whatsapp: regWhatsapp,
      organizerType,
      campusName,
      documentNumber,
      documentName: documentName || "Surat_Tugas_Kepanitiaan.pdf",
    });
    setSubmitting(false);
    setShowSwitchForm(false);
    router.push("/");
  };

  const showAuthForm = !account || showSwitchForm;

  return (
    <main className="mx-auto max-w-lg px-4 sm:px-5 py-8 sm:py-14 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#111111] bg-[#0044FF] shadow-[2px_2px_0px_#111111]">
            <Ticket className="h-5 w-5 text-[#00E588]" strokeWidth={2.5} />
          </div>
          <div className="leading-tight min-w-0">
            <span className="font-display text-lg font-extrabold tracking-tight">
              Campus<span className="text-[#0044FF]">Tix</span>
            </span>
            <span className="block font-mono text-[10px] font-bold uppercase text-[#111111]/55">
              Studio
            </span>
          </div>
        </Link>

        {account && (
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase text-[#111111]/70 hover:text-[#0044FF] shrink-0"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
            Studio
          </Link>
        )}
      </div>

      {/* Active Account Card */}
      {account && (
        <section className="nb-card bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h2 className="font-display text-base sm:text-lg font-extrabold break-words">
                  {account.organizationName}
                </h2>
                {account.verificationStatus === "Terverifikasi" && (
                  <BadgeCheck className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
                )}
              </div>
              <p className="text-xs text-[#111111]/60 truncate">
                {account.picName} • {account.email}
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-md border-2 border-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-bold shrink-0 ${
                account.verificationStatus === "Terverifikasi"
                  ? "bg-[#00E588]"
                  : account.verificationStatus === "Menunggu Verifikasi"
                    ? "bg-[#FFE600]"
                    : "bg-[#F8F8F6]"
              }`}
            >
              {account.verificationStatus === "Menunggu Verifikasi" && (
                <Clock className="h-3 w-3 shrink-0" strokeWidth={2.5} />
              )}
              {account.verificationStatus}
            </span>
          </div>

          {account.documentName && (
            <div className="rounded-lg border border-[#111111]/20 bg-[#F8F8F6] px-3.5 py-2.5 text-xs">
              <p className="font-semibold text-[#111111] truncate">
                {account.campusName} • {account.documentName}
              </p>
              {account.documentNumber && (
                <p className="font-mono text-[11px] text-[#111111]/60 truncate">
                  SK: {account.documentNumber}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              href="/"
              className="nb-btn bg-[#0044FF] px-4 py-2 font-display text-xs font-extrabold uppercase text-white"
            >
              Buka Studio
            </Link>
            <button
              type="button"
              onClick={() => setShowSwitchForm((s) => !s)}
              className="nb-btn bg-[#F8F8F6] px-4 py-2 font-display text-xs font-bold uppercase text-[#111111]"
            >
              {showSwitchForm ? "Tutup Form" : "Ganti Akun"}
            </button>
            <button
              type="button"
              onClick={logoutOrganizer}
              className="nb-btn inline-flex items-center gap-1.5 bg-white px-4 py-2 font-display text-xs font-bold uppercase text-[#FF3B30]"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
              Keluar
            </button>
          </div>
        </section>
      )}

      {/* Auth Form Card */}
      {showAuthForm && (
        <section className="nb-card bg-white overflow-hidden">
          <div className="border-b-2 border-[#111111] bg-[#111111] p-5 text-white">
            <h1 className="font-display text-xl font-extrabold uppercase tracking-tight">
              {mode === "login" ? "Masuk Organizer Studio" : "Daftar Penyelenggara"}
            </h1>
            <p className="text-xs text-white/75 mt-1">
              Organisasi kampus terverifikasi{" "}
              <strong className="text-[#00E588]">gratis listing</strong> • EO Umum Rp150rb/event.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setAuthError("");
                }}
                className={`rounded-lg py-2 font-display text-xs font-extrabold uppercase cursor-pointer ${
                  mode === "login"
                    ? "bg-[#0044FF] text-white"
                    : "text-[#111111]/65 hover:text-[#111111]"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setAuthError("");
                }}
                className={`rounded-lg py-2 font-display text-xs font-extrabold uppercase cursor-pointer ${
                  mode === "register"
                    ? "bg-[#0044FF] text-white"
                    : "text-[#111111]/65 hover:text-[#111111]"
                }`}
              >
                Daftar
              </button>
            </div>

            {mode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">
                    Email Organisasi
                  </label>
                  <input
                    required
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="panitia@organisasi.ac.id"
                    className="nb-input w-full px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Kata Sandi</label>
                  <input
                    required
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="nb-input w-full px-3 py-2 text-sm"
                  />
                </div>

                {authError && (
                  <p className="rounded-lg border-2 border-[#111111] bg-[#FFE600] px-3 py-2 text-xs font-bold text-[#111111]">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#00E588] py-2.5 font-display text-sm font-extrabold uppercase text-[#111111]"
                >
                  {submitting ? "Memproses..." : "Masuk Studio"}
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        val: "Kampus Terverifikasi" as const,
                        title: "BEM / HMP / UKM / OSIS",
                        sub: "Gratis Listing (SK/KTM)",
                      },
                      {
                        val: "Umum / EO" as const,
                        title: "EO / Umum",
                        sub: "Listing Rp150rb / event",
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setOrganizerType(opt.val)}
                      className={`rounded-xl border-2 border-[#111111] p-3 text-left cursor-pointer min-w-0 ${
                        organizerType === opt.val
                          ? "bg-[#00E588] shadow-[2px_2px_0px_#111111]"
                          : "bg-[#F8F8F6]"
                      }`}
                    >
                      <p className="font-display text-xs font-extrabold uppercase">{opt.title}</p>
                      <p className="font-mono text-[10px] text-[#111111]/70 mt-0.5">{opt.sub}</p>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Nama Organisasi *
                    </label>
                    <input
                      required
                      type="text"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="HMP Informatika UMS"
                      className="nb-input w-full px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase mb-1">Nama PIC *</label>
                    <input
                      required
                      type="text"
                      value={picName}
                      onChange={(e) => setPicName(e.target.value)}
                      placeholder="Ketua / Penanggung jawab"
                      className="nb-input w-full px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase mb-1">Email *</label>
                    <input
                      required
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="panitia@organisasi.ac.id"
                      className="nb-input w-full px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase mb-1">WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      value={regWhatsapp}
                      onChange={(e) => setRegWhatsapp(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="nb-input w-full px-3 py-2 font-mono text-sm"
                    />
                  </div>
                </div>

                {organizerType === "Kampus Terverifikasi" && (
                  <div className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-3.5 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-display font-extrabold uppercase text-[#0044FF]">
                      <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                      <span>Verifikasi Kampus / Sekolah</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        required
                        type="text"
                        value={campusName}
                        onChange={(e) => setCampusName(e.target.value)}
                        placeholder="Nama Kampus / Sekolah *"
                        className="nb-input w-full px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={documentNumber}
                        onChange={(e) => setDocumentNumber(e.target.value)}
                        placeholder="No. SK (opsional)"
                        className="nb-input w-full px-3 py-2 font-mono text-xs"
                      />
                    </div>

                    <label className="flex items-center justify-between gap-2 rounded-lg border-2 border-dashed border-[#111111] bg-white px-3 py-2 text-xs cursor-pointer hover:bg-[#00E588]/15 overflow-hidden">
                      <span className="flex items-center gap-2 font-semibold min-w-0">
                        <FileUp className="h-4 w-4 text-[#0044FF] shrink-0" />
                        <span className="truncate">
                          {documentName || "Unggah SK Kepanitiaan / KTM (PDF/JPG)"}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] font-bold uppercase text-[#0044FF] shrink-0">
                        Pilih
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setDocumentName(file.name);
                        }}
                      />
                    </label>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#00E588] py-2.5 font-display text-xs sm:text-sm font-extrabold uppercase text-[#111111]"
                >
                  {submitting
                    ? "Mendaftar..."
                    : organizerType === "Kampus Terverifikasi"
                      ? "Daftar & Kirim Verifikasi"
                      : "Daftar EO Umum"}
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                </button>
              </form>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
