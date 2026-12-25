import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { FALLBACK_APPROVED_MESSAGES } from "@/lib/data/wedding";
import { guestMessageSchema } from "@/lib/validations";
import { notifyCoupleOfGuestMessage } from "@/lib/notifications";
import type { GuestMessage } from "@/types/database";

// Mémoire locale pour le mode démo sans Supabase
const localMessagesStore: GuestMessage[] = [...FALLBACK_APPROVED_MESSAGES];

export async function GET() {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ messages: localMessagesStore });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("guest_messages")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ messages: localMessagesStore });
  }

  return NextResponse.json({
    messages:
      data && data.length > 0 ? data : localMessagesStore,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = guestMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Message invalide." },
        { status: 400 }
      );
    }

    const textMessage = parsed.data.message.trim();
    const audioUrl = parsed.data.audio_url || null;

    if (!textMessage && !audioUrl) {
      return NextResponse.json(
        {
          error:
            "Veuillez écrire un message ou enregistrer un message vocal.",
        },
        { status: 400 }
      );
    }

    const finalMessage = textMessage || "Message vocal pour les mariés 🎙️";

    if (!isSupabaseAdminConfigured()) {
      const localEntry: GuestMessage = {
        id: `local-msg-${Date.now()}`,
        guest_id: null,
        author_name: parsed.data.author_name,
        message: finalMessage,
        emoji: parsed.data.emoji || "❤️",
        photo_url: parsed.data.photo_url || null,
        photo_storage_path: parsed.data.photo_storage_path || null,
        audio_url: audioUrl,
        status: "approved",
        couple_reply: null,
        replied_at: null,
        created_at: new Date().toISOString(),
      };
      localMessagesStore.unshift(localEntry);
      await notifyCoupleOfGuestMessage({
        authorName: parsed.data.author_name,
        message: finalMessage,
        emoji: parsed.data.emoji || "❤️",
        audioUrl,
        photoUrl: parsed.data.photo_url || null,
      });
      return NextResponse.json({ ok: true, message: localEntry });
    }

    const admin = createAdminClient();
    let guestId: string | null = null;

    if (parsed.data.access_token) {
      const { data: inv } = await admin
        .from("invitations")
        .select("guest_id, is_revoked")
        .eq("access_token", parsed.data.access_token)
        .maybeSingle();
      if (inv && !inv.is_revoked) {
        guestId = inv.guest_id;
      }
    }

    const { error } = await admin.from("guest_messages").insert({
      guest_id: guestId,
      author_name: parsed.data.author_name,
      message: finalMessage,
      emoji: parsed.data.emoji || "❤️",
      photo_url: parsed.data.photo_url || null,
      photo_storage_path: parsed.data.photo_storage_path || null,
      audio_url: audioUrl,
      status: "pending",
    });

    if (error) {
      return NextResponse.json(
        { error: "Impossible d'enregistrer votre message." },
        { status: 500 }
      );
    }

    await notifyCoupleOfGuestMessage({
      authorName: parsed.data.author_name,
      message: finalMessage,
      emoji: parsed.data.emoji || "❤️",
      audioUrl,
      photoUrl: parsed.data.photo_url || null,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}
