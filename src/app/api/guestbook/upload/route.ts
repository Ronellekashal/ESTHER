import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_AUDIO_TYPES = new Set([
  "audio/webm",
  "audio/mp4",
  "audio/ogg",
  "audio/mpeg",
  "audio/wav",
  "audio/aac",
]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 Mo

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Fichier manquant." }, { status: 400 });
    }

    const baseType = file.type.split(";")[0].trim().toLowerCase();
    const isImage = ALLOWED_IMAGE_TYPES.has(baseType);
    const isAudio = ALLOWED_AUDIO_TYPES.has(baseType);

    if (!isImage && !isAudio) {
      return NextResponse.json(
        {
          error:
            "Format non autorisé (images JPEG/PNG/WebP ou audio WebM/MP3/OGG/MP4).",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Le fichier dépasse la taille maximale de 10 Mo." },
        { status: 400 }
      );
    }

    const ext =
      file.name.split(".").pop()?.toLowerCase() ||
      (isAudio ? "webm" : "jpg");
    const safeFileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;
    const storagePath = `guestbook/${safeFileName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    if (isSupabaseAdminConfigured()) {
      const admin = createAdminClient();
      const { error } = await admin.storage
        .from("wedding-assets")
        .upload(storagePath, buffer, {
          contentType: baseType,
          upsert: false,
        });

      if (!error) {
        const { data: pub } = admin.storage
          .from("wedding-assets")
          .getPublicUrl(storagePath);

        return NextResponse.json({
          ok: true,
          storagePath,
          publicUrl: pub.publicUrl,
        });
      }
    }

    // Mode local sans Supabase : sauvegarde dans public/uploads/guestbook (ou Data URI en dernier recours)
    try {
      const uploadDir = path.join(
        process.cwd(),
        "public",
        "uploads",
        "guestbook"
      );
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, safeFileName), buffer);
      return NextResponse.json({
        ok: true,
        storagePath,
        publicUrl: `/uploads/guestbook/${safeFileName}`,
      });
    } catch {
      const dataUrl = `data:${baseType};base64,${buffer.toString("base64")}`;
      return NextResponse.json({
        ok: true,
        storagePath,
        publicUrl: dataUrl,
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Erreur lors du traitement du fichier." },
      { status: 500 }
    );
  }
}
