"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import type { LoveStoryStep, WeddingEvent } from "@/types/database";

export function AdminProgramClient({
  initialEvents,
  initialStory,
}: {
  initialEvents: WeddingEvent[];
  initialStory: LoveStoryStep[];
}) {
  const [events, setEvents] = useState(initialEvents);
  const [story, setStory] = useState(initialStory);
  const [feedback, setFeedback] = useState<string | null>(null);

  const saveEvent = async (ev: WeddingEvent) => {
    setFeedback(null);
    const res = await fetch("/api/admin/program", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "event", data: ev }),
    });
    const data = await res.json();
    setFeedback(
      res.ok ? `Cérémonie « ${ev.title} » enregistrée.` : `Erreur : ${data.error}`
    );
  };

  const saveStory = async (st: LoveStoryStep) => {
    setFeedback(null);
    const res = await fetch("/api/admin/program", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "story", data: st }),
    });
    const data = await res.json();
    setFeedback(
      res.ok ? `Étape « ${st.title} » enregistrée.` : `Erreur : ${data.error}`
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
          Programme &amp; Notre Belle Histoire
        </h1>
        <p className="text-sm text-[#420D1C]/75">
          Modifiez les horaires, lieux et descriptions des trois cérémonies
          ainsi que votre chronologie amoureuse.
        </p>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-[#F7E3B5]/60 border border-[#EBC1B7] text-sm text-[#420D1C]">
          {feedback}
        </div>
      )}

      <div className="space-y-6">
        <h2 className="font-serif-title text-2xl font-bold text-[#420D1C]">
          Les Trois Cérémonies
        </h2>
        {events.map((ev, idx) => (
          <div
            key={ev.event_type}
            className="bg-white rounded-3xl border border-[#EBC1B7] p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-title text-xl font-bold text-[#420D1C]">
                {ev.title}
              </h3>
              <button
                type="button"
                onClick={() => saveEvent(ev)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#420D1C] text-[#F7E3B5] text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                Enregistrer
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input
                type="text"
                value={ev.title}
                onChange={(e) => {
                  const next = [...events];
                  next[idx] = { ...ev, title: e.target.value };
                  setEvents(next);
                }}
                placeholder="Titre"
                className="px-3.5 py-2 rounded-xl border border-[#EBC1B7] text-sm"
              />
              <input
                type="date"
                value={ev.event_date}
                onChange={(e) => {
                  const next = [...events];
                  next[idx] = { ...ev, event_date: e.target.value };
                  setEvents(next);
                }}
                className="px-3.5 py-2 rounded-xl border border-[#EBC1B7] text-sm"
              />
              <input
                type="time"
                value={ev.start_time.slice(0, 5)}
                onChange={(e) => {
                  const next = [...events];
                  next[idx] = { ...ev, start_time: e.target.value };
                  setEvents(next);
                }}
                className="px-3.5 py-2 rounded-xl border border-[#EBC1B7] text-sm"
              />
              <input
                type="text"
                value={ev.venue_name}
                onChange={(e) => {
                  const next = [...events];
                  next[idx] = { ...ev, venue_name: e.target.value };
                  setEvents(next);
                }}
                placeholder="Lieu (Mairie, Église, Salle)"
                className="px-3.5 py-2 rounded-xl border border-[#EBC1B7] text-sm"
              />
              <input
                type="text"
                value={ev.address}
                onChange={(e) => {
                  const next = [...events];
                  next[idx] = { ...ev, address: e.target.value };
                  setEvents(next);
                }}
                placeholder="Adresse complète"
                className="px-3.5 py-2 rounded-xl border border-[#EBC1B7] text-sm"
              />
              <input
                type="url"
                value={ev.google_maps_url || ""}
                onChange={(e) => {
                  const next = [...events];
                  next[idx] = { ...ev, google_maps_url: e.target.value };
                  setEvents(next);
                }}
                placeholder="Lien Google Maps"
                className="px-3.5 py-2 rounded-xl border border-[#EBC1B7] text-sm"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="font-serif-title text-2xl font-bold text-[#420D1C]">
          Chapitres de « Notre Belle Histoire »
        </h2>
        {story.map((st, idx) => (
          <div
            key={st.step_key}
            className="bg-white rounded-3xl border border-[#EBC1B7] p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#420D1C]">{st.title}</span>
              <button
                type="button"
                onClick={() => saveStory(st)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#626B35] text-white text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                Enregistrer
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={st.date_label}
                onChange={(e) => {
                  const next = [...story];
                  next[idx] = { ...st, date_label: e.target.value };
                  setStory(next);
                }}
                placeholder="Période affichée"
                className="px-3.5 py-2 rounded-xl border border-[#EBC1B7] text-sm"
              />
              <input
                type="text"
                value={st.location || ""}
                onChange={(e) => {
                  const next = [...story];
                  next[idx] = { ...st, location: e.target.value };
                  setStory(next);
                }}
                placeholder="Lieu"
                className="px-3.5 py-2 rounded-xl border border-[#EBC1B7] text-sm"
              />
            </div>
            <textarea
              rows={2}
              value={st.description}
              onChange={(e) => {
                const next = [...story];
                next[idx] = { ...st, description: e.target.value };
                setStory(next);
              }}
              className="w-full px-3.5 py-2 rounded-xl border border-[#EBC1B7] text-sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
