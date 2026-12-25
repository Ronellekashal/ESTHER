import React from "react";
import { requireAdmin } from "@/lib/auth";
import {
  createAdminOrSessionClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminRsvpPage() {
  await requireAdmin(["super_admin", "organizer"]);

  let rsvps: Array<Record<string, unknown>> = [];
  if (isSupabaseConfigured()) {
    const admin = await createAdminOrSessionClient();
    const { data } = await admin
      .from("rsvp")
      .select("*, guest:guests(full_name, couple_or_family_name, allocated_seats), participants(id, full_name)")
      .order("responded_at", { ascending: false });
    rsvps = data || [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
          Confirmations RSVP
        </h1>
        <p className="text-sm text-[#420D1C]/75">
          Suivi des réponses de présence pour le mariage civil uniquement et
          liste des participants confirmés.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#EBC1B7] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#420D1C] text-[#F7E3B5] text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Invité</th>
                <th className="px-4 py-3.5">Réponse</th>
                <th className="px-4 py-3.5">Places confirmées</th>
                <th className="px-4 py-3.5">Participants</th>
                <th className="px-4 py-3.5">Allergies / Notes</th>
                <th className="px-4 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBC1B7]/40">
              {rsvps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#420D1C]/60">
                    Aucune confirmation RSVP enregistrée pour le moment.
                  </td>
                </tr>
              ) : (
                rsvps.map((r) => {
                  const guest = Array.isArray(r.guest)
                    ? r.guest[0]
                    : (r.guest as Record<string, unknown> | null);
                  const parts = Array.isArray(r.participants)
                    ? (r.participants as Array<{ id: string; full_name: string }>)
                    : [];
                  return (
                    <tr key={String(r.id)} className="hover:bg-[#FFFBF7]">
                      <td className="px-4 py-3 font-semibold text-[#420D1C]">
                        {String(guest?.full_name || "—")}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            r.attending
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {r.attending ? "Présent" : "Absent"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {Number(r.confirmed_seats)} /{" "}
                        {Number(guest?.allocated_seats || 0)}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-700">
                        {parts.map((p) => p.full_name).join(", ") || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600">
                        {String(r.dietary_notes || "—")}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-500">
                        {new Date(String(r.responded_at)).toLocaleDateString(
                          "fr-FR"
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
