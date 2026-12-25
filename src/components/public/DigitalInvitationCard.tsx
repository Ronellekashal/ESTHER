"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarPlus,
  CheckCircle2,
  ExternalLink,
  Flower2,
  Heart,
  MailOpen,
  MapPin,
  Sparkles,
  Users,
  Wine,
} from "lucide-react";
import type { WeddingEvent, WeddingSettings } from "@/types/database";
import { formatFrenchDate, formatTimeFr } from "@/lib/utils";
import { DEFAULT_COUPLE_PHOTO } from "@/lib/couple-photos";
import { buildGoogleMapsUrl } from "@/lib/google-maps";

interface DigitalInvitationCardProps {
  settings: WeddingSettings;
  events: WeddingEvent[];
  guestName?: string;
  allocatedSeats?: number;
  accessToken?: string | null;
}

export function DigitalInvitationCard({
  settings,
  events,
  guestName = "Cher(e) Invité(e)",
  allocatedSeats = 2,
  accessToken,
}: DigitalInvitationCardProps) {
  const [opened, setOpened] = useState(false);

  const civil = events.find((e) => e.event_type === "civil");
  const religious = events.find((e) => e.event_type === "religious");
  const evening = events.find((e) => e.event_type === "evening");
  const rsvpHref = accessToken ? `/invite/${accessToken}#rsvp` : "/rsvp";
  const drinksHref = accessToken
    ? `/invite/${accessToken}#boissons`
    : "/boissons";

  const civilMapUrl = civil ? buildGoogleMapsUrl(civil) : null;
  const religiousMapUrl = religious ? buildGoogleMapsUrl(religious) : null;
  const eveningMapUrl = evening ? buildGoogleMapsUrl(evening) : null;

  return (
    <div className="min-h-[calc(100vh-4rem)] floral-pattern-bg py-10 sm:py-16 px-4 flex items-center justify-center">
      <div className="max-w-3xl w-full">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              className="bg-[#420D1C] text-[#F7E3B5] rounded-[2.5rem] p-8 sm:p-14 border-4 border-[#C59B43]/75 shadow-2xl text-center space-y-6 relative overflow-hidden"
            >
              <img
                src="/images/couple/initial-he-transparent.png"
                alt={`Initiales ${settings.couple_display_name}`}
                className="h-24 w-auto mx-auto drop-shadow-md"
              />

              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.3em] text-[#EBC1B7]">
                  Invitation Numérique Officielle
                </p>
                <h1 className="font-script text-5xl sm:text-6xl text-[#F7E3B5]">
                  {settings.groom_first_name} &amp; {settings.bride_first_name}
                </h1>
                <p className="text-sm text-[#EBC1B7] italic">
                  « {settings.slogan} »
                </p>
              </div>

              <div className="py-4 px-6 rounded-2xl bg-white/10 border border-[#C59B43]/40 inline-block max-w-full">
                <p className="text-xs uppercase tracking-widest text-[#EBC1B7]">
                  Invitation personnelle pour
                </p>
                <p className="font-serif-title text-xl sm:text-2xl font-bold text-white mt-1">
                  {guestName}
                </p>
                <p className="text-xs text-[#F7E3B5] mt-1">
                  {allocatedSeats}{" "}
                  {allocatedSeats > 1 ? "places attribuées" : "place attribuée"}
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpened(true)}
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#F7E3B5] text-[#420D1C] font-bold text-sm tracking-wide hover:bg-white transition shadow-xl cursor-pointer"
                >
                  <MailOpen className="w-5 h-5" />
                  OUVRIR MON INVITATION
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-[2.5rem] border-2 border-[#C59B43]/70 shadow-2xl overflow-hidden"
            >
              {/* Grande photo du couple (sans cercle) + Initiales transparentes HE */}
              <div className="bg-gradient-to-br from-[#420D1C] via-[#5A1427] to-[#8E303D] text-[#F7E3B5] p-5 sm:p-9 text-center space-y-5">
                <div className="relative max-w-lg mx-auto rounded-3xl overflow-hidden border-2 border-[#F7E3B5]/70 shadow-2xl bg-[#FFFBF7]">
                  <img
                    src={DEFAULT_COUPLE_PHOTO}
                    alt={settings.couple_display_name}
                    className="w-full max-h-[420px] object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#420D1C]/75 via-transparent to-transparent" />
                  <img
                    src="/images/couple/initial-he-transparent.png"
                    alt="Initiales HE"
                    className="h-14 sm:h-16 w-auto absolute bottom-3 left-1/2 -translate-x-1/2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]"
                  />
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#EBC1B7] block mb-1">
                    Invitation Officielle
                  </span>
                  <h2 className="font-script text-5xl sm:text-6xl text-[#F7E3B5]">
                    {settings.groom_first_name} &amp; {settings.bride_first_name}
                  </h2>
                </div>

                {/* Message d'invitation nominatif */}
                <div className="max-w-xl mx-auto rounded-2xl bg-white/10 border border-[#F7E3B5]/35 p-5 sm:p-6 text-left space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-serif-title text-lg sm:text-xl font-bold text-white">
                      Cher(e) {guestName},
                    </p>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7E3B5] text-[#420D1C] text-xs font-bold">
                      <Users className="w-3.5 h-3.5" />
                      {allocatedSeats}{" "}
                      {allocatedSeats > 1 ? "places" : "place"}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-[#FFFDF9]/95 leading-relaxed">
                    {settings.invitation_message}
                  </p>
                  <p className="text-xs italic text-[#EBC1B7]">
                    Avec toute notre affection — {settings.groom_first_name} &amp;{" "}
                    {settings.bride_first_name} ❤️
                  </p>
                </div>
              </div>

              {/* Programme des 3 cérémonies avec Google Maps pour chaque lieu */}
              <div className="p-5 sm:p-9 space-y-4 bg-[#FFFDF9]">
                {civil && (
                  <div className="p-5 rounded-2xl bg-[#FFFBF7] border-2 border-[#EBC1B7] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8E303D]">
                        <Flower2 className="w-4 h-4" />
                        1. {civil.title}
                      </div>
                      {civilMapUrl && (
                        <a
                          href={civilMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#626B35] text-white text-xs font-semibold hover:bg-[#4c5428] transition"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          Google Maps
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-[#420D1C] capitalize">
                      {formatFrenchDate(civil.event_date)} •{" "}
                      {formatTimeFr(civil.start_time)}
                      {civil.end_time ? ` - ${formatTimeFr(civil.end_time)}` : ""}
                    </p>
                    <p className="text-xs sm:text-sm text-[#420D1C]/80 flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-[#626B35] shrink-0 mt-0.5" />
                      <span>
                        <strong>{civil.venue_name}</strong> — {civil.address}
                      </span>
                    </p>
                  </div>
                )}

                {religious && (
                  <div className="p-5 rounded-2xl bg-[#F9FAF4] border-2 border-[#626B35]/35 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#626B35]">
                        <Heart className="w-4 h-4" />
                        2. {religious.title}
                      </div>
                      {religiousMapUrl && (
                        <a
                          href={religiousMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#420D1C] text-[#F7E3B5] text-xs font-semibold hover:bg-[#8E303D] transition"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          Google Maps
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-[#420D1C] capitalize">
                      {formatFrenchDate(religious.event_date)} •{" "}
                      {formatTimeFr(religious.start_time)}
                      {religious.end_time
                        ? ` - ${formatTimeFr(religious.end_time)}`
                        : ""}
                    </p>
                    <p className="text-xs sm:text-sm text-[#420D1C]/80 flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-[#626B35] shrink-0 mt-0.5" />
                      <span>
                        <strong>{religious.venue_name}</strong> —{" "}
                        {religious.address}
                      </span>
                    </p>
                  </div>
                )}

                {evening && (
                  <div className="p-5 rounded-2xl bg-[#FDF5E6] text-[#420D1C] border-2 border-[#C59B43]/60 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#420D1C]">
                        <Sparkles className="w-4 h-4 text-[#C59B43]" />
                        3. {evening.title}
                      </div>
                      {eveningMapUrl && (
                        <a
                          href={eveningMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#8E303D] text-white text-xs font-semibold hover:bg-[#420D1C] transition"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          Google Maps
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-[#420D1C] capitalize">
                      {formatFrenchDate(evening.event_date)} • À partir de{" "}
                      {formatTimeFr(evening.start_time)}
                      {evening.end_time
                        ? ` - ${formatTimeFr(evening.end_time)}`
                        : ""}
                    </p>
                    <p className="text-xs sm:text-sm text-[#420D1C]/80 flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-[#8E303D] shrink-0 mt-0.5" />
                      <span>
                        <strong>{evening.venue_name}</strong> — {evening.address}
                      </span>
                    </p>
                    {evening.dress_code && (
                      <p className="text-xs font-medium text-[#8E303D] pt-0.5">
                        Code vestimentaire : {evening.dress_code}
                      </p>
                    )}
                  </div>
                )}

                <div className="pt-4 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
                  <Link
                    href={rsvpHref}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#420D1C] text-[#F7E3B5] text-sm font-semibold hover:bg-[#8E303D] transition shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    CONFIRMER POUR LE MARIAGE CIVIL
                  </Link>
                  <Link
                    href={drinksHref}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#626B35] text-white text-sm font-semibold hover:bg-[#4c5428] transition shadow-md"
                  >
                    <Wine className="w-4 h-4" />
                    CHOISIR MON COCKTAIL
                  </Link>
                  <a
                    href="/api/calendar"
                    download="mariage-wedding-elegance.ics"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[#EBC1B7] text-[#420D1C] text-sm font-semibold hover:bg-[#F7E3B5]/40 transition"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    AJOUTER AU CALENDRIER
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
