import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  let body: { email?: string; password?: string } = {};
  try {
    body = await request.json();
  } catch {
    // Permet aussi l'appel sans corps (bouton accès rapide)
  }

  if (body.email !== undefined || body.password !== undefined) {
    if (body.email?.trim() !== "admin@.com" || body.password !== "123") {
      return NextResponse.json(
        { error: "Identifiants locaux incorrects." },
        { status: 401 }
      );
    }
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("we_local_admin", "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 jours
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("we_local_admin");
  return response;
}
