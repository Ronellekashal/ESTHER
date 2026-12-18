"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarPlus,
  CheckCircle2,
  Flower2,
  Heart,
  MailOpen,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import type { WeddingEvent, WeddingSettings } from "@/types/database";
import { formatFrenchDate, formatTimeFr } from "@/lib/utils";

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

  return (
    <div className="min-h-[calc(100vh-4rem)] floral-pattern-bg py-12 px-4 flex items-center justify-center">
      <div className="max-w-3xl w-full">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              className="bg-[#420D1C] text-[#F7E3B5] rounded-[2.5rem] p-8 sm:p-14 border-4 border-[#F7E3B5]/60 shadow-2xl text-center space-y-6 relative overflow-hidden"
            >
              <div className="w-20 h-20 rounded-full bg-[#8E303D] border-2 border-[#F7E3B5] flex items-center justify-center mx-auto shadow-lg">
                <span className="font-script text-3xl text-[#F7E3B5]">
                  {settings.groom_first_name.charAt(0)} &amp;{" "}
                  {settings.bride_first_name.charAt(0)}
                </span>
              </div>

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

              <div className="py-4 px-6 rounded-2xl bg-white/10 border border-white/15 inline-block">
                <p className="text-xs uppercase tracking-widest text-[#EBC1B7]">
                  À l&apos;attention de
                </p>
                <p className="font-serif-title text-2xl font-bold text-white mt-1">
                  {guestName}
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
              className="bg-white rounded-[2.5rem] border-2 border-[#EBC1B7] shadow-2xl overflow-hidden"
            >
              {/* En-tête floral avec photo */}
              <div className="bg-[#420D1C] text-[#F7E3B5] p-8 sm:p-10 text-center space-y-4">
                <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-[#F7E3B5] mx-auto shadow-lg">
                  <img
                    src={settings.hero_image_url || "/images/couple/hero.jpg"}
                    alt={settings.couple_display_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h2 className="font-script text-5xl text-[#F7E3B5]">
                  {settings.groom_first_name} &amp; {settings.bride_first_name}
                </h2>
                <p className="text-sm text-[#EBC1B7] max-w-xl mx-auto">
                  {settings.invitation_message}
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-xs font-semibold text-white">
                  <Users className="w-4 h-4 text-[#F7E3B5]" />
                  {allocatedSeats} {allocatedSeats > 1 ? "places attribuées" : "place attribuée"}
                </div>
              </div>

              {/* Programme des 3 cérémonies */}
              <div className="p-6 sm:p-10 space-y-4">
                {civil && (
                  <div className="p-5 rounded-2xl bg-[#FFFBF7] border border-[#EBC1B7] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8E303D]">
                      <Flower2 className="w-4 h-4" />
                      1. {civil.title}
                    </div>
                    <p className="text-sm font-semibold text-[#420D1C] capitalize">
                      {formatFrenchDate(civil.event_date)} •{" "}
                      {formatTimeFr(civil.start_time)}
                    </p>
                    <p className="text-xs text-[#420D1C]/75 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#626B35]" />
                      {civil.venue_name} — {civil.address}
                    </p>
                  </div>
                )}

                {religious && (
                  <div className="p-5 rounded-2xl bg-[#F9FAF4] border border-[#626B35]/30 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#626B35]">
                      <Heart className="w-4 h-4" />
                      2. {religious.title}
                    </div>
                    <p className="text-sm font-semibold text-[#420D1C] capitalize">
                      {formatFrenchDate(religious.event_date)} •{" "}
                      {formatTimeFr(religious.start_time)}
                    </p>
                    <p className="text-xs text-[#420D1C]/75 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#626B35]" />
                      {religious.venue_name} — {religious.address}
                    </p>
                  </div>
                )}

                {evening && (
                  <div className="p-5 rounded-2xl bg-[#F7E3B5]/35 text-[#420D1C] border border-[#EBC1B7] space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8E303D]">
                      <Sparkles className="w-4 h-4" />
                      3. {evening.title}
                    </div>
                    <p className="text-sm font-semibold text-[#420D1C] capitalize">
                      {formatFrenchDate(evening.event_date)} • À partir de{" "}
                      {formatTimeFr(evening.start_time)}
                    </p>
                    <p className="text-xs text-[#420D1C]/75 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#626B35]" />
                      {evening.venue_name} — {evening.address}
                    </p>
                  </div>
                )}

                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  <Link
                    href={rsvpHref}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#420D1C] text-[#F7E3B5] text-sm font-semibold hover:bg-[#8E303D] transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    CONFIRMER MA PRÉSENCE
                  </Link>
                  <a
                    href="/api/calendar"
                    download="mariage-wedding-elegance.ics"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#EBC1B7] text-[#420D1C] text-sm font-semibold hover:bg-[#F7E3B5]/40 transition"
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
