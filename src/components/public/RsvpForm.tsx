"use client";

import React, { useState } from "react";
import { CheckCircle2, Users, XCircle, AlertTriangle, Loader2 } from "lucide-react";
import type { Guest, Participant, RsvpRecord } from "@/types/database";

interface RsvpFormProps {
  accessToken: string;
  guest: Guest;
  existingRsvp: RsvpRecord | null;
  existingParticipants: Participant[];
  rsvpDeadline: string;
  onSuccess?: () => void;
}

export function RsvpForm({
  accessToken,
  guest,
  existingRsvp,
  existingParticipants,
  rsvpDeadline,
  onSuccess,
}: RsvpFormProps) {
  const isDeadlinePassed =
    Boolean(rsvpDeadline) && Date.now() > new Date(rsvpDeadline).getTime();

  const [attending, setAttending] = useState<boolean>(
    existingRsvp ? existingRsvp.attending : true
  );
  const [seatsCount, setSeatsCount] = useState<number>(
    existingRsvp && existingRsvp.attending
      ? existingRsvp.confirmed_seats
      : Math.min(guest.allocated_seats, existingParticipants.length || guest.allocated_seats)
  );
  const [participantNames, setParticipantNames] = useState<string[]>(() => {
    if (existingParticipants.length > 0) {
      return existingParticipants.map((p) => p.full_name);
    }
    return Array.from({ length: guest.allocated_seats }, (_, idx) =>
      idx === 0 ? guest.full_name : ""
    );
  });
  const [dietaryNotes, setDietaryNotes] = useState(
    existingRsvp?.dietary_notes || ""
  );
  const [message, setMessage] = useState(existingRsvp?.message || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);

  const handleSeatsChange = (nextCount: number) => {
    const clamped = Math.max(1, Math.min(guest.allocated_seats, nextCount));
    setSeatsCount(clamped);
    setParticipantNames((prev) => {
      const copy = [...prev];
      while (copy.length < clamped) {
        copy.push("");
      }
      return copy.slice(0, clamped);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedSuccess(null);

    if (isDeadlinePassed) {
      setError(
        "La date limite de confirmation de présence est dépassée. Veuillez contacter les mariés."
      );
      return;
    }

    const activeNames = attending
      ? participantNames
          .slice(0, seatsCount)
          .map((n, idx) => n.trim() || `${guest.full_name} (Invité ${idx + 1})`)
      : [];

    setSubmitting(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_token: accessToken,
          attending,
          participant_names: activeNames,
          dietary_notes: dietaryNotes.trim() || null,
          message: message.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'enregistrer votre confirmation.");
        return;
      }

      setSavedSuccess(
        attending
          ? `Merci ${guest.full_name} ! Votre présence pour ${activeNames.length} ${
              activeNames.length > 1 ? "personnes" : "personne"
            } au mariage civil a bien été enregistrée.`
          : `Merci ${guest.full_name} pour votre réponse. Nous regrettons votre absence au mariage civil et pensons bien à vous.`
      );
      onSuccess?.();
    } catch {
      setError("Erreur réseau lors de l'enregistrement de votre RSVP.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="rsvp"
      className="bg-white rounded-3xl border-2 border-[#EBC1B7] p-6 sm:p-10 shadow-sm"
    >
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <span className="text-xs uppercase tracking-[0.2em] text-[#8E303D] font-semibold">
            Confirmation de présence — Mariage civil uniquement
          </span>
          <h2 className="mt-2 font-serif-title text-3xl sm:text-4xl font-bold text-[#420D1C]">
            SEREZ-VOUS DES NÔTRES AU MARIAGE CIVIL ?
          </h2>
          <p className="mt-2 text-sm text-[#420D1C]/75">
            Places attribuées pour votre invitation :{" "}
            <strong className="text-[#420D1C]">
              {guest.allocated_seats}{" "}
              {guest.allocated_seats > 1 ? "places" : "place"}
            </strong>
          </p>
        </div>

        {isDeadlinePassed && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-900">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
            <p>
              La date limite de modification des réponses est dépassée. Vous
              pouvez consulter votre réponse enregistrée ci-dessous.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Choix Présent / Absent */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              disabled={isDeadlinePassed}
              onClick={() => setAttending(true)}
              className={`p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-3.5 ${
                attending
                  ? "border-[#626B35] bg-[#626B35]/10 ring-2 ring-[#626B35]/20"
                  : "border-[#EBC1B7]/70 hover:border-[#8E303D]"
              }`}
            >
              <CheckCircle2
                className={`w-6 h-6 shrink-0 ${
                  attending ? "text-[#626B35]" : "text-zinc-400"
                }`}
              />
              <div>
                <span className="block font-semibold text-[#420D1C]">
                  Oui, je serai présent.
                </span>
                <span className="text-xs text-[#420D1C]/70">
                  Je confirme notre venue avec joie
                </span>
              </div>
            </button>

            <button
              type="button"
              disabled={isDeadlinePassed}
              onClick={() => setAttending(false)}
              className={`p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-3.5 ${
                !attending
                  ? "border-[#8E303D] bg-[#8E303D]/10 ring-2 ring-[#8E303D]/20"
                  : "border-[#EBC1B7]/70 hover:border-[#8E303D]"
              }`}
            >
              <XCircle
                className={`w-6 h-6 shrink-0 ${
                  !attending ? "text-[#8E303D]" : "text-zinc-400"
                }`}
              />
              <div>
                <span className="block font-semibold text-[#420D1C]">
                  Non, je ne pourrai pas venir.
                </span>
                <span className="text-xs text-[#420D1C]/70">
                  Avec tous mes vœux de bonheur
                </span>
              </div>
            </button>
          </div>

          {attending && (
            <div className="space-y-4 p-5 rounded-2xl bg-[#FFFBF7] border border-[#EBC1B7]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm font-semibold text-[#420D1C]">
                  <Users className="w-4 h-4 text-[#8E303D]" />
                  Nombre de participants confirmés (max {guest.allocated_seats})
                </label>
                <select
                  disabled={isDeadlinePassed}
                  value={seatsCount}
                  onChange={(e) => handleSeatsChange(Number(e.target.value))}
                  className="px-4 py-2 rounded-xl border border-[#EBC1B7] bg-white text-[#420D1C] font-semibold text-sm"
                >
                  {Array.from(
                    { length: guest.allocated_seats },
                    (_, i) => i + 1
                  ).map((n) => (
                    <option key={n} value={n}>
                      {n} {n > 1 ? "personnes" : "personne"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3 pt-2">
                <p className="text-xs text-[#420D1C]/75">
                  Indiquez le nom et prénom de chaque participant (nécessaire
                  pour le choix individuel des boissons et le contrôle d&apos;entrée) :
                </p>
                {Array.from({ length: seatsCount }).map((_, idx) => (
                  <div key={idx}>
                    <label className="block text-xs font-medium text-[#8E303D] mb-1">
                      Participant {idx + 1}
                    </label>
                    <input
                      type="text"
                      disabled={isDeadlinePassed}
                      required
                      value={participantNames[idx] || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setParticipantNames((prev) => {
                          const next = [...prev];
                          next[idx] = val;
                          return next;
                        });
                      }}
                      placeholder={
                        idx === 0
                          ? guest.full_name
                          : `Nom complet de l'accompagnant ${idx + 1}`
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] bg-white text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#420D1C] mb-1">
                  Allergies ou régime alimentaire (facultatif)
                </label>
                <input
                  type="text"
                  disabled={isDeadlinePassed}
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                  placeholder="Ex. Végétarien, sans gluten, allergie aux fruits à coque..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] bg-white text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#420D1C] mb-1">
              Un petit mot pour les mariés (facultatif)
            </label>
            <textarea
              rows={3}
              disabled={isDeadlinePassed}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Votre message..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] bg-white text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
            />
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          {savedSuccess && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
              {savedSuccess}
            </div>
          )}

          {!isDeadlinePassed && (
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-full bg-[#420D1C] text-[#F7E3B5] font-semibold text-sm tracking-wide hover:bg-[#8E303D] transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {existingRsvp
                ? "METTRE À JOUR MA CONFIRMATION"
                : "CONFIRMER MA PRÉSENCE"}
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
