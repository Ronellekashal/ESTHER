import { NextResponse } from "next/server";
import { getPublicWeddingBundle } from "@/lib/data/wedding";
import { generateWeddingIcsContent } from "@/lib/ics";

export async function GET() {
  const bundle = await getPublicWeddingBundle();
  const icsContent = generateWeddingIcsContent(bundle.settings, bundle.events);

  return new NextResponse(icsContent, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mariage-wedding-elegance.ics"',
      "Cache-Control": "no-store",
    },
  });
}
