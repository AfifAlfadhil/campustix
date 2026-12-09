"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Shield } from "lucide-react";
import { useAdmin } from "@/lib/store";

export default function AdminAuthPage() {
  const router = useRouter();
  const { loginAdmin } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    loginAdmin(email);
    router.push("/");
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-5 py-12">
      <div className="nb-card bg-white w-full max-w-md overflow-hidden">
        <div className="border-b-2 border-[#111111] bg-[#111111] p-6 text-white space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#00E588] px-3 py-0.5 font-mono text-[10px] font-extrabold uppercase text-[#111111]">
            <Shield className="h-3 w-3" strokeWidth={2.5} />
            PT. CampusTix Internal
          </div>
          <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
            Login Panel Admin
          </h1>
          <p className="text-xs text-white/70">
            Khusus tim operasional, verifikasi kampus, dan keuangan internal PT. CampusTix.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">
              Email Internal
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ops@campustix.id"
              className="nb-input w-full px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1.5">
              Kata Sandi
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="nb-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#00E588] py-3 font-display text-sm font-extrabold uppercase text-[#111111]"
          >
            Masuk Backoffice
            <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </form>
      </div>
    </main>
  );
}
