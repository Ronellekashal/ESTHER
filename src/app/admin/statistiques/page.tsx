import React from "react";
import { requireAdmin } from "@/lib/auth";
import {
  createAdminOrSessionClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { AdminCharts } from "@/components/admin/AdminCharts";

export const dynamic = "force-dynamic";

export default async function AdminStatisticsPage() {
  await requireAdmin(["super_admin", "organizer"]);

  let rsvpData = [
    { name: "Confirmés", value: 0 },
    { name: "Absents", value: 0 },
    { name: "En attente", value: 0 },
  ];
  let drinksData: Array<{ name: string; count: number }> = [];

  if (isSupabaseConfigured()) {
    const admin = await createAdminOrSessionClient();
    const [guestsRes, prefsRes, drinksRes] = await Promise.all([
      admin.from("guests").select("rsvp_status"),
      admin.from("guest_drink_preferences").select("drink_id"),
      admin.from("drinks").select("id, name"),
    ]);

    const guests = guestsRes.data || [];
    rsvpData = [
      {
        name: "Confirmés",
        value: guests.filter((g) => g.rsvp_status === "confirmed").length,
      },
      {
        name: "Absents",
        value: guests.filter((g) => g.rsvp_status === "declined").length,
      },
      {
        name: "En attente",
        value: guests.filter((g) => g.rsvp_status === "pending").length,
      },
    ];

    const map = new Map<string, number>();
    for (const p of prefsRes.data || []) {
      map.set(p.drink_id, (map.get(p.drink_id) || 0) + 1);
    }
    drinksData = (drinksRes.data || []).map((d) => ({
      name: d.name,
      count: map.get(d.id) || 0,
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
          Statistiques Détaillées
        </h1>
        <p className="text-sm text-[#420D1C]/75">
          Analyse visuelle des confirmations et des préférences de boissons.
        </p>
      </div>
      <AdminCharts rsvpData={rsvpData} drinksData={drinksData} />
    </div>
  );
}
