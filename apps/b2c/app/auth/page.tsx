"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, LogOut, Ticket } from "lucide-react";
import { useB2C } from "@/lib/store";

export default function BuyerAuthPage() {
  const router = useRouter();
  const { user, points, tickets, loginBuyer, registerBuyer, logoutBuyer } = useB2C();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regWhatsapp, setRegWhatsapp] = useState("");
  const [regInstitution, setRegInstitution] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) return;
    setAuthError("");
    setSubmitting(true);
    const result = await loginBuyer(loginEmail);
    setSubmitting(false);
    if (!result.ok) {
      setAuthError(result.error || "Email belum terdaftar.");
      return;
    }
    router.push("/tickets");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regWhatsapp.trim()) return;
    setAuthError("");
    setSubmitting(true);
    await registerBuyer({
      name: regName,
      email: regEmail,
      whatsapp: regWhatsapp,
      institution: regInstitution,
    });
    setSubmitting(false);
    router.push("/tickets");
  };

  if (user) {
    return (
      <main className="mx-auto max-w-md px-4 sm:px-5 py-10 sm:py-16">
        <div className="nb-card bg-white p-5 sm:p-7 space-y-5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#00E588] font-display text-lg font-extrabold text-[#111111]">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-extrabold text-[#111111] truncate">
                {user.name}
              </h1>
              <p className="text-xs text-[#111111]/60 truncate">{user.email}</p>
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-3.5 space-y-2 text-xs">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[#111111]/60">WhatsApp</span>
              <span className="font-mono font-bold">{user.whatsapp}</span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[#111111]/60">Instansi</span>
              <span className="font-semibold text-right truncate">{user.institution}</span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[#111111]/60">Ringkasan</span>
              <span className="font-mono font-bold text-[#0044FF]">
                {tickets.length} Tiket • {points} PTS
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <Link
              href="/tickets"
              className="nb-btn flex-1 inline-flex items-center justify-center gap-2 bg-[#0044FF] py-2.5 font-display text-xs font-extrabold uppercase text-white"
            >
              <Ticket className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              Dompet Tiket
            </Link>
            <button
              type="button"
              onClick={logoutBuyer}
              className="nb-btn inline-flex items-center justify-center gap-1.5 bg-white px-4 py-2.5 font-display text-xs font-extrabold uppercase text-[#FF3B30]"
            >
              <LogOut className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              Keluar
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 sm:px-5 py-8 sm:py-14">
      <div className="nb-card bg-white overflow-hidden">
        <div className="border-b-2 border-[#111111] bg-[#0044FF] p-5 text-white">
          <h1 className="font-display text-xl font-extrabold uppercase tracking-tight">
            {mode === "login" ? "Masuk ke CampusTix" : "Buat Akun Baru"}
          </h1>
          <p className="text-xs text-white/80 mt-1">
            {mode === "login"
              ? "Akses E-Tiket QR, sertifikat, dan poin loyalitasmu."
              : "Daftar cepat dan dapatkan bonus +50 PTS."}
          </p>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border-2 border-[#111111] bg-[#F8F8F6] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setAuthError("");
              }}
              className={`rounded-lg py-2 font-display text-xs font-extrabold uppercase cursor-pointer transition-colors ${
                mode === "login"
                  ? "bg-[#111111] text-white"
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
              className={`rounded-lg py-2 font-display text-xs font-extrabold uppercase cursor-pointer transition-colors ${
                mode === "register"
                  ? "bg-[#111111] text-white"
                  : "text-[#111111]/65 hover:text-[#111111]"
              }`}
            >
              Daftar
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">Email</label>
                <input
                  required
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nama@student.uns.ac.id"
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
                {submitting ? "Memproses..." : "Masuk"}
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">Nama Lengkap *</label>
                <input
                  required
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Alya Rahmadhani"
                  className="nb-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="alya@student.ums.ac.id"
                  className="nb-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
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
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Instansi</label>
                  <input
                    type="text"
                    value={regInstitution}
                    onChange={(e) => setRegInstitution(e.target.value)}
                    placeholder="UNS / UMS / SMA"
                    className="nb-input w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">Kata Sandi *</label>
                <input
                  required
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="nb-input w-full px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#00E588] py-2.5 font-display text-sm font-extrabold uppercase text-[#111111]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                {submitting ? "Mendaftar..." : "Daftar & Ambil +50 PTS"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
