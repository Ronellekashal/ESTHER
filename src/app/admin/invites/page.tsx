"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Download,
  FileText,
  Loader2,
  Plus,
  Search,
  Send,
  Trash2,
  Upload,
  Edit3,
} from "lucide-react";
import type { Guest, GuestCategory, Invitation } from "@/types/database";

type GuestRow = Guest & {
  category?: GuestCategory | null;
  invitation?: Invitation | Invitation[] | null;
};

export default function AdminGuestsPage() {
  const [guests, setGuests] = useState<GuestRow[]>([]);
  const [categories, setCategories] = useState<GuestCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRsvp, setFilterRsvp] = useState("all");
  const [filterCat, setFilterCat] = useState("all");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Formulaire ajout / édition
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [coupleName, setCoupleName] = useState("");
  const [countryCode, setCountryCode] = useState("+33");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [allocatedSeats, setAllocatedSeats] = useState(2);
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadGuests = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/guests", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setGuests(data.guests || []);
        setCategories(data.categories || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuests();
  }, []);

  const totalSeats = useMemo(
    () => guests.reduce((sum, g) => sum + (g.allocated_seats || 0), 0),
    [guests]
  );

  const filtered = useMemo(() => {
    return guests.filter((g) => {
      if (filterRsvp !== "all" && g.rsvp_status !== filterRsvp) return false;
      if (filterCat !== "all" && g.category_id !== filterCat) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          g.full_name.toLowerCase().includes(q) ||
          (g.couple_or_family_name || "").toLowerCase().includes(q) ||
          g.whatsapp_e164.includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [guests, filterRsvp, filterCat, search]);

  const resetForm = () => {
    setEditingId(null);
    setFullName("");
    setCoupleName("");
    setCountryCode("+33");
    setWhatsappNumber("");
    setCategoryId("");
    setAllocatedSeats(2);
    setConsent(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      const payload = {
        id: editingId || undefined,
        full_name: fullName,
        couple_or_family_name: coupleName || null,
        country_code: countryCode,
        whatsapp_number: whatsappNumber,
        category_id: categoryId || null,
        allocated_seats: allocatedSeats,
        whatsapp_consent: consent,
      };

      const res = await fetch("/api/admin/guests", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(`Erreur : ${data.error}`);
        return;
      }

      setFeedback(
        editingId
          ? "Invité mis à jour avec succès."
          : "Invité ajouté et invitation personnalisée créée !"
      );
      resetForm();
      await loadGuests();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Supprimer l'invité ${name} ?`)) return;
    const res = await fetch(`/api/admin/guests?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedback(`Invité ${name} supprimé.`);
      await loadGuests();
    }
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/guests/import", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (res.ok) {
      setFeedback(
        `Import terminé : ${data.imported} ajoutés, ${data.skippedDuplicates} doublons ignorés.`
      );
      await loadGuests();
    } else {
      setFeedback(`Erreur import : ${data.error}`);
    }
  };

  const handleGenerateSinglePdf = async (guestId: string) => {
    setFeedback("Génération du PDF en cours...");
    const res = await fetch("/api/admin/invitations/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guest_ids: [guestId] }),
    });
    const data = await res.json();
    if (res.ok) {
      setFeedback(`PDF généré (${data.generatedCount}).`);
      await loadGuests();
    } else {
      setFeedback(`Erreur PDF : ${data.error}`);
    }
  };

  const handleSendWhatsApp = async (guestId: string) => {
    setFeedback("Envoi WhatsApp en cours...");
    const res = await fetch("/api/admin/whatsapp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guest_ids: [guestId] }),
    });
    const data = await res.json();
    if (res.ok && data.results?.[0]) {
      const r = data.results[0];
      setFeedback(
        r.status === "sent"
          ? `Invitation envoyée sur WhatsApp à ${r.guestName}.`
          : `Statut WhatsApp (${r.guestName}) : ${r.status} — ${r.errorMessage || ""}`
      );
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
            GESTION DES INVITÉS
          </h1>
          <p className="text-sm text-[#420D1C]/75">
            Objectif : <strong>150 couples / 300 invités</strong> (1 invitation
            avec numéro unique &amp; QR code par couple). Actuellement :{" "}
            <strong>{guests.length} / 150 invitations</strong> ({totalSeats} /
            300 places).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#EBC1B7] bg-white text-xs font-semibold text-[#420D1C] cursor-pointer hover:bg-[#F7E3B5]/40">
            <Upload className="w-4 h-4" />
            Importer Excel (.xlsx)
            <input
              type="file"
              accept=".xlsx"
              className="hidden"
              onChange={handleImportExcel}
            />
          </label>
          <a
            href="/api/admin/guests/export"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#626B35] text-white text-xs font-semibold hover:bg-[#4c5428]"
          >
            <Download className="w-4 h-4" />
            Exporter Excel
          </a>
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-[#F7E3B5]/60 border border-[#EBC1B7] text-sm text-[#420D1C]">
          {feedback}
        </div>
      )}

      {/* Formulaire d'ajout / modification */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-[#EBC1B7] p-6 shadow-sm space-y-4"
      >
        <h2 className="font-serif-title text-xl font-bold text-[#420D1C]">
          {editingId ? "Modifier l'invité" : "Ajouter un nouvel invité"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nom de l'invité *"
            className="px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
          />
          <input
            type="text"
            value={coupleName}
            onChange={(e) => setCoupleName(e.target.value)}
            placeholder="Nom du couple ou de la famille"
            className="px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
          />
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              placeholder="+33"
              className="w-24 px-3 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
            />
            <input
              type="tel"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="Numéro WhatsApp *"
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
            />
          </div>

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm bg-white"
          >
            <option value="">Catégorie...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1}
            max={20}
            required
            value={allocatedSeats}
            onChange={(e) => setAllocatedSeats(Number(e.target.value))}
            placeholder="Nombre de places"
            className="px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
          />

          <label className="flex items-center gap-2 text-xs text-[#420D1C] px-2">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="rounded"
            />
            Consentement communications WhatsApp
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#420D1C] text-[#F7E3B5] text-sm font-semibold hover:bg-[#8E303D] transition disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            {editingId ? "Enregistrer les modifications" : "Ajouter l'invité"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-5 py-2.5 rounded-full border border-[#EBC1B7] text-sm text-[#420D1C]"
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      {/* Filtres et recherche */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#8E303D] absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou numéro WhatsApp..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#EBC1B7] bg-white text-sm"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="px-4 py-2.5 rounded-full border border-[#EBC1B7] bg-white text-sm"
        >
          <option value="all">Toutes catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select
          value={filterRsvp}
          onChange={(e) => setFilterRsvp(e.target.value)}
          className="px-4 py-2.5 rounded-full border border-[#EBC1B7] bg-white text-sm"
        >
          <option value="all">Tous statuts RSVP</option>
          <option value="confirmed">Confirmés</option>
          <option value="pending">En attente</option>
          <option value="declined">Absents</option>
        </select>
      </div>

      {/* Tableau des invités */}
      <div className="bg-white rounded-3xl border border-[#EBC1B7] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#420D1C] text-[#F7E3B5] text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Invité</th>
                <th className="px-4 py-3.5">WhatsApp</th>
                <th className="px-4 py-3.5">Catégorie</th>
                <th className="px-4 py-3.5">Places</th>
                <th className="px-4 py-3.5">RSVP</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBC1B7]/40">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#420D1C]/60">
                    Chargement...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#420D1C]/60">
                    Aucun invité trouvé.
                  </td>
                </tr>
              ) : (
                filtered.map((g) => (
                  <tr key={g.id} className="hover:bg-[#FFFBF7]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#420D1C]">{g.full_name}</p>
                      {g.couple_or_family_name && (
                        <p className="text-xs text-[#420D1C]/65">
                          {g.couple_or_family_name}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {g.whatsapp_e164}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {g.category?.label || "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {g.allocated_seats}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          g.rsvp_status === "confirmed"
                            ? "bg-emerald-100 text-emerald-800"
                            : g.rsvp_status === "declined"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {g.rsvp_status === "confirmed"
                          ? "Confirmé"
                          : g.rsvp_status === "declined"
                          ? "Absent"
                          : "En attente"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleGenerateSinglePdf(g.id)}
                        title="Générer PDF"
                        className="p-2 rounded-lg hover:bg-[#F7E3B5]/50 text-[#420D1C]"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendWhatsApp(g.id)}
                        title="Envoyer sur WhatsApp"
                        className="p-2 rounded-lg hover:bg-emerald-50 text-emerald-700"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(g.id);
                          setFullName(g.full_name);
                          setCoupleName(g.couple_or_family_name || "");
                          setCountryCode(g.country_code);
                          setWhatsappNumber(g.whatsapp_number);
                          setCategoryId(g.category_id || "");
                          setAllocatedSeats(g.allocated_seats);
                          setConsent(g.whatsapp_consent);
                        }}
                        title="Modifier"
                        className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-700"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(g.id, g.full_name)}
                        title="Supprimer"
                        className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
