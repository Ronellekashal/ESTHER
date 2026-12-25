"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  CalendarPlus,
  Clock,
  ExternalLink,
  Flower2,
  Heart,
  MapPin,
  Shirt,
  Sparkles,
} from "lucide-react";
import type { WeddingEvent, WeddingSettings } from "@/types/database";
import { formatFrenchDate, formatTimeFr } from "@/lib/utils";
import {
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsUrl,
} from "@/lib/google-maps";
import { buildGoogleCalendarUrl } from "@/lib/ics";
import { EVENING_CEREMONY_PHOTO } from "@/lib/couple-photos";

interface ProgramViewProps {
  settings: WeddingSettings;
  events: WeddingEvent[];
}

export function ProgramView({ settings, events }: ProgramViewProps) {
  const civil = events.find((e) => e.event_type === "civil");
  const religious = events.find((e) => e.event_type === "religious");
  const evening = events.find((e) => e.event_type === "evening");

  const civilMapUrl = civil ? buildGoogleMapsUrl(civil) : null;
  const civilEmbedUrl = civil ? buildGoogleMapsEmbedUrl(civil) : null;
  const religiousMapUrl = religious ? buildGoogleMapsUrl(religious) : null;
  const religiousEmbedUrl = religious ? buildGoogleMapsEmbedUrl(religious) : null;
  const eveningMapUrl = evening ? buildGoogleMapsUrl(evening) : null;
  const eveningEmbedUrl = evening ? buildGoogleMapsEmbedUrl(evening) : null;

  return (
    <div className="floral-pattern-bg py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* En-tête de la page */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <span className="text-xs uppercase tracking-[0.25em] text-[#626B35] font-semibold block">
            {settings.couple_display_name}
          </span>
          <h1 className="font-serif-title text-3xl sm:text-5xl font-bold text-[#420D1C]">
            Programme des Trois Cérémonies
          </h1>
          <p className="text-sm sm:text-base text-[#420D1C]/80">
            Toutes les informations, lieux Google Maps et inspirations de tenues
            pour vivre chaque instant à nos côtés.
          </p>
          <div className="pt-2">
            <a
              href="/api/calendar"
              download="mariage-wedding-elegance.ics"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#420D1C] text-[#F7E3B5] font-semibold text-sm shadow-md hover:bg-[#8E303D] transition-colors"
            >
              <CalendarPlus className="w-4 h-4" />
              AJOUTER À MON CALENDRIER (.ICS)
            </a>
          </div>
        </div>

        {/* Liste structurée des 3 cérémonies */}
        <div className="space-y-10">
          {/* 1. Mariage Civil */}
          {civil && (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-white border-2 border-[#EBC1B7] shadow-sm overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Colonne gauche : Planches tenues thème civil */}
                <div className="lg:col-span-5 bg-[#FFFBF7] p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-[#EBC1B7]/60 flex flex-col gap-3 justify-center">
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href="/images/couple/theme-civil-1.jpg"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-2xl border border-[#EBC1B7] bg-white aspect-[3/4]"
                    >
                      <img
                        src="/images/couple/theme-civil-1.jpg"
                        alt="Inspiration tenues Mariage Civil — Femmes & Hommes"
                        className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
                      />
                    </a>
                    <a
                      href="/images/couple/theme-civil-2.jpg"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-2xl border border-[#EBC1B7] bg-white aspect-[3/4]"
                    >
                      <img
                        src="/images/couple/theme-civil-2.jpg"
                        alt="Inspiration tenues Mariage Civil — Costumes"
                        className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
                      />
                    </a>
                  </div>
                  <p className="text-[11px] text-center text-[#8E303D] font-medium">
                    Cliquez sur une planche pour l&apos;agrandir • Thème
                    Bordeaux, Olive &amp; Ivoire
                  </p>
                </div>

                {/* Colonne droite : Détails + Carte */}
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EBC1B7]/50 text-[#420D1C] text-xs font-semibold uppercase tracking-widest">
                      <Flower2 className="w-3.5 h-3.5 text-[#8E303D]" />
                      Cérémonie 1 • Thème Floral
                    </div>
                    <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#420D1C]">
                      {civil.title}
                    </h2>
                    {civil.description && (
                      <p className="text-sm text-[#420D1C]/80 leading-relaxed">
                        {civil.description}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm italic text-[#8E303D] bg-[#FFFBF7] border border-[#EBC1B7]/70 rounded-xl px-3.5 py-2.5">
                      ✨ Petit mot des mariés : Promis, on essaiera de ne pas
                      trembler en signant le registre… mais gardez vos mouchoirs
                      à portée de main et votre plus beau sourire pour les
                      photos !
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm">
                      <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#FFFBF7] border border-[#EBC1B7]/50">
                        <Clock className="w-4 h-4 text-[#8E303D] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-[#420D1C] capitalize">
                            {formatFrenchDate(civil.event_date)}
                          </p>
                          <p className="text-xs text-[#420D1C]/75">
                            {formatTimeFr(civil.start_time)}
                            {civil.end_time
                              ? ` — ${formatTimeFr(civil.end_time)}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#FFFBF7] border border-[#EBC1B7]/50">
                        <MapPin className="w-4 h-4 text-[#626B35] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-[#420D1C]">
                            {civil.venue_name}
                          </p>
                          <p className="text-xs text-[#420D1C]/75">
                            {civil.address}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2.5">
                      {civilMapUrl && (
                        <a
                          href={civilMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#626B35] text-white text-xs sm:text-sm font-semibold hover:bg-[#4c5428] transition"
                        >
                          <MapPin className="w-4 h-4" />
                          Ouvrir dans Google Maps
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <a
                        href={buildGoogleCalendarUrl(settings, civil)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#EBC1B7] text-[#420D1C] text-xs font-semibold hover:bg-[#F7E3B5]/40 transition"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        Google Agenda
                      </a>
                    </div>

                    {civilEmbedUrl && (
                      <div className="overflow-hidden rounded-2xl border border-[#EBC1B7]">
                        <iframe
                          title={`Carte Google Maps — ${civil.venue_name}`}
                          src={civilEmbedUrl}
                          className="w-full h-44 border-0"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* 2. Mariage Religieux */}
          {religious && (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="rounded-3xl bg-[#F9FAF4] border-2 border-[#626B35]/35 shadow-sm overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Colonne gauche : Grande photo du couple en tenues blanches */}
                <div className="lg:col-span-5 bg-white p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-[#626B35]/20 flex items-center justify-center">
                  <div className="w-full overflow-hidden rounded-2xl border border-[#626B35]/30 aspect-[4/5]">
                    <img
                      src="/images/couple/story-6.jpg"
                      alt="Hervé et Esther en tenues blanches pour le mariage religieux"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>

                {/* Colonne droite : Détails + Carte */}
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#626B35]/15 text-[#626B35] text-xs font-semibold uppercase tracking-widest">
                      <Heart className="w-3.5 h-3.5" />
                      Cérémonie 2 • Sobre &amp; Raffinée
                    </div>
                    <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#420D1C]">
                      {religious.title}
                    </h2>
                    {religious.description && (
                      <p className="text-sm text-[#420D1C]/80 leading-relaxed">
                        {religious.description}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm italic text-[#626B35] bg-white border border-[#626B35]/25 rounded-xl px-3.5 py-2.5">
                      🙏 Petit mot des mariés : À l&apos;église, on passe les
                      téléphones en mode silencieux, les cœurs en mode
                      gratitude, et on se prépare pour un « Oui ! » si franc
                      qu&apos;il résonnera jusqu&apos;au dernier rang !
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm">
                      <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-white border border-[#626B35]/20">
                        <Clock className="w-4 h-4 text-[#8E303D] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-[#420D1C] capitalize">
                            {formatFrenchDate(religious.event_date)}
                          </p>
                          <p className="text-xs text-[#420D1C]/75">
                            {formatTimeFr(religious.start_time)}
                            {religious.end_time
                              ? ` — ${formatTimeFr(religious.end_time)}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-white border border-[#626B35]/20">
                        <MapPin className="w-4 h-4 text-[#626B35] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-[#420D1C]">
                            {religious.venue_name}
                          </p>
                          <p className="text-xs text-[#420D1C]/75">
                            {religious.address}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2.5">
                      {religiousMapUrl && (
                        <a
                          href={religiousMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#420D1C] text-[#F7E3B5] text-xs sm:text-sm font-semibold hover:bg-[#8E303D] transition"
                        >
                          <MapPin className="w-4 h-4" />
                          Ouvrir dans Google Maps
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <a
                        href={buildGoogleCalendarUrl(settings, religious)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#626B35]/30 text-[#420D1C] text-xs font-semibold hover:bg-white transition"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        Google Agenda
                      </a>
                    </div>

                    {religiousEmbedUrl && (
                      <div className="overflow-hidden rounded-2xl border border-[#626B35]/30">
                        <iframe
                          title={`Carte Google Maps — ${religious.venue_name}`}
                          src={religiousEmbedUrl}
                          className="w-full h-44 border-0"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* 3. Soirée & Réception */}
          {evening && (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16 }}
              className="rounded-3xl black-elegance-bg border-2 border-[#C59B43]/60 shadow-xl text-white overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Colonne gauche : Photo Soirée */}
                <div className="lg:col-span-5 p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-white/15 flex items-center justify-center">
                  <div className="w-full overflow-hidden rounded-2xl border border-[#F7E3B5]/40 aspect-[4/5]">
                    <img
                      src={EVENING_CEREMONY_PHOTO}
                      alt="Hervé et Esther pour la soirée de réception"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>

                {/* Colonne droite : Détails + Carte */}
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-[#F7E3B5] text-xs font-semibold uppercase tracking-widest">
                      <Sparkles className="w-3.5 h-3.5" />
                      Cérémonie 3 • Soirée &amp; Réception
                    </div>
                    <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-white">
                      {evening.title}
                    </h2>
                    {evening.description && (
                      <p className="text-sm text-[#FFFDF9]/90 leading-relaxed">
                        {evening.description}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm italic text-[#F7E3B5] bg-white/10 border border-white/20 rounded-xl px-3.5 py-2.5">
                      🥂 Petit mot des mariés : Finies les formalités, place au
                      festin et à la piste de danse ! N&apos;oubliez pas vos
                      meilleurs pas (et des chaussures prêtes à tenir toute la
                      soirée).
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm">
                      <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-white/10 border border-white/15">
                        <Clock className="w-4 h-4 text-[#F7E3B5] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-white capitalize">
                            {formatFrenchDate(evening.event_date)}
                          </p>
                          <p className="text-xs text-[#EBC1B7]">
                            À partir de {formatTimeFr(evening.start_time)}
                            {evening.end_time
                              ? ` — ${formatTimeFr(evening.end_time)}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-white/10 border border-white/15">
                        <MapPin className="w-4 h-4 text-[#F7E3B5] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-white">
                            {evening.venue_name}
                          </p>
                          <p className="text-xs text-[#EBC1B7]">
                            {evening.address}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white/10 border border-white/20 flex items-start gap-3">
                      <Shirt className="w-5 h-5 text-[#F7E3B5] shrink-0 mt-0.5" />
                      <div className="text-xs sm:text-sm">
                        <span className="font-semibold text-white uppercase tracking-wider block">
                          Code vestimentaire
                        </span>
                        <span className="text-[#EBC1B7]">
                          {evening.dress_code || settings.dress_code_evening}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2.5">
                      {eveningMapUrl && (
                        <a
                          href={eveningMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F7E3B5] text-[#420D1C] text-xs sm:text-sm font-semibold hover:bg-white transition"
                        >
                          <MapPin className="w-4 h-4" />
                          Ouvrir dans Google Maps
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <a
                        href={buildGoogleCalendarUrl(settings, evening)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/30 text-white text-xs font-semibold hover:bg-white/10 transition"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        Google Agenda
                      </a>
                    </div>

                    {eveningEmbedUrl && (
                      <div className="overflow-hidden rounded-2xl border border-white/25">
                        <iframe
                          title={`Carte Google Maps — ${evening.venue_name}`}
                          src={eveningEmbedUrl}
                          className="w-full h-44 border-0"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </div>

        {/* Guide récapitulatif des thèmes & palettes de couleurs */}
        <section className="rounded-3xl bg-white border-2 border-[#EBC1B7] p-6 sm:p-10 shadow-sm space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs uppercase tracking-[0.25em] text-[#8E303D] font-semibold">
              Mémo Couleurs &amp; Tenues
            </span>
            <h2 className="mt-1 font-serif-title text-2xl sm:text-3xl font-bold text-[#420D1C]">
              Palette des Thèmes pour nos Invités
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl border border-[#EBC1B7] bg-[#FFFBF7] space-y-3">
              <h3 className="font-serif-title text-base font-bold text-[#420D1C]">
                1. Mariage Civil
              </h3>
              <p className="text-xs text-[#420D1C]/80 leading-relaxed">
                Tons floraux et élégants : <strong>bordeaux</strong>,{" "}
                <strong>rose poudré</strong>, <strong>vert olive</strong> et{" "}
                <strong>beige / ivoire</strong>.
              </p>
              <div className="flex items-center gap-2">
                {["#420D1C", "#8E303D", "#AEB081", "#626B35", "#F7E3B5"].map(
                  (hex) => (
                    <span
                      key={hex}
                      className="w-6 h-6 rounded-full border border-black/15 shadow-sm"
                      style={{ backgroundColor: hex }}
                    />
                  )
                )}
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-[#626B35]/30 bg-[#F9FAF4] space-y-3">
              <h3 className="font-serif-title text-base font-bold text-[#420D1C]">
                2. Mariage Religieux
              </h3>
              <p className="text-xs text-[#420D1C]/80 leading-relaxed">
                Tenue de cérémonie habillée, sobre et respectueuse du lieu de
                culte (tons clairs, dorés doux ou sobres).
              </p>
              <div className="flex items-center gap-2">
                {["#FFFDF9", "#F7E3B5", "#626B35", "#8E303D"].map((hex) => (
                  <span
                    key={hex}
                    className="w-6 h-6 rounded-full border border-black/15 shadow-sm"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-[#C59B43]/50 bg-[#FDF5E6] space-y-3">
              <h3 className="font-serif-title text-base font-bold text-[#420D1C]">
                3. Soirée &amp; Réception
              </h3>
              <p className="text-xs text-[#420D1C]/80 leading-relaxed">
                Tenue de soirée chic et festive pour célébrer jusqu&apos;au bout
                de la nuit.
              </p>
              <div className="flex items-center gap-2">
                {["#420D1C", "#C59B43", "#141418", "#FFFFFF"].map((hex) => (
                  <span
                    key={hex}
                    className="w-6 h-6 rounded-full border border-black/15 shadow-sm"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
