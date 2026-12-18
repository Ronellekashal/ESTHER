import React from "react";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { DrinkSelector } from "@/components/public/DrinkSelector";
import { getGuestBundleByToken, getPublicWeddingBundle } from "@/lib/data/wedding";

export const dynamic = "force-dynamic";

export default async function BoissonsPage({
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
    <div className="min-h-screen flex flex-col bg-[#09090B]">
      <Navbar
        coupleName={bundle.settings.couple_display_name}
        guestToken={guestBundle?.invitation.access_token || null}
        guestName={guestBundle?.guest.full_name || null}
        darkTheme
      />
      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto">
        <DrinkSelector
          drinks={bundle.drinks}
          accessToken={guestBundle?.invitation.access_token || null}
          participants={guestBundle?.participants || []}
          initialSelections={guestBundle?.drinkPreferences || []}
        />
      </main>
      <Footer
        coupleName={bundle.settings.couple_display_name}
        slogan={bundle.settings.slogan}
      />
    </div>
  );
}
