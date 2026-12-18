import React from "react";
import { requireAdmin } from "@/lib/auth";
import {
  createAdminOrSessionClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { AdminCharts } from "@/components/admin/AdminCharts";
import {
  Users,
  Armchair,
  FileText,
  Send,
  CheckCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Wine,
  MessageSquareHeart,
  Camera,
  Film,
  Download,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  await requireAdmin(["super_admin", "organizer"]);
  const params = await searchParams;

  const stats = {
    guests: 0,
    seats: 0,
    pdfGenerated: 0,
    waSent: 0,
    waDelivered: 0,
    confirmed: 0,
    declined: 0,
    pending: 0,
    drinkPrefs: 0,
    messages: 0,
    photos: 0,
    videos: 0,
    downloads: 0,
  };

  let drinksData: Array<{ name: string; count: number }> = [];

  if (isSupabaseConfigured()) {
    const admin = await createAdminOrSessionClient();
    const [
      guestsRes,
      invRes,
      delRes,
      prefsRes,
      msgsRes,
      mediaRes,
      dlRes,
      drinksRes,
    ] = await Promise.all([
      admin.from("guests").select("allocated_seats, rsvp_status"),
      admin.from("invitations").select("pdf_status"),
      admin.from("invitation_deliveries").select("status"),
      admin.from("guest_drink_preferences").select("drink_id"),
      admin.from("guest_messages").select("id", { count: "exact", head: true }),
      admin.from("media_files").select("media_type"),
      admin.from("media_downloads").select("id", { count: "exact", head: true }),
      admin.from("drinks").select("id, name"),
    ]);

    const guests = guestsRes.data || [];
    stats.guests = guests.length;
    stats.seats = guests.reduce((acc, g) => acc + (g.allocated_seats || 0), 0);
    stats.confirmed = guests.filter((g) => g.rsvp_status === "confirmed").length;
    stats.declined = guests.filter((g) => g.rsvp_status === "declined").length;
    stats.pending = guests.filter((g) => g.rsvp_status === "pending").length;

    stats.pdfGenerated = (invRes.data || []).filter(
      (i) => i.pdf_status === "generated"
    ).length;

    const deliveries = delRes.data || [];
    stats.waSent = deliveries.filter((d) =>
      ["sent", "delivered", "read"].includes(d.status)
    ).length;
    stats.waDelivered = deliveries.filter((d) =>
      ["delivered", "read"].includes(d.status)
    ).length;

    const prefs = prefsRes.data || [];
    stats.drinkPrefs = prefs.length;
    stats.messages = msgsRes.count || 0;

    const media = mediaRes.data || [];
    stats.photos = media.filter((m) => m.media_type === "photo").length;
    stats.videos = media.filter((m) => m.media_type === "video").length;
    stats.downloads = dlRes.count || 0;

    const drinkCountMap = new Map<string, number>();
    for (const p of prefs) {
      drinkCountMap.set(p.drink_id, (drinkCountMap.get(p.drink_id) || 0) + 1);
    }
    drinksData = (drinksRes.data || []).map((d) => ({
      name: d.name,
      count: drinkCountMap.get(d.id) || 0,
    }));
  }

  const cards = [
    { label: "Invités", value: stats.guests, icon: Users },
    { label: "Places attribuées", value: stats.seats, icon: Armchair },
    { label: "PDF générés", value: stats.pdfGenerated, icon: FileText },
    { label: "WhatsApp envoyés", value: stats.waSent, icon: Send },
    { label: "WhatsApp livrés", value: stats.waDelivered, icon: CheckCheck },
    { label: "Présences confirmées", value: stats.confirmed, icon: CheckCircle2 },
    { label: "Absences", value: stats.declined, icon: XCircle },
    { label: "Réponses en attente", value: stats.pending, icon: Clock },
    { label: "Choix de boissons", value: stats.drinkPrefs, icon: Wine },
    { label: "Messages reçus", value: stats.messages, icon: MessageSquareHeart },
    { label: "Photos publiées", value: stats.photos, icon: Camera },
    { label: "Vidéos publiées", value: stats.videos, icon: Film },
    { label: "Téléchargements", value: stats.downloads, icon: Download },
  ];

  const rsvpData = [
    { name: "Confirmés", value: stats.confirmed },
    { name: "Absents", value: stats.declined },
    { name: "En attente", value: stats.pending },
  ];

  return (
    <div className="space-y-8">
      {params.erreur === "acces_refuse" && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
          Cette section est réservée aux comptes Super Administrateur.
        </div>
      )}
      <div>
        <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
          Tableau de Bord Administrateur
        </h1>
        <p className="text-sm text-[#420D1C]/75 mt-1">
          Vue d&apos;ensemble en temps réel de votre mariage — WEDDING ELEGANCE.
        </p>
      </div>

      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="min-w-0 bg-white rounded-2xl border border-[#EBC1B7] p-3.5 sm:p-4 shadow-sm flex items-center gap-3 sm:gap-3.5"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#F7E3B5]/60 text-[#420D1C] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-bold text-[#420D1C] tabular-nums">
                  {c.value}
                </p>
                <p className="text-xs text-[#420D1C]/70">{c.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <AdminCharts rsvpData={rsvpData} drinksData={drinksData} />
    </div>
  );
}
