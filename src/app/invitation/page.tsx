import React from "react";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { DigitalInvitationCard } from "@/components/public/DigitalInvitationCard";
import { getGuestBundleByToken, getPublicWeddingBundle } from "@/lib/data/wedding";

export const dynamic = "force-dynamic";

export default async function DigitalInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const [bundle, guestBundle] = await Promise.all([
    getPublicWeddingBundle(),
    token ? getGuestBundleByToken(token) : Promise.resolve(null),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        coupleName={bundle.settings.couple_display_name}
        guestToken={guestBundle?.invitation.access_token || null}
        guestName={guestBundle?.guest.full_name || null}
      />
      <main className="flex-1">
        <DigitalInvitationCard
          settings={bundle.settings}
          events={bundle.events}
          guestName={guestBundle?.guest.full_name || "Cher(e) Invité(e)"}
          allocatedSeats={guestBundle?.guest.allocated_seats || 2}
          accessToken={guestBundle?.invitation.access_token || null}
        />
      </main>
      <Footer
        coupleName={bundle.settings.couple_display_name}
        slogan={bundle.settings.slogan}
      />
    </div>
  );
}
