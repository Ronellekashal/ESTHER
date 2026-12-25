"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  Camera,
  Heart,
  Sparkles,
  CheckCircle2,
  MapPin,
  Clock,
} from "lucide-react";
import type { WeddingEvent, WeddingSettings } from "@/types/database";
import { CountdownTimer } from "@/components/public/CountdownTimer";
import { formatFrenchDate, formatTimeFr } from "@/lib/utils";
import {
  BRIDE_CEREMONY_PHOTO,
  CIVIL_CEREMONY_PHOTO,
  COUPLE_PHOTO_URLS,
  EVENING_CEREMONY_PHOTO,
  getApprovedCouplePhotoUrl,
} from "@/lib/couple-photos";

interface HomeHeroProps {
  settings: WeddingSettings;
  events: WeddingEvent[];
  guestToken?: string | null;
}

export function HomeHero({ settings, events, guestToken }: HomeHeroProps) {
  const tokenQuery = guestToken ? `?token=${encodeURIComponent(guestToken)}` : "";
  const rsvpHref = guestToken ? `/invite/${guestToken}#rsvp` : "/rsvp";
  const galleryHref = `/galerie${tokenQuery}`;

  const civil = events.find((e) => e.event_type === "civil");
  const religious = events.find((e) => e.event_type === "religious");
  const evening = events.find((e) => e.event_type === "evening");

  return (
    <div>
      {/* Hero romantique principal */}
      <section className="relative overflow-hidden floral-pattern-bg py-12 sm:py-20 border-b border-[#EBC1B7]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Photographie du couple + Badge Initiales officielles HE */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-5 flex justify-center"
            >
              <div className="relative w-full max-w-md aspect-[4/5] rounded-[2.5rem] overflow-hidden border-4 border-[#F7E3B5] shadow-2xl bg-[#420D1C]">
                <img
                  src={getApprovedCouplePhotoUrl(settings.hero_image_url)}
                  alt={`${settings.groom_first_name} et ${settings.bride_first_name}`}
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#420D1C]/65 via-transparent to-transparent" />
                <div className="absolute top-4 right-4 w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-[#C59B43] shadow-xl bg-[#1C2F23]">
                  <img
                    src="/images/couple/initial-he-clean.jpg"
                    alt={`Initiales ${settings.groom_first_name} & ${settings.bride_first_name}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute bottom-5 left-5 right-5 text-center text-[#F7E3B5]">
                  <p className="text-xs uppercase tracking-[0.25em] text-[#EBC1B7]">
                    Wedding Elegance
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Textes et compte à rebours */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="lg:col-span-7 text-center lg:text-left space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F7E3B5]/70 border border-[#EBC1B7] text-[#420D1C] text-xs font-semibold tracking-[0.2em] uppercase">
                <Sparkles className="w-3.5 h-3.5 text-[#8E303D]" />
                {settings.hero_title}
              </div>

              <div>
                <h1 className="font-script text-5xl sm:text-7xl text-[#420D1C] leading-tight">
                  {settings.groom_first_name}{" "}
                  <span className="text-[#8E303D]">&amp;</span>{" "}
                  {settings.bride_first_name}
                </h1>
                <p className="mt-3 font-serif-title italic text-lg sm:text-xl text-[#8E303D]">
                  « {settings.slogan} »
                </p>
              </div>

              <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-[#420D1C] text-[#F7E3B5] shadow-md">
                <Calendar className="w-4 h-4 text-[#EBC1B7]" />
                <span className="text-sm sm:text-base font-medium capitalize">
                  {formatFrenchDate(settings.wedding_date)}
                </span>
              </div>

              <div className="pt-2">
                <CountdownTimer targetDatetime={settings.wedding_datetime} />
              </div>

              {/* Boutons d'action principaux */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2 justify-center lg:justify-start">
                <Link
                  href={`/notre-histoire${tokenQuery}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border-2 border-[#420D1C] text-[#420D1C] font-semibold text-sm tracking-wide hover:bg-[#420D1C] hover:text-[#F7E3B5] transition-all"
                >
                  <Heart className="w-4 h-4" />
                  DÉCOUVRIR NOTRE HISTOIRE
                </Link>
                <Link
                  href={`/programme${tokenQuery}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#8E303D] text-white font-semibold text-sm tracking-wide hover:bg-[#420D1C] transition-all shadow-md"
                >
                  <Calendar className="w-4 h-4" />
                  CONSULTER LE PROGRAMME
                </Link>
                <Link
                  href={rsvpHref}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#626B35] text-white font-semibold text-sm tracking-wide hover:bg-[#4c5428] transition-all shadow-md"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  CONFIRMER MA PRÉSENCE
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Aperçu épuré de quelques instants précieux */}
      <section className="py-14 bg-[#FFFBF7] border-b border-[#EBC1B7]/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="text-xs uppercase tracking-[0.25em] text-[#8E303D] font-semibold">
              Instants précieux
            </span>
            <h2 className="mt-1 font-script text-4xl sm:text-5xl text-[#420D1C]">
              {settings.groom_first_name} &amp; {settings.bride_first_name}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              "/images/couple/home-couple.jpg",
              "/images/couple/story-3.jpg",
              "/images/couple/story-6.jpg",
            ].map((src, idx) => (
              <div
                key={src}
                className="overflow-hidden rounded-3xl border-2 border-[#EBC1B7] bg-white shadow-sm aspect-[4/5]"
              >
                <img
                  src={src}
                  alt={`${settings.couple_display_name} — Souvenir ${idx + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              href={galleryHref}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#420D1C] px-7 py-3 text-sm font-semibold text-[#F7E3B5] transition hover:bg-[#8E303D] shadow-sm"
            >
              <Camera className="h-4 w-4" />
              Découvrir toute la galerie
            </Link>
          </div>
        </div>
      </section>

      {/* Aperçu des 3 cérémonies (1 seule invitation, 3 moments inoubliables) */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.25em] text-[#626B35] font-semibold">
              Une journée, trois cérémonies
            </span>
            <h2 className="mt-2 font-serif-title text-3xl sm:text-4xl font-bold text-[#420D1C]">
              Célébrez chaque instant avec nous
            </h2>
            <p className="mt-3 text-sm text-[#420D1C]/75">
              Découvrez les trois temps forts de notre union : mariage civil,
              mariage religieux et soirée de réception. La confirmation de
              présence (RSVP) concerne uniquement le mariage civil.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. Mariage Civil (Floral) */}
            {civil && (
              <motion.div
                whileHover={{ y: -4 }}
                className="overflow-hidden rounded-3xl border border-[#EBC1B7] bg-gradient-to-br from-[#FFFBF7] to-[#F7E3B5]/35 shadow-sm flex flex-col justify-between"
              >
                <img
                  src={COUPLE_PHOTO_URLS[0]}
                  alt="Hervé et Esther pour le mariage civil"
                  className="h-56 w-full object-contain object-top bg-[#FFFBF7]"
                />
                <div className="p-7">
                  <span className="inline-block text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-[#EBC1B7]/60 text-[#420D1C]">
                    1. Ambiance Florale
                  </span>
                  <h3 className="mt-4 font-serif-title text-2xl font-bold text-[#420D1C]">
                    {civil.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#420D1C]/80 leading-relaxed">
                    {civil.description}
                  </p>
                </div>
                <div className="mx-7 mb-7 mt-0 border-t border-[#EBC1B7]/60 pt-4 space-y-2 text-sm text-[#420D1C]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#8E303D]" />
                    <span>
                      {formatFrenchDate(civil.event_date)} de{" "}
                      {formatTimeFr(civil.start_time)}
                      {civil.end_time
                        ? ` à ${formatTimeFr(civil.end_time)}`
                        : ""}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#626B35] shrink-0 mt-0.5" />
                    <span>{civil.venue_name}</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 2. Mariage Religieux (Sobre et raffiné) */}
            {religious && (
              <motion.div
                whileHover={{ y: -4 }}
                className="rounded-3xl p-7 border border-[#626B35]/30 bg-gradient-to-br from-white to-[#F9FAF4] shadow-sm flex flex-col justify-between"
              >
                <div className="-mx-7 -mt-7 mb-6 overflow-hidden rounded-t-3xl bg-[#F9FAF4]">
                  <img
                    src="/images/couple/story-6.jpg"
                    alt="Hervé et Esther dans une pose romantique en tenues blanches"
                    loading="lazy"
                    className="h-56 w-full object-contain"
                  />
                </div>
                <div>
                  <span className="inline-block text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-[#626B35]/15 text-[#626B35]">
                    2. Bénédiction
                  </span>
                  <h3 className="mt-4 font-serif-title text-2xl font-bold text-[#420D1C]">
                    {religious.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#420D1C]/80 leading-relaxed">
                    {religious.description}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#626B35]/20 space-y-2 text-sm text-[#420D1C]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#8E303D]" />
                    <span>
                      {formatFrenchDate(religious.event_date)} à{" "}
                      {formatTimeFr(religious.start_time)}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#626B35] shrink-0 mt-0.5" />
                    <span>{religious.venue_name}</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 3. Soirée Black Elegance */}
            {evening && (
              <motion.div
                whileHover={{ y: -4 }}
                className="overflow-hidden rounded-3xl border border-zinc-700 black-elegance-bg text-white shadow-xl flex flex-col justify-between"
              >
                <img
                  src={EVENING_CEREMONY_PHOTO}
                  alt="Hervé en tenue noire et Esther en robe rouge pour la soirée"
                  className="h-56 w-full object-contain object-top bg-[#420D1C]"
                />
                <div className="p-7">
                  <span className="inline-block text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-white/10 text-zinc-200 border border-white/20">
                    3. BLACK ELEGANCE
                  </span>
                  <h3 className="mt-4 font-serif-title text-2xl font-bold text-white">
                    {evening.title}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
                    {evening.description}
                  </p>
                </div>
                <div className="mx-7 mb-7 mt-0 border-t border-zinc-800 pt-4 space-y-2 text-sm text-zinc-200">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-zinc-400" />
                    <span>
                      {formatFrenchDate(evening.event_date)} de{" "}
                      {formatTimeFr(evening.start_time)}
                      {evening.end_time
                        ? ` à ${formatTimeFr(evening.end_time)}`
                        : ""}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                    <span>{evening.venue_name}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
