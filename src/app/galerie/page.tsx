import React from "react";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { MediaGalleryView } from "@/components/public/MediaGalleryView";
import { getCoupleArchivePhotos } from "@/lib/couple-archive";
import { getGuestBundleByToken, getPublicWeddingBundle } from "@/lib/data/wedding";

export const dynamic = "force-dynamic";

export default async function GaleriePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const [bundle, guestBundle, archivePhotos] = await Promise.all([
    getPublicWeddingBundle(),
    token ? getGuestBundleByToken(token) : Promise.resolve(null),
    getCoupleArchivePhotos(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        coupleName={bundle.settings.couple_display_name}
        guestToken={guestBundle?.invitation.access_token || null}
        guestName={guestBundle?.guest.full_name || null}
      />
      <main className="flex-1">
        <MediaGalleryView
          mediaFiles={[...bundle.mediaFiles, ...archivePhotos]}
          coupleName={bundle.settings.couple_display_name}
          guestToken={guestBundle?.invitation.access_token || null}
        />
      </main>
      <Footer
        coupleName={bundle.settings.couple_display_name}
        slogan={bundle.settings.slogan}
      />
    </div>
  );
}
