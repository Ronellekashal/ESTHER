"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Save, AlertTriangle } from "lucide-react";
import type { WeddingSettings } from "@/types/database";
import {
  COUPLE_PHOTO_URLS,
  getApprovedCouplePhotoUrl,
} from "@/lib/couple-photos";

export function AdminSettingsClient({
  initialSettings,
  supabaseConfigured,
  serviceRoleConfigured,
  serviceRoleMisconfigured,
  waConfigured,
}: {
  initialSettings: WeddingSettings;
  supabaseConfigured: boolean;
  serviceRoleConfigured: boolean;
  serviceRoleMisconfigured: boolean;
  waConfigured: boolean;
}) {
  const [form, setForm] = useState({
    ...initialSettings,
    hero_image_url: getApprovedCouplePhotoUrl(initialSettings.hero_image_url),
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setFeedback(
        res.ok
          ? "Paramètres du mariage enregistrés avec succès."
          : `Erreur : ${data.error}`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
          Paramètres du Mariage
        </h1>
        <p className="text-sm text-[#420D1C]/75">
          Personnalisez les prénoms des mariés, la date, la date limite RSVP et
          les textes officiels sans modifier le code.
        </p>
      </div>

      {/* État des services externes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          className={`p-4 rounded-2xl border flex items-center gap-3 text-sm ${
            supabaseConfigured
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          {supabaseConfigured ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          )}
          <span>
            PostgreSQL / Supabase :{" "}
            <strong>
              {supabaseConfigured
                ? serviceRoleConfigured
                  ? "Connecté (Client + Serveur)"
                  : serviceRoleMisconfigured
                    ? "Connecté (clé service_role invalide)"
                    : "Connecté (session admin)"
                : "Non configuré"}
            </strong>
          </span>
        </div>

        <div
          className={`p-4 rounded-2xl border flex items-center gap-3 text-sm ${
            waConfigured
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          {waConfigured ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          )}
          <span>
            API WhatsApp Business :{" "}
            <strong>{waConfigured ? "Configurée" : "En attente de clés"}</strong>
          </span>
        </div>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-[#F7E3B5]/60 border border-[#EBC1B7] text-sm text-[#420D1C]">
          {feedback}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-[#EBC1B7] p-6 sm:p-8 shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#420D1C] mb-1">
              Prénom du marié
            </label>
            <input
              type="text"
              required
              value={form.groom_first_name}
              onChange={(e) =>
                setForm({ ...form, groom_first_name: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#420D1C] mb-1">
              Prénom de la mariée
            </label>
            <input
              type="text"
              required
              value={form.bride_first_name}
              onChange={(e) =>
                setForm({ ...form, bride_first_name: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#420D1C] mb-1">
              Date du mariage
            </label>
            <input
              type="date"
              required
              value={form.wedding_date}
              onChange={(e) =>
                setForm({ ...form, wedding_date: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#420D1C] mb-1">
              Date limite RSVP
            </label>
            <input
              type="text"
              required
              value={form.rsvp_deadline}
              onChange={(e) =>
                setForm({ ...form, rsvp_deadline: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#420D1C] mb-1">
            Slogan
          </label>
          <input
            type="text"
            required
            value={form.slogan}
            onChange={(e) => setForm({ ...form, slogan: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#420D1C] mb-1">
            Photo principale d&apos;accueil
          </label>
          <select
            value={form.hero_image_url || COUPLE_PHOTO_URLS[0]}
            onChange={(e) =>
              setForm({ ...form, hero_image_url: e.target.value })
            }
            className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
          >
            {COUPLE_PHOTO_URLS.map((photoUrl, index) => (
              <option key={photoUrl} value={photoUrl}>
                Photo du couple {index + 1}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#420D1C] mb-1">
            Message d&apos;invitation PDF
          </label>
          <textarea
            rows={3}
            required
            value={form.invitation_message}
            onChange={(e) =>
              setForm({ ...form, invitation_message: e.target.value })
            }
            className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#420D1C] text-[#F7E3B5] text-sm font-semibold hover:bg-[#8E303D]"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Enregistrer les paramètres
        </button>
      </form>
    </div>
  );
}
