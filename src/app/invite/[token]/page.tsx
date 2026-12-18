import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calendar,
  Camera,
  CheckCircle2,
  MessageSquareHeart,
  QrCode,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { RsvpForm } from "@/components/public/RsvpForm";
import { DrinkSelector } from "@/components/public/DrinkSelector";
import { getGuestBundleByToken, getPublicWeddingBundle } from "@/lib/data/wedding";

export const dynamic = "force-dynamic";

export default async function GuestPortalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [bundle, guestBundle] = await Promise.all([
    getPublicWeddingBundle(),
    getGuestBundleByToken(token),
  ]);

  if (!guestBundle) {
    notFound();
  }

  const { guest, invitation, rsvp, participants, drinkPreferences } =
    guestBundle;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        coupleName={bundle.settings.couple_display_name}
        guestToken={invitation.access_token}
        guestName={guest.full_name}
      />

      <main className="flex-1 floral-pattern-bg py-10 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Bannière de bienvenue personnalisée */}
          <section className="rounded-3xl bg-[#420D1C] text-[#F7E3B5] p-7 sm:p-10 shadow-xl border border-[#8E303D]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.25em] text-[#EBC1B7]">
                  Espace Personnel d&apos;Invitation
                </p>
                <h1 className="font-serif-title text-2xl sm:text-4xl font-bold text-white">
                  BIENVENUE À NOTRE MARIAGE, CHER(E) {guest.full_name.toUpperCase()} ! ❤️
                </h1>
                {guest.couple_or_family_name && (
                  <p className="text-sm text-[#EBC1B7]">
                    Invitation : {guest.couple_or_family_name}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 flex items-center gap-2.5">
                  <Users className="w-5 h-5 text-[#F7E3B5]" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#EBC1B7]">
                      Places attribuées
                    </span>
                    <span className="font-bold text-lg text-white">
                      {guest.allocated_seats}{" "}
                      {guest.allocated_seats > 1 ? "places" : "place"}
                    </span>
                  </div>
                </div>

                <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 flex items-center gap-2.5">
                  <QrCode className="w-5 h-5 text-[#F7E3B5]" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#EBC1B7]">
                      Code contrôle entrée
                    </span>
                    <span className="font-mono font-bold text-xs text-white">
                      {invitation.checkin_code}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Raccourcis rapides */}
            <div className="mt-6 pt-6 border-t border-white/15 flex flex-wrap gap-3">
              <Link
                href={`/programme?token=${invitation.access_token}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-medium transition"
              >
                <Calendar className="w-4 h-4" />
                Programme des 3 cérémonies
              </Link>
              <a
                href="#rsvp"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#626B35] hover:bg-[#4c5428] text-white text-xs sm:text-sm font-medium transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                Confirmer ma présence
              </a>
              <Link
                href={`/livre-dor?token=${invitation.access_token}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-medium transition"
              >
                <MessageSquareHeart className="w-4 h-4" />
                Livre d&apos;or
              </Link>
              <Link
                href={`/galerie?token=${invitation.access_token}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-medium transition"
              >
                <Camera className="w-4 h-4" />
                Photos &amp; Vidéos
              </Link>
            </div>
          </section>

          {/* Formulaire RSVP */}
          <RsvpForm
            accessToken={invitation.access_token}
            guest={guest}
            existingRsvp={rsvp}
            existingParticipants={participants}
            rsvpDeadline={bundle.settings.rsvp_deadline}
          />

          {/* Choix des boissons */}
          <DrinkSelector
            drinks={bundle.drinks}
            accessToken={invitation.access_token}
            participants={participants}
            initialSelections={drinkPreferences}
          />
        </div>
      </main>

      <Footer
        coupleName={bundle.settings.couple_display_name}
        slogan={bundle.settings.slogan}
      />
    </div>
  );
}
