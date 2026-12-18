"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { createClient, isSupabaseBrowserConfigured } from "@/lib/supabase/client";

export default function ForgotAdminPasswordPage() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!isSupabaseBrowserConfigured()) {
      setError("Supabase n'est pas configuré dans .env.local.");
      return;
    }

    setSending(true);
    try {
      const { error: resetError } = await createClient().auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: `${window.location.origin}/auth/callback?type=recovery` }
      );
      if (resetError) {
        setError("Impossible d’envoyer le lien. Réessaie dans quelques minutes.");
        return;
      }
      setNotice("Si un compte existe pour cette adresse, un lien de réinitialisation a été envoyé.");
    } catch {
      setError("Erreur lors de l’envoi du lien. Réessaie dans quelques minutes.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="min-h-screen floral-pattern-bg flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-6 rounded-3xl border-2 border-[#EBC1B7] bg-white p-8 shadow-xl"
      >
        <div className="text-center">
          <h1 className="font-script text-4xl text-[#420D1C]">
            Réinitialiser le mot de passe
          </h1>
          <p className="mt-2 text-sm text-[#420D1C]/75">
            Nous enverrons un lien à l’adresse de ton compte administrateur.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#420D1C]">
            Adresse e-mail
          </label>
          <input
            type="email"
            required
            autoComplete="off"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-xl border border-[#EBC1B7] px-4 py-3 text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {notice && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={sending}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#420D1C] py-3.5 text-sm font-semibold text-[#F7E3B5] transition hover:bg-[#8E303D] disabled:opacity-60"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
          Envoyer le lien
        </button>

        <div className="text-center">
          <Link
            href="/admin/connexion"
            className="inline-flex items-center gap-2 text-sm text-[#8E303D] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour à la connexion
          </Link>
        </div>
      </form>
    </main>
  );
}