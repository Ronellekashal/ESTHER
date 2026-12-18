import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { relative, resolve, sep } from "node:path";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";
import { FALLBACK_MEDIA_FILES } from "@/lib/data/wedding";
import { hashIpAddress } from "@/lib/tokens";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const fallbackFile = FALLBACK_MEDIA_FILES.find(
    (item) => item.id === id && item.is_visible && item.allow_download
  );
  if (fallbackFile) {
    if (
      !fallbackFile.public_url?.startsWith("/") ||
      fallbackFile.public_url.startsWith("//")
    ) {
      return NextResponse.json(
        { error: "Chemin de fichier invalide." },
        { status: 400 }
      );
    }

    const publicDirectory = resolve(process.cwd(), "public");
    const filePath = resolve(
      publicDirectory,
      ...fallbackFile.public_url.slice(1).split("/")
    );
    const pathFromPublic = relative(publicDirectory, filePath);
    if (pathFromPublic === ".." || pathFromPublic.startsWith(`..${sep}`)) {
      return NextResponse.json(
        { error: "Chemin de fichier invalide." },
        { status: 400 }
      );
    }

    return new NextResponse(await readFile(filePath), {
      status: 200,
      headers: {
        "Content-Type": fallbackFile.mime_type || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(fallbackFile.file_name)}"`,
      },
    });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Fichier introuvable ou téléchargement non autorisé." },
      { status: 404 }
    );
  }

  const token = request.nextUrl.searchParams.get("token");
  const admin = createAdminClient();

  const { data: file, error } = await admin
    .from("media_files")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !file || !file.is_visible || !file.allow_download) {
    return NextResponse.json(
      { error: "Fichier introuvable ou téléchargement non autorisé." },
      { status: 403 }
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

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "0.0.0.0";

  await admin.from("media_downloads").insert({
    media_file_id: file.id,
    album_id: file.album_id,
    guest_id: guestId,
    download_type: "single",
    ip_hash: hashIpAddress(ip),
    user_agent: request.headers.get("user-agent")?.slice(0, 200) || null,
  });

  if (file.storage_provider === "supabase" && file.storage_bucket && file.storage_path) {
    const { data: signed, error: signErr } = await admin.storage
      .from(file.storage_bucket)
      .createSignedUrl(file.storage_path, 120, {
        download: file.file_name,
      });

    if (!signErr && signed?.signedUrl) {
      return NextResponse.redirect(signed.signedUrl);
    }
  }

  if (file.public_url) {
    return NextResponse.redirect(file.public_url);
  }

  return NextResponse.json(
    { error: "URL de téléchargement indisponible." },
    { status: 404 }
  );
}
