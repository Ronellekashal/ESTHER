import React from "react";
import Link from "next/link";
import { Heart, Lock } from "lucide-react";

interface FooterProps {
  coupleName: string;
  slogan: string;
}

export function Footer({ coupleName, slogan }: FooterProps) {
  return (
    <footer className="bg-[#420D1C] text-[#F7E3B5] border-t border-[#8E303D]/40 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
              <Heart className="w-5 h-5 text-[#EBC1B7] fill-current" />
              <span className="font-script text-3xl text-[#F7E3B5]">
                {coupleName}
              </span>
            </div>
            <p className="text-sm text-[#EBC1B7]/90 italic">« {slogan} »</p>
            <p className="text-xs text-[#EBC1B7]/70 mt-1 tracking-widest uppercase">
              WEDDING ELEGANCE
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-sm text-[#F7E3B5]/90">
            <Link href="/notre-histoire" className="hover:text-white transition">
              Notre Histoire
            </Link>
            <Link href="/programme" className="hover:text-white transition">
              Programme
            </Link>
            <Link href="/rsvp" className="hover:text-white transition">
              RSVP
            </Link>
            <Link href="/boissons" className="hover:text-white transition">
              Boissons
            </Link>
            <Link href="/livre-dor" className="hover:text-white transition">
              Livre d&apos;or
            </Link>
            <Link href="/galerie" className="hover:text-white transition">
              Galerie
            </Link>
            <Link href="/mur-live" className="hover:text-white transition">
              Mur Live
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-[#EBC1B7] hover:text-white transition"
            >
              <Lock className="w-3.5 h-3.5" />
              Espace Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
