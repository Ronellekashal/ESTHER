"use client";

import React, { useEffect, useState } from "react";
import { Download, Eye, FileText, Loader2, RefreshCw } from "lucide-react";
import type { Guest, Invitation } from "@/types/database";

type GuestWithInv = Guest & {
  invitation?: Invitation | Invitation[] | null;
};

export default function AdminInvitationsPage() {
  const [guests, setGuests] = useState<GuestWithInv[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/guests", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setGuests(data.guests || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBatchGenerate = async () => {
    setGeneratingAll(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/invitations/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
      const data = await res.json();
      if (res.ok) {
        setFeedback(
          `${data.generatedCount} invitation(s) PDF A5 (2 pages) générée(s) avec succès.`
        );
        await loadData();
      } else {
        setFeedback(`Erreur : ${data.error}`);
      }
    } finally {
      setGeneratingAll(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
            Invitations PDF Personnalisées
          </h1>
          <p className="text-sm text-[#420D1C]/75">
            Format A5 vertical 2 pages — 1 seule invitation incluant les 3
            cérémonies, lien personnel et QR codes.
          </p>
        </div>

        <button
          type="button"
          disabled={generatingAll}
          onClick={handleBatchGenerate}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#420D1C] text-[#F7E3B5] text-sm font-semibold hover:bg-[#8E303D] transition disabled:opacity-60"
        >
          {generatingAll ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          Générer toutes les invitations en lot
        </button>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-[#F7E3B5]/60 border border-[#EBC1B7] text-sm text-[#420D1C]">
          {feedback}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-[#EBC1B7] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#420D1C] text-[#F7E3B5] text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Invité</th>
                <th className="px-4 py-3.5">Places</th>
                <th className="px-4 py-3.5">Statut PDF</th>
                <th className="px-4 py-3.5">Code Contrôle</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBC1B7]/40">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#420D1C]/60">
                    Chargement...
                  </td>
                </tr>
              ) : guests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#420D1C]/60">
                    Aucun invité enregistré.
                  </td>
                </tr>
              ) : (
                guests.map((g) => {
                  const inv = Array.isArray(g.invitation)
                    ? g.invitation[0]
                    : g.invitation;
                  return (
                    <tr key={g.id} className="hover:bg-[#FFFBF7]">
                      <td className="px-4 py-3 font-semibold text-[#420D1C]">
                        {g.full_name}
                      </td>
                      <td className="px-4 py-3">{g.allocated_seats}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            inv?.pdf_status === "generated"
                              ? "bg-emerald-100 text-emerald-800"
                              : inv?.pdf_status === "failed"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {inv?.pdf_status === "generated"
                            ? "Généré"
                            : inv?.pdf_status === "failed"
                            ? "Échec"
                            : "En attente"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-zinc-600">
                        {inv?.checkin_code || "—"}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <a
                          href={`/api/admin/invitations/preview/${g.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#EBC1B7] text-xs font-medium text-[#420D1C] hover:bg-[#F7E3B5]/40"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Prévisualiser
                        </a>
                        <a
                          href={`/api/admin/invitations/preview/${g.id}?download=1`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#420D1C] text-[#F7E3B5] text-xs font-medium hover:bg-[#8E303D]"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Télécharger
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
