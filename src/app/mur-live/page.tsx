import React from "react";
import { Navbar } from "@/components/public/Navbar";
import { LiveWallView } from "@/components/public/LiveWallView";
import { getPublicWeddingBundle } from "@/lib/data/wedding";

export const dynamic = "force-dynamic";

export default async function MurLivePage() {
  const bundle = await getPublicWeddingBundle();

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B]">
      <Navbar coupleName={bundle.settings.couple_display_name} darkTheme />
      <main className="flex-1">
        <LiveWallView
          initialMessages={bundle.approvedMessages}
          coupleName={bundle.settings.couple_display_name}
        />
      </main>
    </div>
  );
}
