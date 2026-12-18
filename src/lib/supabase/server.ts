import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

function getJwtRole(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8")
    ) as { role?: unknown };
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}

export function isValidServiceRoleKey(key: string | undefined): boolean {
  const trimmed = key?.trim();
  if (!trimmed) return false;
  if (trimmed === process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()) {
    return false;
  }
  if (trimmed.startsWith("sb_secret_")) {
    return true;
  }
  return getJwtRole(trimmed) === "service_role";
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      isValidServiceRoleKey(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function isServiceRoleKeyMisconfigured(): boolean {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(key && !isValidServiceRoleKey(key));
}

export async function createServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Variables Supabase manquantes (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY)."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: Array<{
          name: string;
          value: string;
          options?: Record<string, unknown>;
        }>
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Appelé depuis un Server Component en lecture seule
        }
      },
    },
  });
}

/**
 * Client serveur privilégié (service_role) — à utiliser UNIQUEMENT côté serveur
 * après vérification stricte des autorisations ou des jetons d'invité.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !isValidServiceRoleKey(serviceKey)) {
    throw new Error(
      "Configuration SUPABASE_SERVICE_ROLE_KEY valide requise côté serveur."
    );
  }

  return createSupabaseJsClient(url, serviceKey!, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Retourne le client service_role s'il est valide, sinon le client de session
 * authentifié de l'administrateur (soumis aux politiques RLS PostgreSQL).
 */
export async function createAdminOrSessionClient() {
  if (isSupabaseAdminConfigured()) {
    return createAdminClient();
  }
  return await createServerSupabaseClient();
}
