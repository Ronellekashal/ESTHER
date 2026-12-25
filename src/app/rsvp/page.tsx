import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { KeyRound, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { getPublicWeddingBundle } from "@/lib/data/wedding";

export const dynamic = "force-dynamic";

export default async function RsvpEntryPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  if (token) {
    redirect(`/invite/${encodeURIComponent(token)}#rsvp`);
  }

  const bundle = await getPublicWeddingBundle();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar coupleName={bundle.settings.couple_display_name} />
      <main className="flex-1 floral-pattern-bg py-16 sm:py-24">
        <div className="max-w-xl mx-auto px-4">
          <div className="bg-white rounded-3xl border-2 border-[#EBC1B7] p-8 sm:p-10 shadow-sm text-center space-y-6">
            <div className="w-14 h-14 rounded-full bg-[#420D1C] text-[#F7E3B5] flex items-center justify-center mx-auto">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
                CONFIRMER MA PRÉSENCE AU MARIAGE CIVIL
              </h1>
              <p className="mt-3 text-sm text-[#420D1C]/80 leading-relaxed">
                La confirmation de présence concerne{" "}
                <strong>uniquement le mariage civil</strong>. Pour garantir la
                sécurité de votre invitation et respecter le nombre de places
                attribuées, elle s&apos;effectue depuis votre{" "}
                <strong>lien personnel ou QR code</strong>.
              </p>
            </div>

            <form
              action="/api/invite/lookup"
              method="POST"
              className="space-y-4 text-left pt-2"
            >
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#8E303D]">
                Ou saisissez votre jeton d&apos;invitation personnel :
              </label>
              <input
                type="text"
                name="token"
                required
                placeholder="Collez votre code d'accès personnel"
                className="w-full px-4 py-3 rounded-xl border border-[#EBC1B7] text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
              />
              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#420D1C] text-[#F7E3B5] font-semibold text-sm hover:bg-[#8E303D] transition flex items-center justify-center gap-2"
              >
                Accéder à mon espace RSVP
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-2">
              <Link
                href="/programme"
                className="text-xs font-medium text-[#8E303D] hover:underline"
              >
                Consulter d&apos;abord le programme des trois cérémonies
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer
        coupleName={bundle.settings.couple_display_name}
        slogan={bundle.settings.slogan}
      />
    </div>
  );
}
