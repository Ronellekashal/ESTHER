import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin, logAudit } from "@/lib/auth";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const contentType = request.headers.get("content-type") || "";
  const admin = createAdminClient();

  // Cas 1 : Vidéo volumineuse hébergée sur un service externe compatible (Cloudflare Stream, Mux, CDN)
  if (contentType.includes("application/json")) {
    const body = await request.json();
    const { data, error } = await admin
      .from("media_files")
      .insert({
        file_name: body.file_name || "video-mariage.mp4",
        title: body.title || "Vidéo du mariage",
        media_type: body.media_type || "video",
        category: body.category || "meilleurs-souvenirs",
        storage_provider: body.storage_provider || "external_stream",
        storage_bucket: null,
        storage_path: body.public_url,
        public_url: body.public_url,
        thumbnail_url: body.thumbnail_url || null,
        mime_type: body.mime_type || "video/mp4",
        file_size_bytes: Number(body.file_size_bytes) || 0,
        allow_download: body.allow_download !== false,
        is_visible: body.is_visible !== false,
        uploaded_by: auth.admin.id,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, file: data }, { status: 201 });
  }

  // Cas 2 : Upload direct vers Supabase Storage (photos ou vidéos compatibles)
  const formData = await request.formData();
  const files = formData.getAll("files").filter((f): f is File => f instanceof File);
  const category = String(formData.get("category") || "meilleurs-souvenirs");
  const allowDownload = formData.get("allow_download") !== "false";

  if (files.length === 0) {
    return NextResponse.json({ error: "Aucun fichier fourni." }, { status: 400 });
  }

  const uploaded = [];
  for (const file of files) {
    const isVideo = file.type.startsWith("video/");
    const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
    const storagePath = `${category}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: upErr } = await admin.storage
      .from("wedding-media")
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (upErr) continue;

    const { data: pub } = admin.storage
      .from("wedding-media")
      .getPublicUrl(storagePath);

    const { data: row } = await admin
      .from("media_files")
      .insert({
        file_name: file.name,
        title: file.name.replace(/\.[^.]+$/, ""),
        media_type: isVideo ? "video" : "photo",
        category,
        storage_provider: "supabase",
        storage_bucket: "wedding-media",
        storage_path: storagePath,
        public_url: pub.publicUrl,
        thumbnail_url: isVideo ? null : pub.publicUrl,
        mime_type: file.type,
        file_size_bytes: file.size,
        allow_download: allowDownload,
        is_visible: true,
        uploaded_by: auth.admin.id,
      })
      .select("*")
      .single();

    if (row) uploaded.push(row);
  }

  await logAudit({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "UPLOAD_MEDIA",
    entityType: "media_files",
    details: { count: uploaded.length, category },
  });

  return NextResponse.json({ ok: true, uploaded }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const body = await request.json();
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if (typeof body.is_visible === "boolean") updates.is_visible = body.is_visible;
  if (typeof body.allow_download === "boolean")
    updates.allow_download = body.allow_download;
  if (typeof body.category === "string") updates.category = body.category;

  const admin = createAdminClient();
  const { error } = await admin.from("media_files").update(updates).eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiAdmin(["super_admin"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase non configuré." }, { status: 503 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requis." }, { status: 400 });

  const admin = createAdminClient();
  const { data: file } = await admin
    .from("media_files")
    .select("*")
    .eq("id", id)
    .single();

  if (file?.storage_provider === "supabase" && file.storage_bucket && file.storage_path) {
    await admin.storage.from(file.storage_bucket).remove([file.storage_path]);
  }

  await admin.from("media_files").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
