"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, QrCode, ShieldAlert, XCircle } from "lucide-react";

interface CheckinResult {
  status:
    | "accepted"
    | "rejected_capacity"
    | "rejected_revoked"
    | "rejected_declined";
  guest_name: string;
  couple_or_family_name?: string | null;
  allocated_seats: number;
  already_entered: number;
  total_entered_after: number;
  remaining_seats: number;
  rsvp_status: string;
}

export default function AdminQrCodesPage() {
  const [code, setCode] = useState("");
  const [seatsEntering, setSeatsEntering] = useState(1);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<CheckinResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<unknown>(null);

  const verifyCode = async (checkinCode: string) => {
    setError(null);
    setResult(null);
    const res = await fetch("/api/admin/qr-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        checkin_code: checkinCode.trim(),
        seats_entering: seatsEntering,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Code invalide.");
      return;
    }
    setResult(data.result);
  };

  useEffect(() => {
    if (!scanning) return;
    let active = true;

    (async () => {
      const { Html5Qrcode } = await import("html5-qrcode");
      if (!active) return;
      const qr = new Html5Qrcode("qr-reader-container");
      scannerRef.current = qr;
      try {
        await qr.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          async (decodedText) => {
            setCode(decodedText);
            setScanning(false);
            await qr.stop().catch(() => {});
            await verifyCode(decodedText);
          },
          () => {}
        );
      } catch {
        setError(
          "Caméra inaccessible. Utilisez la saisie manuelle du code de contrôle."
        );
        setScanning(false);
      }
    })();

    return () => {
      active = false;
      const qr = scannerRef.current as { stop?: () => Promise<void> } | null;
      qr?.stop?.().catch(() => {});
    };
  }, [scanning]);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
          Contrôle d&apos;Entrée par QR Code
        </h1>
        <p className="text-sm text-[#420D1C]/75">
          Scannez le QR code de contrôle figurant sur l&apos;invitation PDF pour
          valider l&apos;entrée et empêcher tout dépassement de places.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#EBC1B7] p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setScanning((v) => !v)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#420D1C] text-[#F7E3B5] text-sm font-semibold hover:bg-[#8E303D]"
          >
            <Camera className="w-4 h-4" />
            {scanning ? "Arrêter la caméra" : "Activer le scanner caméra"}
          </button>

          <div className="flex items-center gap-2 text-sm">
            <label className="font-medium text-[#420D1C]">
              Personnes entrant :
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={seatsEntering}
              onChange={(e) => setSeatsEntering(Number(e.target.value))}
              className="w-20 px-3 py-2 rounded-xl border border-[#EBC1B7] font-semibold"
            />
          </div>
        </div>

        {scanning && (
          <div
            id="qr-reader-container"
            className="w-full max-w-sm mx-auto rounded-2xl overflow-hidden border border-[#EBC1B7]"
          />
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            verifyCode(code);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <QrCode className="w-4 h-4 text-[#8E303D] absolute left-3.5 top-3.5" />
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Saisir le code contrôle (ex. WE-CHK-XXXXXX-XXXXXX)"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#EBC1B7] text-sm font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#626B35] text-white text-sm font-semibold hover:bg-[#4c5428]"
          >
            Vérifier l&apos;entrée
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-center gap-2">
            <XCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        {result && (
          <div
            className={`p-5 rounded-2xl border-2 space-y-2 ${
              result.status === "accepted"
                ? "bg-emerald-50 border-emerald-400 text-emerald-950"
                : "bg-red-50 border-red-400 text-red-950"
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-base">
              {result.status === "accepted" ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  ENTRÉE AUTORISÉE
                </>
              ) : (
                <>
                  <ShieldAlert className="w-6 h-6 text-red-600" />
                  ENTRÉE REFUSÉE ({result.status})
                </>
              )}
            </div>
            <p className="text-sm">
              <strong>Invité :</strong> {result.guest_name}{" "}
              {result.couple_or_family_name
                ? `(${result.couple_or_family_name})`
                : ""}
            </p>
            <p className="text-sm">
              <strong>Places attribuées :</strong> {result.allocated_seats} •{" "}
              <strong>Total entré :</strong> {result.total_entered_after} •{" "}
              <strong>Places restantes :</strong> {result.remaining_seats}
            </p>
            <p className="text-xs uppercase tracking-wider">
              Statut RSVP : {result.rsvp_status}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
