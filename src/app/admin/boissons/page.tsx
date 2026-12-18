"use client";

import React, { useEffect, useState } from "react";
import { Download, Loader2, Plus, Trash2, Wine } from "lucide-react";
import type { Drink } from "@/types/database";

export default function AdminDrinksPage() {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Soft");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isAlcoholic, setIsAlcoholic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadDrinks = async () => {
    const res = await fetch("/api/admin/drinks/list", { cache: "no-store" }).catch(
      () => null
    );
    if (res && res.ok) {
      const data = await res.json();
      setDrinks(data.drinks || []);
    }
  };

  useEffect(() => {
    loadDrinks();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/drinks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          description: description || null,
          image_url: imageUrl || null,
          is_alcoholic: isAlcoholic,
          is_available: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(`Erreur : ${data.error}`);
        return;
      }
      setName("");
      setDescription("");
      setImageUrl("");
      setFeedback("Boisson ajoutée avec succès.");
      await loadDrinks();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/drinks?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error);
      return;
    }
    await loadDrinks();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
            Gestion des Boissons
          </h1>
          <p className="text-sm text-[#420D1C]/75">
            Gérez la carte des boissons de la soirée et exportez les préférences
            des participants.
          </p>
        </div>

        <a
          href="/api/admin/drinks/export"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#626B35] text-white text-xs font-semibold hover:bg-[#4c5428]"
        >
          <Download className="w-4 h-4" />
          Exporter préférences Excel
        </a>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-[#F7E3B5]/60 border border-[#EBC1B7] text-sm text-[#420D1C]">
          {feedback}
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="bg-white rounded-3xl border border-[#EBC1B7] p-6 shadow-sm space-y-4"
      >
        <h2 className="font-serif-title text-xl font-bold text-[#420D1C]">
          Ajouter une boisson
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nom de la boisson *"
            className="px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm bg-white"
          >
            {["Soft", "Jus", "Eau", "Vin", "Bière", "Champagne", "Cocktail", "Autre"].map(
              (c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              )
            )}
          </select>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="URL de la photo (facultatif)"
            className="px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
          />
          <label className="flex items-center gap-2 text-xs text-[#420D1C] px-2">
            <input
              type="checkbox"
              checked={isAlcoholic}
              onChange={(e) => setIsAlcoholic(e.target.checked)}
            />
            Boisson alcoolisée
          </label>
        </div>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description courte (facultatif)"
          className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#420D1C] text-[#F7E3B5] text-sm font-semibold hover:bg-[#8E303D]"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          Ajouter la boisson
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {drinks.map((d) => (
          <div
            key={d.id}
            className="bg-white rounded-2xl border border-[#EBC1B7] p-4 flex items-center justify-between gap-3 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-[#F7E3B5]/50 flex items-center justify-center shrink-0 overflow-hidden">
                {d.image_url ? (
                  <img
                    src={d.image_url}
                    alt={d.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Wine className="w-5 h-5 text-[#420D1C]" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[#420D1C] truncate">
                  {d.name}
                </p>
                <p className="text-xs text-[#8E303D]">{d.category}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(d.id)}
              className="p-2 rounded-lg text-red-600 hover:bg-red-50"
              title="Supprimer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
