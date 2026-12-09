"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  QrCode,
  Search,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { ScanResult, useB2B } from "@/lib/store";
import { SelectEventPrompt } from "@/components/SelectEventPrompt";

function playTone(type: "success" | "warn" | "error", enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "success") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.24, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
      osc.start();
      osc.stop(ctx.currentTime + 0.29);
    } else if (type === "warn") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, ctx.currentTime);
      osc.frequency.setValueAtTime(320, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.24, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
      osc.start();
      osc.stop(ctx.currentTime + 0.33);
    } else {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    }
  } catch {
    // ignore audio restrictions
  }
}

export default function ScannerPage() {
  const { account, activeEvent, attendees, scanTicketCode } = useB2B();
  const [soundOn, setSoundOn] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraHint, setCameraHint] = useState("Aktifkan kamera untuk scan QR peserta.");
  const [manualQuery, setManualQuery] = useState("");
  const [flashResult, setFlashResult] = useState<ScanResult | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastScanRef = useRef<{ code: string; ts: number }>({ code: "", ts: 0 });

  const checkedInCount = useMemo(
    () => attendees.filter((a) => a.status === "Sudah Check-in").length,
    [attendees]
  );

  const activeEventId = activeEvent?.id ?? "";

  const triggerScan = useCallback(
    (code: string) => {
      if (!activeEventId) return;
      const result = scanTicketCode(code, activeEventId);
      setFlashResult(result);
      if (result.status === "valid") playTone("success", soundOn);
      else if (result.status === "duplicate" || result.status === "pending")
        playTone("warn", soundOn);
      else playTone("error", soundOn);
    },
    [scanTicketCode, activeEventId, soundOn]
  );

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraHint("Kamera tidak didukung browser ini. Gunakan pencarian manual.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraHint("Izin kamera ditolak. Gunakan pencarian manual di bawah.");
      setCameraActive(false);
    }
  };

  useEffect(() => () => stopCamera(), [stopCamera]);

  useEffect(() => {
    if (!cameraActive) return;
    const BarcodeDetectorCtor = (
      window as unknown as {
        BarcodeDetector?: new (opts: { formats: string[] }) => {
          detect: (src: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
        };
      }
    ).BarcodeDetector;
    if (!BarcodeDetectorCtor) return;

    const detector = new BarcodeDetectorCtor({ formats: ["qr_code"] });
    let active = true;
    const interval = setInterval(async () => {
      if (!active || !videoRef.current || videoRef.current.readyState < 2) return;
      try {
        const codes = await detector.detect(videoRef.current);
        if (codes[0]?.rawValue) {
          const val = codes[0].rawValue;
          const now = Date.now();
          if (val !== lastScanRef.current.code || now - lastScanRef.current.ts > 2500) {
            lastScanRef.current = { code: val, ts: now };
            triggerScan(val);
          }
        }
      } catch {
        // ignore frame errors
      }
    }, 500);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [cameraActive, triggerScan]);

  const manualMatches = useMemo(() => {
    const q = manualQuery.trim().toLowerCase();
    if (!q) return attendees.slice(0, 4);
    return attendees.filter(
      (a) =>
        a.bookingCode.toLowerCase().includes(q) ||
        a.buyerName.toLowerCase().includes(q)
    );
  }, [attendees, manualQuery]);

  if (!account || !activeEvent) {
    return (
      <SelectEventPrompt
        heading="Pilih Event"
        subtitle="Pilih event untuk memvalidasi tiket di gerbang check-in."
      />
    );
  }

  return (
    <main className="mx-auto max-w-xl space-y-5">
      {/* FULL-SCREEN FLASH FEEDBACK */}
      {flashResult && (
        <div
          onClick={() => setFlashResult(null)}
          role="alertdialog"
          aria-modal="true"
          className={`fixed inset-0 z-50 flex items-center justify-center p-5 cursor-pointer ${
            flashResult.status === "valid"
              ? "bg-[#00E588]"
              : flashResult.status === "not_found" || flashResult.status === "wrong_event"
                ? "bg-[#FF3B30]"
                : "bg-[#FFE600]"
          }`}
        >
          <div className="nb-card max-w-md w-full bg-white p-6 sm:p-7 text-center space-y-4">
            {flashResult.status === "valid" && (
              <>
                <CheckCircle2 className="h-14 w-14 mx-auto text-[#00E588] fill-[#111111]" />
                <p className="font-mono text-xs font-extrabold uppercase text-[#0044FF]">
                  Tiket Valid • Check-in Sukses
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold break-words">
                  {flashResult.attendee.buyerName}
                </h2>
                <p className="font-mono text-xs sm:text-sm font-bold text-[#111111]/75 break-words">
                  {flashResult.attendee.tierName} • {flashResult.attendee.bookingCode}
                </p>
              </>
            )}

            {flashResult.status === "duplicate" && (
              <>
                <AlertTriangle className="h-14 w-14 mx-auto text-[#111111]" />
                <p className="font-mono text-xs font-extrabold uppercase">Sudah Dipakai</p>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold break-words">
                  {flashResult.attendee.buyerName}
                </h2>
                <p className="text-sm text-[#111111]/70 break-words">
                  Check-in: {flashResult.attendee.checkedInAt || "-"}
                </p>
              </>
            )}

            {flashResult.status === "pending" && (
              <>
                <AlertTriangle className="h-14 w-14 mx-auto text-[#111111]" />
                <p className="font-mono text-xs font-extrabold uppercase">
                  Pembayaran Belum Lunas
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold break-words">
                  {flashResult.attendee.buyerName}
                </h2>
              </>
            )}

            {flashResult.status === "wrong_event" && (
              <>
                <XCircle className="h-14 w-14 mx-auto text-[#FF3B30]" />
                <p className="font-mono text-xs font-extrabold uppercase text-[#FF3B30]">
                  Salah Event
                </p>
                <p className="font-mono text-sm font-bold break-all">{flashResult.code}</p>
                <p className="text-xs text-[#111111]/70 break-words">
                  Terdaftar di: {flashResult.eventTitle}
                </p>
              </>
            )}

            {flashResult.status === "not_found" && (
              <>
                <XCircle className="h-14 w-14 mx-auto text-[#FF3B30]" />
                <p className="font-mono text-xs font-extrabold uppercase text-[#FF3B30]">
                  Tiket Tidak Ditemukan
                </p>
                <p className="font-mono text-sm font-bold break-all">{flashResult.code}</p>
              </>
            )}

            <button
              type="button"
              onClick={() => setFlashResult(null)}
              className="nb-btn w-full bg-[#111111] py-3 font-display text-xs font-extrabold uppercase text-white"
            >
              Lanjut Scan
            </button>
          </div>
        </div>
      )}

      {/* Clean Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase break-words">
            QR Scanner
          </h1>
          <p className="font-mono text-xs text-[#111111]/60 mt-0.5">
            {checkedInCount}/{attendees.length} sudah check-in
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          aria-label="Suara beep"
          className={`nb-btn shrink-0 p-2.5 ${soundOn ? "bg-[#00E588]" : "bg-white"}`}
        >
          {soundOn ? (
            <Volume2 className="h-5 w-5" strokeWidth={2.5} />
          ) : (
            <VolumeX className="h-5 w-5" strokeWidth={2.5} />
          )}
        </button>
      </header>

      {/* Camera Box */}
      <section className="nb-card bg-white overflow-hidden">
        <div className="relative aspect-[4/3] w-full bg-[#111111] flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`h-full w-full object-cover ${cameraActive ? "block" : "hidden"}`}
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-44 w-44 sm:h-52 sm:w-52 rounded-2xl border-4 border-[#00E588]" />
          </div>
          {!cameraActive && (
            <div className="relative z-10 text-center px-6 space-y-2">
              <QrCode className="h-9 w-9 text-[#00E588] mx-auto" />
              <p className="text-xs text-white/80 max-w-xs mx-auto">{cameraHint}</p>
            </div>
          )}
        </div>

        <div className="p-4 bg-[#F8F8F6] border-t-2 border-[#111111]">
          {!cameraActive ? (
            <button
              type="button"
              onClick={startCamera}
              className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#0044FF] py-3 font-display text-xs font-extrabold uppercase text-white"
            >
              <Camera className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              Aktifkan Kamera
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="nb-btn w-full inline-flex items-center justify-center gap-2 bg-[#FF3B30] py-3 font-display text-xs font-extrabold uppercase text-white"
            >
              <CameraOff className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              Matikan Kamera
            </button>
          )}
        </div>
      </section>

      {/* Manual Search */}
      <section className="nb-card bg-white p-5 space-y-4">
        <h2 className="font-display text-base font-extrabold uppercase">
          Pencarian Manual
        </h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manualQuery.trim()) triggerScan(manualQuery.trim());
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1 min-w-0">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#111111]/55"
              strokeWidth={2.5}
            />
            <input
              type="text"
              value={manualQuery}
              onChange={(e) => setManualQuery(e.target.value)}
              placeholder="Nama atau kode tiket..."
              className="nb-input w-full py-2.5 pl-9 pr-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="nb-btn shrink-0 bg-[#0044FF] px-4 py-2.5 font-display text-xs font-extrabold uppercase text-white"
          >
            Scan
          </button>
        </form>

        <div className="space-y-2">
          {manualMatches.map((a) => (
            <div
              key={a.id}
              className="rounded-lg border border-[#111111]/20 bg-[#F8F8F6] px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{a.buyerName}</p>
                <p className="font-mono text-xs text-[#111111]/60 truncate">
                  {a.bookingCode} • {a.tierName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => triggerScan(a.bookingCode)}
                className={`nb-btn shrink-0 px-3 py-1.5 font-display text-[11px] font-bold uppercase ${
                  a.status === "Sudah Check-in" ? "bg-[#FFE600]" : "bg-[#00E588]"
                }`}
              >
                {a.status === "Sudah Check-in" ? "Sudah" : "Check-in"}
              </button>
            </div>
          ))}
          {manualMatches.length === 0 && (
            <p className="text-xs text-[#111111]/60 text-center py-4">
              Belum ada peserta terdaftar.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
