"use client";

import React, { useMemo, useState } from "react";
import { Building2, Landmark } from "lucide-react";
import { useB2B } from "@/lib/store";
import { formatIDRNumber } from "@/lib/format";
import { SelectEventPrompt } from "@/components/SelectEventPrompt";

export default function SettlementPage() {
  const { account, activeEvent, settlements, requestSettlement } = useB2B();

  const [bankName, setBankName] = useState("Bank Mandiri (Rekening Organisasi)");
  const [accountNumber, setAccountNumber] = useState("138-00-1982736-4");
  const [accountHolderDraft, setAccountHolderDraft] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [notice, setNotice] = useState("");

  const accountHolder =
    accountHolderDraft ?? (account?.organizationName.toUpperCase() || "REKENING ORGANISASI");

  const financials = useMemo(() => {
    if (!activeEvent) {
      return { gross: 0, platformFee: 0, net: 0, withdrawn: 0, available: 0 };
    }
    const gross = activeEvent.tiers.reduce((sum, t) => sum + t.sold * t.price, 0);
    const paidTickets = activeEvent.tiers.reduce(
      (sum, t) => sum + (t.price > 0 ? t.sold : 0),
      0
    );
    const platformFee = paidTickets * 2000;
    const net = Math.max(0, gross - platformFee);
    const withdrawn = settlements.reduce((sum, s) => sum + s.amount, 0);
    return {
      gross,
      platformFee,
      net,
      withdrawn,
      available: Math.max(0, net - withdrawn),
    };
  }, [activeEvent, settlements]);

  if (!account || !activeEvent) {
    return (
      <SelectEventPrompt
        heading="Pilih Event"
        subtitle="Pilih event untuk melihat saldo dan mengajukan pencairan dana."
      />
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) return;
    if (num > financials.available) {
      setNotice("Nominal melebihi saldo tersedia.");
      return;
    }
    requestSettlement(
      activeEvent.id,
      activeEvent.title,
      bankName,
      accountNumber,
      accountHolder,
      num
    );
    setAmount("");
    setNotice(`Pencairan ${formatIDRNumber(num)} sedang diproses.`);
    setTimeout(() => setNotice(""), 4500);
  };

  return (
    <main className="space-y-6">
      <header className="min-w-0">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight break-words">
          Pencairan Dana
        </h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Balance + Schedule */}
        <div className="lg:col-span-5 min-w-0 space-y-5">
          <div className="nb-card nb-kpi-card overflow-hidden bg-[#0044FF] p-5 sm:p-6 text-white space-y-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase text-[#00E588] truncate">
                Saldo Siap Tarik
              </span>
              <Landmark className="h-5 w-5 shrink-0 text-[#00E588]" strokeWidth={2.5} />
            </div>

            <p className="font-mono nb-kpi-currency font-extrabold text-white tabular-nums">
              {formatIDRNumber(financials.available)}
            </p>

            <div className="border-t border-white/20 pt-4 space-y-2 font-mono text-[11px] sm:text-xs">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-white/75 min-w-0 break-words">Penjualan Kotor</span>
                <span className="shrink-0 tabular-nums">{formatIDRNumber(financials.gross)}</span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-white/75 min-w-0 break-words">
                  Platform Fee (Rp2.000/tiket)
                </span>
                <span className="text-[#FFE600] shrink-0 tabular-nums">
                  -{formatIDRNumber(financials.platformFee)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-white/75 min-w-0 break-words">Sudah Dicairkan</span>
                <span className="shrink-0 tabular-nums">
                  -{formatIDRNumber(financials.withdrawn)}
                </span>
              </div>
            </div>
          </div>

          <div className="nb-card bg-white p-5 space-y-1.5">
            <div className="flex items-center gap-2 font-display text-xs font-extrabold uppercase">
              <Building2 className="h-4 w-4 shrink-0 text-[#0044FF]" strokeWidth={2.5} />
              <span>Jadwal Auto-Transfer</span>
            </div>
            <p className="text-xs text-[#111111]/75 leading-relaxed break-words">
              Rekening <strong>{account.organizationName}</strong> • setiap{" "}
              <strong>Jumat, 15:00 WIB</strong>.
            </p>
          </div>
        </div>

        {/* Right: Withdraw Form + History */}
        <div className="lg:col-span-7 min-w-0 space-y-6">
          <form onSubmit={handleSubmit} className="nb-card bg-white p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-extrabold uppercase">
              Ajukan Pencairan
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="min-w-0">
                <label className="block text-xs font-bold uppercase mb-1">Bank Tujuan</label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="nb-input w-full px-3 py-2 text-sm font-medium"
                >
                  <option>Bank Mandiri (Rekening Organisasi)</option>
                  <option>Bank BSI (Rekening Kepanitiaan)</option>
                  <option>Bank BNI Kampus</option>
                  <option>Bank BRI</option>
                  <option>Bank BCA</option>
                </select>
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-bold uppercase mb-1">
                  Nomor Rekening *
                </label>
                <input
                  required
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="nb-input w-full px-3 py-2 font-mono text-sm"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-bold uppercase mb-1">
                  Pemilik Rekening *
                </label>
                <input
                  required
                  type="text"
                  value={accountHolder}
                  onChange={(e) => setAccountHolderDraft(e.target.value)}
                  className="nb-input w-full px-3 py-2 text-sm"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-bold uppercase mb-1">Nominal (Rp) *</label>
                <input
                  required
                  type="number"
                  min={50000}
                  max={financials.available}
                  step={50000}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`Maks. ${financials.available}`}
                  className="nb-input w-full px-3 py-2 font-mono text-sm font-bold"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setAmount(String(Math.min(5000000, financials.available)))}
                className="rounded-md border-2 border-[#111111] bg-[#F8F8F6] px-3 py-1 font-mono text-xs font-bold hover:bg-[#00E588] cursor-pointer"
              >
                Rp5.000.000
              </button>
              <button
                type="button"
                onClick={() => setAmount(String(financials.available))}
                className="rounded-md border-2 border-[#111111] bg-[#F8F8F6] px-3 py-1 font-mono text-xs font-bold hover:bg-[#00E588] cursor-pointer"
              >
                Tarik Semua
              </button>
            </div>

            <button
              type="submit"
              disabled={financials.available <= 0}
              className="nb-btn w-full bg-[#00E588] py-3 font-display text-sm font-extrabold uppercase text-[#111111]"
            >
              Ajukan Pencairan
            </button>

            {notice && (
              <p className="font-mono text-xs font-bold text-[#0044FF] break-words">{notice}</p>
            )}
          </form>

          <section className="nb-card bg-white p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-base font-extrabold uppercase">
              Riwayat Pencairan ({settlements.length})
            </h3>
            {settlements.length === 0 ? (
              <p className="text-xs text-[#111111]/60 py-4 text-center">
                Belum ada riwayat pencairan.
              </p>
            ) : (
              <ul className="divide-y divide-[#111111]/12">
                {settlements.map((st) => (
                  <li
                    key={st.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#111111] break-words">{st.bankName}</p>
                      <p className="text-xs text-[#111111]/60 font-mono break-all sm:break-words">
                        {st.accountNumber} • {st.date}
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="font-mono text-sm sm:text-base font-extrabold text-[#0044FF] tabular-nums">
                        {formatIDRNumber(st.amount)}
                      </p>
                      <span
                        className={`inline-block mt-1 rounded border border-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          st.status === "Selesai"
                            ? "bg-[#00E588]"
                            : st.status === "Diproses"
                              ? "bg-[#FFE600]"
                              : "bg-[#F8F8F6]"
                        }`}
                      >
                        {st.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
