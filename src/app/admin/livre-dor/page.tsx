"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Trash2, XCircle } from "lucide-react";
import type { GuestMessage } from "@/types/database";

export default function AdminGuestbookPage() {
  const [messages, setMessages] = useState<GuestMessage[]>([]);
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadMessages = async () => {
    const res = await fetch("/api/admin/guestbook/list", { cache: "no-store" }).catch(
      () => null
    );
    if (res && res.ok) {
      const data = await res.json();
      setMessages(data.messages || []);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleModerate = async (
    id: string,
    status?: "approved" | "rejected",
    coupleReply?: string
  ) => {
    const res = await fetch("/api/admin/guestbook", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status,
        couple_reply: coupleReply,
      }),
    });
    if (res.ok) {
      setFeedback("Message mis à jour.");
      await loadMessages();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/guestbook?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedback("Message supprimé.");
      await loadMessages();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
          Modération du Livre d&apos;Or
        </h1>
        <p className="text-sm text-[#420D1C]/75">
          Approuvez les messages avant publication sur le site et sur le mur en
          direct.
        </p>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-2xl bg-[#F7E3B5]/60 border border-[#EBC1B7] text-sm text-[#420D1C]">
          {feedback}
        </div>
      )}

      <div className="space-y-4">
        {messages.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EBC1B7] p-8 text-center text-sm text-[#420D1C]/60">
            Aucun message reçu pour le moment.
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-3xl border border-[#EBC1B7] p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{m.emoji || "❤️"}</span>
                  <span className="font-serif-title font-bold text-lg text-[#420D1C]">
                    {m.author_name}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      m.status === "approved"
                        ? "bg-emerald-100 text-emerald-800"
                        : m.status === "rejected"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {m.status === "approved"
                      ? "Approuvé"
                      : m.status === "rejected"
                      ? "Rejeté"
                      : "En attente"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleModerate(m.id, "approved")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#626B35] text-white text-xs font-medium"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approuver
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModerate(m.id, "rejected")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-600 text-white text-xs font-medium"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Rejeter
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    className="p-2 rounded-full text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#420D1C]/85">{m.message}</p>
              {m.audio_url && (
                <div className="p-2.5 rounded-2xl bg-[#FFFBF7] border border-[#EBC1B7]">
                  <audio controls src={m.audio_url} className="w-full h-10" />
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyMap[m.id] ?? m.couple_reply ?? ""}
                  onChange={(e) =>
                    setReplyMap((prev) => ({ ...prev, [m.id]: e.target.value }))
                  }
                  placeholder="Réponse des mariés (facultatif)..."
                  className="flex-1 px-4 py-2 rounded-xl border border-[#EBC1B7] text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleModerate(m.id, undefined, replyMap[m.id] ?? "")
                  }
                  className="px-4 py-2 rounded-xl bg-[#420D1C] text-[#F7E3B5] text-xs font-semibold"
                >
                  Répondre
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
