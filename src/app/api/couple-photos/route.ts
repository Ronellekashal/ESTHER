import { readFile } from "node:fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { getCoupleArchivePhotoPath } from "@/lib/couple-archive";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const fileKey =
    request.nextUrl.searchParams.get("file") ||
    request.nextUrl.searchParams.get("name");
  const filePath = fileKey ? getCoupleArchivePhotoPath(fileKey) : null;
  if (!fileKey || !filePath) {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  }

  try {
    const image = await readFile(filePath);
    const download = request.nextUrl.searchParams.get("download") === "1";
    const fileName = fileKey.split(/[\\/]/).pop() || "photo.jpg";
    return new NextResponse(new Uint8Array(image), {
      headers: {
        "Cache-Control": "public, max-age=3600",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${fileName}"`,
        "Content-Type": "image/jpeg",
      },
    });
  } catch {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  }
}