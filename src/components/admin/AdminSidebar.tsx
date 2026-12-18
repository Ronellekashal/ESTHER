"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Calendar,
  Camera,
  CheckCircle2,
  FileText,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  QrCode,
  Send,
  Settings,
  Users,
  Wine,
  X,
  ExternalLink,
} from "lucide-react";
import { createClient, isSupabaseBrowserConfigured } from "@/lib/supabase/client";
import type { UserProfile } from "@/types/database";

const ADMIN_MENU = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, superAdminOnly: false },
  { href: "/admin/invites", label: "Gestion des invités", icon: Users, superAdminOnly: false },
  { href: "/admin/invitations", label: "Invitations PDF", icon: FileText, superAdminOnly: false },
  { href: "/admin/whatsapp", label: "Envois WhatsApp", icon: Send, superAdminOnly: true },
  { href: "/admin/rsvp", label: "Confirmations RSVP", icon: CheckCircle2, superAdminOnly: false },
  { href: "/admin/boissons", label: "Gestion des boissons", icon: Wine, superAdminOnly: false },
  { href: "/admin/livre-dor", label: "Livre d'or", icon: MessageSquareHeart, superAdminOnly: false },
  { href: "/admin/medias", label: "Photos et vidéos", icon: Camera, superAdminOnly: true },
  { href: "/admin/programme", label: "Programme", icon: Calendar, superAdminOnly: true },
  { href: "/admin/qr-codes", label: "QR codes", icon: QrCode, superAdminOnly: false },
  { href: "/admin/statistiques", label: "Statistiques", icon: BarChart3, superAdminOnly: false },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings, superAdminOnly: true },
];

export function AdminSidebar({ admin }: { admin: UserProfile }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    if (isSupabaseBrowserConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/admin/connexion");
    router.refresh();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#420D1C] text-[#F7E3B5]">
      <div className="p-4 xl:p-5 border-b border-[#8E303D]/50">
        <div className="flex items-center gap-2.5 min-w-0">
          <Heart className="w-5 h-5 shrink-0 text-[#EBC1B7] fill-current" />
          <span className="font-script text-xl xl:text-2xl truncate text-[#F7E3B5]">
            Wedding Elegance
          </span>
        </div>
        <p className="text-[10px] xl:text-[11px] uppercase tracking-widest text-[#EBC1B7]/80 mt-1 truncate">
          Administration • {admin.role === "super_admin" ? "Super Admin" : "Organisateur"}
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {ADMIN_MENU.filter(
          (item) => !item.superAdminOnly || admin.role === "super_admin"
        ).map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? "bg-[#F7E3B5] text-[#420D1C] shadow-sm"
                  : "text-[#F7E3B5]/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#8E303D]/50 space-y-2">
        <div className="text-xs text-[#EBC1B7] truncate px-1">
          {admin.full_name} ({admin.email})
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Voir le site public
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-[#8E303D] hover:bg-red-700 text-white text-xs font-medium transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Barre mobile */}
      <div className="lg:hidden sticky top-0 z-40 w-full bg-[#420D1C] text-[#F7E3B5] px-3 sm:px-4 h-14 flex items-center justify-between gap-3 border-b border-[#8E303D]">
        <span className="font-script text-xl sm:text-2xl truncate">Wedding Elegance Admin</span>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="shrink-0 p-2 rounded-lg bg-white/10"
          aria-label="Menu admin"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-[min(18rem,85vw)] h-full shadow-2xl">{navContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Sidebar Desktop */}
      <aside className="hidden lg:block w-64 xl:w-72 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>
    </>
  );
}
