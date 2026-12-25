"use client";

import React, { useState } from "react";
import { Check, Wine, Loader2, Sparkles } from "lucide-react";
import type { Drink, Participant } from "@/types/database";

interface DrinkSelectorProps {
  drinks: Drink[];
  accessToken?: string | null;
  participants?: Participant[];
  initialSelections?: Array<{ participant_id: string; drink_id: string }>;
  readOnlyPreview?: boolean;
}

export function DrinkSelector({
  drinks,
  accessToken,
  participants = [],
  initialSelections = [],
  readOnlyPreview = false,
}: DrinkSelectorProps) {
  const [selectedMap, setSelectedMap] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const s of initialSelections) {
      map[s.participant_id] = s.drink_id;
    }
    return map;
  });

  const [activeParticipantId, setActiveParticipantId] = useState<string>(
    participants[0]?.id || ""
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const canSelect = Boolean(accessToken && participants.length > 0 && !readOnlyPreview);

  const handleSelectDrink = (drinkId: string) => {
    if (!canSelect || !activeParticipantId) return;
    setFeedback(null);
    setSelectedMap((prev) => ({
      ...prev,
      [activeParticipantId]: drinkId,
    }));
  };

  const handleConfirm = async () => {
    if (!accessToken) return;
    setFeedback(null);

    const selections = Object.entries(selectedMap)
      .filter(([pid, did]) => Boolean(pid && did))
      .map(([participant_id, drink_id]) => ({ participant_id, drink_id }));

    if (selections.length === 0) {
      setFeedback({
        type: "error",
        text: "Veuillez sélectionner une boisson préférée avant de confirmer.",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/drinks/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_token: accessToken,
          selections,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Erreur lors de l'enregistrement.",
        });
        return;
      }
      setFeedback({
        type: "success",
        text: "Votre choix de boisson pour la soirée a bien été enregistré ! Santé 🥂",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Erreur réseau lors de l'enregistrement de votre choix.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="boissons"
      className="rounded-3xl black-elegance-bg border border-zinc-800 p-6 sm:p-10 text-white shadow-2xl"
    >
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-[#EBC1B7]">
            <Sparkles className="w-3.5 h-3.5" />
            Mariage Civil • Menu Cocktails
          </span>
          <h2 className="mt-2 font-serif-title text-3xl sm:text-4xl font-bold text-white">
            🥂 CHOISISSEZ VOTRE BOISSON POUR LE MARIAGE CIVIL
          </h2>
          <p className="mt-2 text-sm text-[#F7E3B5]/90 max-w-2xl mx-auto">
            Chaque participant confirmé au mariage civil peut sélectionner son
            cocktail préféré ci-dessous (un choix par personne).
          </p>
        </div>

        {/* Affiche officielle du menu cocktails du mariage civil */}
        <div className="max-w-md mx-auto rounded-3xl overflow-hidden border-2 border-[#F7E3B5]/60 bg-white shadow-xl">
          <img
            src="/images/couple/menu-cocktails-civil.jpg"
            alt="Menu officiel des cocktails pour le mariage civil"
            className="w-full h-auto object-contain"
          />
        </div>

        {/* Sélecteur de participant pour les couples/familles */}
        {canSelect && participants.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2">
            {participants.map((p) => {
              const hasPicked = Boolean(selectedMap[p.id]);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveParticipantId(p.id)}
                  className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all flex items-center gap-2 border ${
                    activeParticipantId === p.id
                      ? "bg-white text-black border-white shadow"
                      : "bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500"
                  }`}
                >
                  <span>{p.full_name}</span>
                  {hasPicked && (
                    <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {!canSelect && (
          <div className="p-4 rounded-2xl bg-white/5 border border-white/15 text-center text-sm text-zinc-300">
            {accessToken
              ? "Confirmez d'abord votre présence ci-dessus (section RSVP) pour attribuer une boisson à chaque participant."
              : "Pour enregistrer votre choix de boisson personnel, accédez au site via le lien unique de votre invitation PDF ou saisissez votre code d'accès sur la page RSVP."}
          </div>
        )}

        {drinks.length === 0 ? (
          <div className="text-center py-10 text-zinc-400 text-sm">
            La carte des boissons est en cours de préparation par les mariés.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {drinks.map((drink) => {
              const isSelected =
                canSelect && selectedMap[activeParticipantId] === drink.id;
              return (
                <button
                  key={drink.id}
                  type="button"
                  disabled={!canSelect}
                  onClick={() => handleSelectDrink(drink.id)}
                  className={`group relative text-left rounded-2xl overflow-hidden border transition-all flex flex-col ${
                    isSelected
                      ? "border-[#F7E3B5] bg-zinc-900 ring-2 ring-[#F7E3B5] scale-[1.02] shadow-xl"
                      : "border-zinc-800 bg-zinc-900/70 hover:border-zinc-600"
                  } ${!canSelect ? "cursor-default" : "cursor-pointer"}`}
                >
                  <div className="aspect-[4/3] w-full bg-zinc-800 relative overflow-hidden flex items-center justify-center">
                    {drink.image_url ? (
                      <img
                        src={drink.image_url}
                        alt={drink.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <Wine className="w-10 h-10 text-zinc-500" />
                    )}
                    {isSelected && (
                      <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#F7E3B5] text-[#420D1C] flex items-center justify-center shadow">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </span>
                    )}
                    <span className="absolute bottom-2 left-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/70 text-zinc-200 border border-white/10">
                      {drink.category}
                    </span>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif-title font-semibold text-base text-white">
                        {drink.name}
                      </h3>
                      {drink.description && (
                        <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                          {drink.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {feedback && (
          <div
            className={`p-4 rounded-2xl text-sm text-center ${
              feedback.type === "success"
                ? "bg-emerald-950/70 border border-emerald-600 text-emerald-200"
                : "bg-red-950/70 border border-red-600 text-red-200"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {canSelect && drinks.length > 0 && (
          <div className="flex justify-center">
            <button
              type="button"
              disabled={saving}
              onClick={handleConfirm}
              className="px-8 py-4 rounded-full bg-[#F7E3B5] text-[#420D1C] font-bold text-sm tracking-wide hover:bg-white transition-colors shadow-lg flex items-center gap-2 disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              CONFIRMER MON CHOIX
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
