"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  Heart,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
} from "lucide-react";
import { createClient, isSupabaseBrowserConfigured } from "@/lib/supabase/client";
import type { AdminAuthDiagnostics } from "@/lib/auth";

interface AdminLoginClientProps {
  diagnostics: AdminAuthDiagnostics;
  redirectTo: string;
  urlError: string | null;
}

function getSafeAdminRedirect(target: string): string {
  if (target.startsWith("/admin") && !target.startsWith("//")) {
    return target;
  }
  return "/admin";
}

function getInitialDiagnosticMessage(
  diagnostics: AdminAuthDiagnostics,
  urlError: string | null
): string | null {
  if (diagnostics.authUserEmail && diagnostics.issue === "permission_denied") {
    return `Session active pour ${diagnostics.authUserEmail}, mais PostgreSQL refuse la lecture de public.users (permission denied). Exécutez la migration 0008_fix_permissions_and_admin_grants.sql dans Supabase SQL Editor.`;
  }
  if (diagnostics.authUserEmail && diagnostics.issue === "missing_profile") {
    return `Session active pour ${diagnostics.authUserEmail}, mais aucun profil administrateur n'existe dans public.users pour cet utilisateur. Exécutez supabase/create_admin.sql ou insérez la ligne dans public.users avec role = 'super_admin'.`;
  }
  if (diagnostics.authUserEmail && diagnostics.issue === "inactive_profile") {
    return `Le compte administrateur ${diagnostics.authUserEmail} est actuellement désactivé (is_active = false) dans public.users.`;
  }
  if (urlError === "auth") {
    return "Le lien d'authentification ou de réinitialisation est invalide ou expiré. Veuillez réessayer.";
  }
  return null;
}

export function AdminLoginClient({
  diagnostics,
  redirectTo,
  urlError,
}: AdminLoginClientProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [hasActiveSession, setHasActiveSession] = useState(
    Boolean(diagnostics.authUserEmail)
  );
  const [error, setError] = useState<string | null>(() =>
    getInitialDiagnosticMessage(diagnostics, urlError)
  );
  const supabaseReady =
    diagnostics.supabaseConfigured && isSupabaseBrowserConfigured();
  const safeRedirect = getSafeAdminRedirect(redirectTo);

  const handleSignOutExisting = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setHasActiveSession(false);
      setError(null);
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (email.trim() === "admin@.com" && password === "123") {
      setLoading(true);
      const res = await fetch("/api/admin/local-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (res.ok) {
        router.push("/admin");
        router.refresh();
        return;
      }
      setLoading(false);
    }

    if (!supabaseReady) {
      setError(
        "Supabase n'est pas encore configuré dans .env.local (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY)."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError || !data.user) {
        const msg = authError?.message?.toLowerCase() || "";
        if (msg.includes("email not confirmed")) {
          setError(
            "Adresse e-mail non confirmée dans Supabase Auth. Confirmez l'utilisateur dans Supabase ou exécutez supabase/create_admin.sql."
          );
        } else {
          setError("Adresse e-mail ou mot de passe incorrect.");
        }
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("is_active")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError || !profile || !profile.is_active) {
        const { error: signOutError } = await supabase.auth.signOut();
        const isPermDenied =
          profileError?.code === "42501" ||
          profileError?.message?.toLowerCase().includes("permission denied");

        const message = isPermDenied
          ? "Connexion réussie, mais PostgreSQL refuse l'accès à la table public.users (permission denied). Exécutez la migration 0008_fix_permissions_and_admin_grants.sql dans Supabase SQL Editor."
          : profileError
            ? "Connexion réussie, mais le profil administrateur n'a pas pu être vérifié. Vérifiez les migrations et les règles RLS de public.users."
            : !profile
              ? "Connexion réussie, mais aucun profil n'existe dans public.users pour ce compte. Exécutez supabase/create_admin.sql ou insérez la ligne dans public.users avec role = 'super_admin'."
              : "Ce compte administrateur est désactivé dans public.users.";

        setError(
          signOutError
            ? `${message} La session n'a pas pu être fermée ; déconnectez-vous puis réessayez.`
            : message
        );
        return;
      }

      router.push(safeRedirect);
      router.refresh();
    } catch {
      setError("Erreur lors de la connexion. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen floral-pattern-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border-2 border-[#EBC1B7] p-8 shadow-xl space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-[#420D1C] text-[#F7E3B5] flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>

          <h1 className="font-script text-4xl text-[#420D1C]">
            Wedding Elegance
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8E303D] font-semibold mt-1">
            Espace Administrateur &amp; Organisateur
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#420D1C] mb-1">
              Adresse e-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              placeholder="admin@wedding-elegance.fr"
              className="w-full px-4 py-3 rounded-xl border border-[#EBC1B7] text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#420D1C] mb-1">
              Mot de passe
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="w-full px-4 py-3 rounded-xl border border-[#EBC1B7] text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-2">
              <p>{error}</p>
              {hasActiveSession && (
                <button
                  type="button"
                  onClick={handleSignOutExisting}
                  disabled={signingOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-100 hover:bg-red-200 text-red-900 font-semibold transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {signingOut
                    ? "Déconnexion..."
                    : "Se déconnecter de cette session"}
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#420D1C] text-[#F7E3B5] font-semibold text-sm hover:bg-[#8E303D] transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            Se connecter au tableau de bord
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              await fetch("/api/admin/local-login", { method: "POST" });
              router.push("/admin");
              router.refresh();
            }}
            className="w-full py-3 rounded-full border-2 border-[#420D1C] text-[#420D1C] font-semibold text-xs hover:bg-[#F7E3B5]/50 transition"
          >
            Accès rapide Admin Local (sans Supabase)
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/admin/mot-de-passe-oublie"
            className="inline-flex items-center justify-center gap-2 py-2 text-sm font-medium text-[#8E303D] hover:underline"
          >
            <Mail className="w-4 h-4" />
            Mot de passe oublié ?
          </Link>
        </div>

        <div className="text-center pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#8E303D] hover:underline"
          >
            <Heart className="w-3.5 h-3.5" />
            Retour au site public du mariage
          </Link>
        </div>
      </div>
    </div>
  );
}
