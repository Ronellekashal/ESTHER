import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";
import { readFile } from "node:fs/promises";
import { relative, resolve, sep } from "node:path";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { FALLBACK_MEDIA_FILES } from "@/lib/data/wedding";
import { hashIpAddress } from "@/lib/tokens";
import type { MediaFile } from "@/types/database";

async function readFallbackPhoto(file: MediaFile): Promise<Buffer> {
  const publicUrl = file.public_url;
  if (!publicUrl?.startsWith("/") || publicUrl.startsWith("//")) {
    throw new Error("Chemin de photo de démonstration invalide.");
  }

  const publicDirectory = resolve(process.cwd(), "public");
  const imagePath = resolve(publicDirectory, ...publicUrl.slice(1).split("/"));
  const pathFromPublic = relative(publicDirectory, imagePath);
  if (pathFromPublic === ".." || pathFromPublic.startsWith(`..${sep}`)) {
    throw new Error("Chemin de photo de démonstration invalide.");
  }
  return readFile(imagePath);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fileIds: string[] =
      Array.isArray(body.file_ids) &&
      body.file_ids.every((id: unknown) => typeof id === "string")
        ? body.file_ids
        : [];
    const token: string | null = body.token || null;

    const uniqueFileIds = [...new Set(fileIds)];
    if (uniqueFileIds.length === 0 || uniqueFileIds.length > 50) {
      return NextResponse.json(
        { error: "Sélectionnez entre 1 et 50 fichiers." },
        { status: 400 }
      );
    }

    const fallbackById = new Map(
      FALLBACK_MEDIA_FILES.map((file) => [file.id, file])
    );

    if (!isSupabaseAdminConfigured()) {
      const files = uniqueFileIds.map((id) => fallbackById.get(id));
      if (
        files.some((file) => !file || !file.is_visible || !file.allow_download)
      ) {
        return NextResponse.json(
          { error: "Aucun fichier de démonstration téléchargeable trouvé." },
          { status: 404 }
        );
      }

      const zip = new JSZip();
      for (const file of files) {
        if (file) zip.file(file.file_name, await readFallbackPhoto(file));
      }

      const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
      return new NextResponse(new Uint8Array(zipBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition":
            'attachment; filename="souvenirs-mariage.zip"',
        },
      });
    }

    const admin = createAdminClient();
    const fallbackFiles = uniqueFileIds
      .map((id) => fallbackById.get(id))
      .filter(
        (file): file is MediaFile =>
          Boolean(file && file.is_visible && file.allow_download)
      );
    const databaseFileIds = uniqueFileIds.filter((id) => !fallbackById.has(id));
    let databaseFiles: MediaFile[] = [];

    if (databaseFileIds.length > 0) {
      const { data, error } = await admin
        .from("media_files")
        .select("*")
        .in("id", databaseFileIds)
        .eq("is_visible", true)
        .eq("allow_download", true);

      if (error) {
        return NextResponse.json(
          { error: "Impossible de charger les fichiers téléchargeables." },
          { status: 500 }
        );
      }
      databaseFiles = (data as MediaFile[] | null) || [];
    }

    if (fallbackFiles.length + databaseFiles.length !== uniqueFileIds.length) {
      return NextResponse.json(
        { error: "Un ou plusieurs fichiers ne sont pas téléchargeables." },
        { status: 404 }
      );
    }

    let guestId: string | null = null;
    if (token) {
      const { data: inv } = await admin
        .from("invitations")
        .select("guest_id, is_revoked")
        .eq("access_token", token)
        .maybeSingle();
      if (inv && !inv.is_revoked) {
        guestId = inv.guest_id;
      }
    }

    const zip = new JSZip();
    const databaseFilesById = new Map(
      databaseFiles.map((file) => [file.id, file])
    );

    for (const fileId of uniqueFileIds) {
      const f = fallbackById.get(fileId) || databaseFilesById.get(fileId);
      if (!f) continue;

      if (fallbackById.has(fileId)) {
        zip.file(f.file_name, await readFallbackPhoto(f));
        continue;
      }

      if (f.storage_provider === "supabase" && f.storage_bucket && f.storage_path) {
        const { data: blob, error: downloadError } = await admin.storage
          .from(f.storage_bucket)
          .download(f.storage_path);
        if (downloadError || !blob) {
          return NextResponse.json(
            { error: `Impossible de télécharger ${f.file_name}.` },
            { status: 502 }
          );
        }
        zip.file(f.file_name, await blob.arrayBuffer());
      } else if (f.public_url) {
        const res = await fetch(f.public_url);
        if (!res.ok) {
          return NextResponse.json(
            { error: `Impossible de télécharger ${f.file_name}.` },
            { status: 502 }
          );
        }
        zip.file(f.file_name, await res.arrayBuffer());
      } else {
        return NextResponse.json(
          { error: `URL indisponible pour ${f.file_name}.` },
          { status: 404 }
        );
      }
    }

    if (databaseFiles.length > 0) {
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        "0.0.0.0";
      await admin.from("media_downloads").insert({
        media_file_id: databaseFiles[0].id,
        album_id: databaseFiles[0].album_id,
        guest_id: guestId,
        download_type: "zip",
        ip_hash: hashIpAddress(ip),
      });
    }

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="souvenirs-mariage.zip"',
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de la création de l'archive ZIP." },
      { status: 500 }
    );
  }
}
