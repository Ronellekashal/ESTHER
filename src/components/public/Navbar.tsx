"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, X, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavbarProps {
  coupleName: string;
  guestToken?: string | null;
  guestName?: string | null;
  darkTheme?: boolean;
}

export function Navbar({
  coupleName,
  guestToken,
  guestName,
  darkTheme = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const tokenQuery = guestToken ? `?token=${encodeURIComponent(guestToken)}` : "";

  const links = [
    { href: `/${tokenQuery}`, label: "Accueil" },
    { href: `/invitation${tokenQuery}`, label: "Invitation" },
    { href: `/notre-histoire${tokenQuery}`, label: "Notre Histoire" },
    { href: `/programme${tokenQuery}`, label: "Programme" },
    {
      href: guestToken ? `/invite/${guestToken}#rsvp` : "/rsvp",
      label: "RSVP",
    },
    {
      href: guestToken ? `/invite/${guestToken}#boissons` : `/boissons${tokenQuery}`,
      label: "Boissons",
    },
    { href: `/livre-dor${tokenQuery}`, label: "Livre d'or" },
    { href: `/galerie${tokenQuery}`, label: "Galerie" },
    { href: "/mur-live", label: "Mur Live" },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 backdrop-blur-md border-b transition-colors",
        darkTheme
          ? "bg-[#09090B]/90 border-zinc-800 text-white"
          : "bg-[#FFFBF7]/90 border-[#EBC1B7]/60 text-[#420D1C]"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href={guestToken ? `/invite/${guestToken}` : "/"}
          className="flex items-center gap-2.5 shrink-0"
        >
          <span
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center border",
              darkTheme
                ? "bg-zinc-900 border-zinc-700 text-[#EBC1B7]"
                : "bg-[#420D1C] border-[#F7E3B5] text-[#F7E3B5]"
            )}
          >
            <Heart className="w-4 h-4 fill-current" />
          </span>
          <div className="leading-tight">
            <span className="font-script text-2xl block">{coupleName}</span>
          </div>
        </Link>

        {guestName && (
          <Link
            href={`/invite/${guestToken}`}
            className={cn(
              "hidden xl:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full border",
              darkTheme
                ? "bg-zinc-900 border-zinc-700 text-zinc-200"
                : "bg-[#F7E3B5]/60 border-[#EBC1B7] text-[#420D1C]"
            )}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#8E303D]" />
            Espace de {guestName}
          </Link>
        )}

        <nav className="hidden lg:flex items-center gap-1">
          {links.map((item) => {
            const baseHref = item.href.split("?")[0].split("#")[0];
            const isActive =
              baseHref === "/"
                ? pathname === "/"
                : pathname.startsWith(baseHref);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                  isActive
                    ? darkTheme
                      ? "bg-white text-black"
                      : "bg-[#420D1C] text-[#F7E3B5]"
                    : darkTheme
                    ? "text-zinc-300 hover:text-white hover:bg-zinc-800/70"
                    : "text-[#420D1C]/80 hover:text-[#420D1C] hover:bg-[#EBC1B7]/30"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            className={cn(
              "ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
              darkTheme
                ? "border-zinc-700 text-zinc-300 hover:border-white hover:text-white"
                : "border-[#8E303D]/40 text-[#8E303D] hover:bg-[#8E303D] hover:text-white"
            )}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Ouvrir le menu"
          className={cn(
            "lg:hidden p-2 rounded-lg border",
            darkTheme
              ? "border-zinc-700 text-white"
              : "border-[#EBC1B7] text-[#420D1C]"
          )}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className={cn(
            "lg:hidden border-t px-4 py-4 space-y-1.5",
            darkTheme
              ? "bg-[#09090B] border-zinc-800 text-white"
              : "bg-[#FFFBF7] border-[#EBC1B7]/60 text-[#420D1C]"
          )}
        >
          {guestName && (
            <Link
              href={`/invite/${guestToken}`}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F7E3B5]/50 text-[#420D1C] text-sm font-medium mb-2"
            >
              <Sparkles className="w-4 h-4 text-[#8E303D]" />
              Mon espace invité ({guestName})
            </Link>
          )}
          {links.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "block px-3 py-2.5 rounded-lg text-sm font-medium",
                darkTheme
                  ? "hover:bg-zinc-900 text-zinc-200"
                  : "hover:bg-[#EBC1B7]/30 text-[#420D1C]"
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-[#8E303D] border-t border-[#EBC1B7]/40 mt-2 pt-3"
          >
            <ShieldCheck className="w-4 h-4" />
            Administration du mariage
          </Link>
        </div>
      )}
    </header>
  );
}
