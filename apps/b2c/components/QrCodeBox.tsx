"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrCodeBox({
  value,
  size = 160,
  className = "",
}: {
  value: string;
  size?: number;
  className?: string;
}) {
  const [dataUrl, setDataUrl] = useState("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      color: { dark: "#111111", light: "#FFFFFF" },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  return (
    <div
      className={`inline-flex items-center justify-center rounded-lg border-2 border-[#111111] bg-white p-2 ${className}`}
      style={{ width: size + 16, height: size + 16 }}
    >
      {dataUrl ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={dataUrl}
          alt={`QR Code ${value}`}
          width={size}
          height={size}
          className="h-full w-full object-contain"
        />
      ) : (
        <div
          className="flex items-center justify-center bg-[#F8F8F6] font-mono text-xs text-[#111111]/60"
          style={{ width: size, height: size }}
        >
          Memuat...
        </div>
      )}
    </div>
  );
}
