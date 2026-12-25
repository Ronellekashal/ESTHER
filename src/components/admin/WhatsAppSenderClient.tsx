"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Loader2,
  RefreshCw,
  Send,
} from "lucide-react";
import type { WhatsAppConfigStatus } from "@/lib/whatsapp";

interface WhatsAppSenderClientProps {
  initialGuests: Array<Record<string, unknown>>;
  initialDeliveries: Array<Record<string, unknown>>;
  waConfig: WhatsAppConfigStatus;
}

export function WhatsAppSenderClient({
  initialGuests,
  initialDeliveries,
  waConfig,
}: WhatsAppSenderClientProps) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const latestDeliveryByGuest = useMemo(() => {
    const map = new Map<string, Record<string, unknown>>();
    for (const d of initialDeliveries) {
      const gid = String(d.guest_id || "");
      if (!map.has(gid)) {
        map.set(gid, d);
      }
    }
    return map;
  }, [initialDeliveries]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedIds.length === initialGuests.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(initialGuests.map((g) => String(g.id)));
    }
  };

  const handleGenerateAll = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/invitations/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          all: selectedIds.length === 0,
          guest_ids: selectedIds,
        }),
      });
      const data = await res.json();
      setFeedback(
        res.ok
          ? `${data.generatedCount} invitation(s) PDF générée(s).`
          : `Erreur : ${data.error}`
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleSend = async (ids: string[]) => {
    if (ids.length === 0) {
      setFeedback("Veuillez sélectionner au moins un invité.");
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guest_ids: ids }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(`Erreur : ${data.error}`);
        return;
      }

      const sent = (data.results || []).filter(
        (r: { status: string }) => r.status === "sent"
      ).length;
      const notConf = (data.results || []).filter(
        (r: { status: string }) => r.status === "not_configured"
      ).length;
      const failed = (data.results || []).filter(
        (r: { status: string }) => r.status === "failed"
      ).length;

      setFeedback(
        `Traitement terminé : ${sent} envoyé(s), ${notConf} non configuré(s), ${failed} échec(s).`
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
          ENVOI DES INVITATIONS WHATSAPP
        </h1>
        <p className="text-sm text-[#420D1C]/75 mt-1">
          Envoi automatique des invitations PDF personnalisées en pièce jointe
          via l&apos;API officielle WhatsApp Business Platform (Meta).
        </p>
      </div>

      {/* Bannière d'état honnête de configuration Meta */}
      {!waConfig.configured ? (
        <div className="p-5 rounded-3xl bg-amber-50 border-2 border-amber-300 text-amber-950 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            API WhatsApp Business non encore configurée
          </div>
          <p className="text-xs leading-relaxed">
            L&apos;intégration Meta Cloud API ({waConfig.apiVersion}) est prête,
            mais les variables suivantes manquent dans votre environnement :{" "}
            <strong className="font-mono">
              {waConfig.missingVars.join(", ")}
            </strong>
            . Tant qu&apos;elles ne sont pas renseignées, aucun envoi réel ne
            sera simulé comme réussi.
          </p>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2.5 text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            API WhatsApp Business configurée ({waConfig.apiVersion}) • Modèle :{" "}
            <strong>{waConfig.templateName || "Mode document direct"}</strong>
          </span>
        </div>
      )}

      {/* Boutons d'action prioritaires */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={handleGenerateAll}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#420D1C] text-[#F7E3B5] text-xs sm:text-sm font-semibold hover:bg-[#8E303D] transition disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileText className="w-4 h-4" />
          )}
          GÉNÉRER LES INVITATIONS
        </button>

        <button
          type="button"
          disabled={busy || initialGuests.length === 0}
          onClick={() => handleSend(initialGuests.map((g) => String(g.id)))}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#626B35] text-white text-xs sm:text-sm font-semibold hover:bg-[#4c5428] transition disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          ENVOYER SUR WHATSAPP
        </button>

        <button
          type="button"
          disabled={busy || selectedIds.length === 0}
          onClick={() => handleSend(selectedIds)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#8E303D] text-white text-xs sm:text-sm font-semibold hover:bg-[#420D1C] transition disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          ENVOYER LES INVITATIONS SÉLECTIONNÉES ({selectedIds.length})
        </button>

        <button
          type="button"
          onClick={() => router.refresh()}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#EBC1B7] bg-white text-[#420D1C] text-xs sm:text-sm font-semibold hover:bg-[#F7E3B5]/40 transition"
        >
          <RefreshCw className="w-4 h-4" />
          CONSULTER LES STATUTS
        </button>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-[#F7E3B5]/60 border border-[#EBC1B7] text-sm text-[#420D1C]">
          {feedback}
        </div>
      )}

      {/* Tableau des statuts */}
      <div className="bg-white rounded-3xl border border-[#EBC1B7] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#420D1C] text-[#F7E3B5] text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">
                  <input
                    type="checkbox"
                    checked={
                      initialGuests.length > 0 &&
                      selectedIds.length === initialGuests.length
                    }
                    onChange={toggleAll}
                  />
                </th>
                <th className="px-4 py-3.5">Nom de l&apos;invité</th>
                <th className="px-4 py-3.5">Numéro WhatsApp</th>
                <th className="px-4 py-3.5">Places</th>
                <th className="px-4 py-3.5">Statut PDF</th>
                <th className="px-4 py-3.5">Statut WhatsApp</th>
                <th className="px-4 py-3.5">Date d&apos;envoi</th>
                <th className="px-4 py-3.5 text-right">Envoi direct</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBC1B7]/40">
              {initialGuests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-[#420D1C]/60">
                    Aucun invité enregistré. Ajoutez des invités dans « Gestion
                    des invités ».
                  </td>
                </tr>
              ) : (
                initialGuests.map((g) => {
                  const gid = String(g.id);
                  const inv = Array.isArray(g.invitation)
                    ? g.invitation[0]
                    : (g.invitation as Record<string, unknown> | null);
                  const del = latestDeliveryByGuest.get(gid);
                  const waStatus = del ? String(del.status) : "non_envoye";

                  return (
                    <tr key={gid} className="hover:bg-[#FFFBF7]">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(gid)}
                          onChange={() => toggleSelect(gid)}
                        />
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#420D1C]">
                        {String(g.full_name)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {String(g.whatsapp_e164)}
                      </td>
                      <td className="px-4 py-3">{Number(g.allocated_seats)}</td>
                      <td className="px-4 py-3 text-xs">
                        {inv?.pdf_status === "generated"
                          ? "✅ Généré"
                          : "⏳ En attente"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            waStatus === "delivered" || waStatus === "read"
                              ? "bg-emerald-100 text-emerald-800"
                              : waStatus === "sent"
                              ? "bg-blue-100 text-blue-800"
                              : waStatus === "not_configured"
                              ? "bg-amber-100 text-amber-800"
                              : waStatus === "failed"
                              ? "bg-red-100 text-red-800"
                              : "bg-zinc-100 text-zinc-700"
                          }`}
                        >
                          {waStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600">
                        {del?.sent_at
                          ? new Date(String(del.sent_at)).toLocaleString("fr-FR")
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <a
                          href={`/api/admin/invitations/preview/${gid}?download=1`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#EBC1B7] text-[11px] font-semibold text-[#420D1C] hover:bg-[#F7E3B5]/40"
                        >
                          PDF
                        </a>
                        <a
                          href={`https://wa.me/${String(g.whatsapp_e164).replace(/\D/g, "")}?text=${encodeURIComponent(
                            `💍 INVITATION OFFICIELLE\n\nCher(e) ${String(g.full_name)},\n\nC'est avec une immense joie que nous vous invitons à célébrer le mariage de Hervé & Esther.\n\nAccédez à votre invitation numérique et confirmez votre présence pour le mariage civil ici :\n${typeof window !== "undefined" ? window.location.origin : "https://esther-kwbg.vercel.app"}/invitation?token=${String(inv?.access_token || "")}\n\nAvec toute notre affection,\nHervé & Esther ❤️`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#626B35] text-white text-[11px] font-semibold hover:bg-[#4c5428]"
                        >
                          WhatsApp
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
