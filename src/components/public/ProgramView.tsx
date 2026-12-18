"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  CalendarPlus,
  Clock,
  ExternalLink,
  Flower2,
  MapPin,
  Shirt,
  Sparkles,
} from "lucide-react";
import type { WeddingEvent, WeddingSettings } from "@/types/database";
import { formatFrenchDate, formatTimeFr } from "@/lib/utils";
import { buildGoogleMapsUrl } from "@/lib/google-maps";
import { buildGoogleCalendarUrl } from "@/lib/ics";
import {
  CIVIL_CEREMONY_PHOTO,
  EVENING_CEREMONY_PHOTO,
} from "@/lib/couple-photos";

interface ProgramViewProps {
  settings: WeddingSettings;
  events: WeddingEvent[];
}

export function ProgramView({ settings, events }: ProgramViewProps) {
  const civil = events.find((e) => e.event_type === "civil");
  const religious = events.find((e) => e.event_type === "religious");
  const evening = events.find((e) => e.event_type === "evening");
  const civilMapUrl = civil ? buildGoogleMapsUrl(civil) : null;
  const religiousMapUrl = religious ? buildGoogleMapsUrl(religious) : null;
  const eveningMapUrl = evening ? buildGoogleMapsUrl(evening) : null;

  return (
    <div className="floral-pattern-bg py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs uppercase tracking-[0.25em] text-[#626B35] font-semibold">
            {settings.couple_display_name}
          </span>
          <h1 className="mt-2 font-serif-title text-4xl sm:text-5xl font-bold text-[#420D1C]">
            Programme des Trois Cérémonies
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#420D1C]/80">
            Toutes les informations pour vivre pleinement cette journée
            d&apos;exception à nos côtés.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href="/api/calendar"
              download="mariage-wedding-elegance.ics"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#420D1C] text-[#F7E3B5] font-semibold text-sm shadow-lg hover:bg-[#8E303D] transition-colors"
            >
              <CalendarPlus className="w-4 h-4" />
              AJOUTER À MON CALENDRIER (.ICS)
            </a>
          </div>
        </div>

        <div className="space-y-8">
          {/* 1. Mariage civil */}
          {civil && (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-white border-2 border-[#EBC1B7] p-7 sm:p-10 shadow-sm relative overflow-hidden"
            >
              <img
                src={CIVIL_CEREMONY_PHOTO}
                alt="Décoration et palette de couleurs du thème du mariage civil"
                className="mb-8 h-56 w-full rounded-2xl bg-zinc-100 object-contain object-top sm:h-72"
              />
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EBC1B7]/50 text-[#420D1C] text-xs font-semibold uppercase tracking-widest">
                    <Flower2 className="w-3.5 h-3.5 text-[#8E303D]" />
                    Cérémonie 1 • Thème Floral
                  </div>
                  <h2 className="font-serif-title text-3xl font-bold text-[#420D1C]">
                    {civil.title}
                  </h2>
                  {civil.description && (
                    <p className="text-sm sm:text-base text-[#420D1C]/80">
                      {civil.description}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 text-sm">
                    <div className="flex items-start gap-2.5">
                      <Clock className="w-4 h-4 text-[#8E303D] shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-[#420D1C] capitalize">
                          {formatFrenchDate(civil.event_date)}
                        </p>
                        <p className="text-[#420D1C]/75">
                          {formatTimeFr(civil.start_time)}
                          {civil.end_time
                            ? ` — ${formatTimeFr(civil.end_time)}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#626B35] shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-[#420D1C]">
                          {civil.venue_name}
                        </p>
                        <p className="text-[#420D1C]/75">{civil.address}</p>
                      </div>
                    </div>
                  </div>

                  {civil.theme_name && (
                    <p className="text-xs text-[#626B35] font-medium pt-1">
                      Thème floral : {civil.theme_name}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2.5 shrink-0">
                  {civilMapUrl && (
                    <a
                      href={civilMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#626B35] text-white text-sm font-medium hover:bg-[#4c5428] transition"
                    >
                      <MapPin className="w-4 h-4" />
                      Voir sur Google Maps
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <a
                    href={buildGoogleCalendarUrl(settings, civil)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#EBC1B7] text-[#420D1C] text-xs font-medium hover:bg-[#F7E3B5]/40 transition"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    Google Agenda
                  </a>
                </div>
              </div>
            </motion.section>
          )}

          {/* 2. Mariage religieux */}
          {religious && (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-3xl bg-[#F9FAF4] border-2 border-[#626B35]/35 p-7 sm:p-10 shadow-sm"
            >
              <img
                src="/images/couple/story-6.jpg"
                alt="Hervé et Esther en tenues blanches pour le mariage religieux"
                className="mb-8 h-56 w-full rounded-2xl bg-[#FFFBF7] object-contain object-top sm:h-72"
              />
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#626B35]/15 text-[#626B35] text-xs font-semibold uppercase tracking-widest">
                    Cérémonie 2 • Sobre &amp; Raffinée
                  </div>
                  <h2 className="font-serif-title text-3xl font-bold text-[#420D1C]">
                    {religious.title}
                  </h2>
                  {religious.description && (
                    <p className="text-sm sm:text-base text-[#420D1C]/80">
                      {religious.description}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 text-sm">
                    <div className="flex items-start gap-2.5">
                      <Clock className="w-4 h-4 text-[#8E303D] shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-[#420D1C] capitalize">
                          {formatFrenchDate(religious.event_date)}
                        </p>
                        <p className="text-[#420D1C]/75">
                          {formatTimeFr(religious.start_time)}
                          {religious.end_time
                            ? ` — ${formatTimeFr(religious.end_time)}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#626B35] shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-[#420D1C]">
                          {religious.venue_name}
                        </p>
                        <p className="text-[#420D1C]/75">{religious.address}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 shrink-0">
                  {religiousMapUrl && (
                    <a
                      href={religiousMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#420D1C] text-[#F7E3B5] text-sm font-medium hover:bg-[#8E303D] transition"
                    >
                      <MapPin className="w-4 h-4" />
                      Voir sur Google Maps
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <a
                    href={buildGoogleCalendarUrl(settings, religious)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#626B35]/30 text-[#420D1C] text-xs font-medium hover:bg-white transition"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    Google Agenda
                  </a>
                </div>
              </div>
            </motion.section>
          )}

          {/* 3. Soirée : BLACK ELEGANCE */}
          {evening && (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-3xl black-elegance-bg border border-zinc-700 p-7 sm:p-10 shadow-2xl text-white"
            >
              <img
                src={EVENING_CEREMONY_PHOTO}
                alt="Hervé en tenue noire et Esther en robe rouge pour la soirée"
                className="mb-8 h-56 w-full rounded-2xl bg-zinc-100 object-contain object-top sm:h-72"
              />
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-zinc-200 text-xs font-semibold uppercase tracking-widest">
                    <Sparkles className="w-3.5 h-3.5 text-zinc-300" />
                    Cérémonie 3 • Thème BLACK ELEGANCE
                  </div>
                  <h2 className="font-serif-title text-3xl font-bold text-white">
                    {evening.title}
                  </h2>
                  {evening.description && (
                    <p className="text-sm sm:text-base text-zinc-300">
                      {evening.description}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 text-sm">
                    <div className="flex items-start gap-2.5">
                      <Clock className="w-4 h-4 text-zinc-300 shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-white capitalize">
                          {formatFrenchDate(evening.event_date)}
                        </p>
                        <p className="text-zinc-300">
                          À partir de {formatTimeFr(evening.start_time)}
                          {evening.end_time
                            ? ` — ${formatTimeFr(evening.end_time)}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-zinc-300 shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-white">
                          {evening.venue_name}
                        </p>
                        <p className="text-zinc-300">{evening.address}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/15 flex items-start gap-3">
                    <Shirt className="w-5 h-5 text-zinc-300 shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm">
                      <span className="font-semibold text-white uppercase tracking-wider block">
                        Code vestimentaire
                      </span>
                      <span className="text-zinc-300">
                        {evening.dress_code || settings.dress_code_evening}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 shrink-0">
                  {eveningMapUrl && (
                    <a
                      href={eveningMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-zinc-900 text-zinc-100 border border-zinc-600 text-sm font-semibold hover:bg-black transition"
                    >
                      <MapPin className="w-4 h-4" />
                      Voir sur Google Maps
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <a
                    href={buildGoogleCalendarUrl(settings, evening)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-zinc-600 text-zinc-200 text-xs font-medium hover:bg-white/10 transition"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    Google Agenda
                  </a>
                </div>
              </div>
            </motion.section>
          )}
        </div>
      </div>
    </div>
  );
}
