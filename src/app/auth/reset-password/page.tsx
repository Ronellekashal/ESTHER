"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2 } from "lucide-react";
import { createClient, isSupabaseBrowserConfigured } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Choisis un mot de passe d’au moins 8 caractères.");
      return;
    }
    if (password !== confirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    if (!isSupabaseBrowserConfigured()) {
      setError("Supabase n'est pas configuré dans .env.local.");
      return;
    }

    setSaving(true);
    try {
      const { error: updateError } = await createClient().auth.updateUser({
        password,
      });
      if (updateError) {
        setError("Le lien est invalide ou expiré. Demande-en un nouveau.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Impossible de mettre à jour le mot de passe. Demande un nouveau lien.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen floral-pattern-bg flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-3xl border-2 border-[#EBC1B7] bg-white p-8 shadow-xl"
      >
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#420D1C] text-[#F7E3B5]">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="font-script text-4xl text-[#420D1C]">
            Nouveau mot de passe
          </h1>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#420D1C]">
            Nouveau mot de passe
          </label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-xl border border-[#EBC1B7] px-4 py-3 text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#420D1C]">
            Confirmer le mot de passe
          </label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            className="w-full rounded-xl border border-[#EBC1B7] px-4 py-3 text-sm text-[#420D1C] focus:outline-none focus:ring-2 focus:ring-[#8E303D]"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#420D1C] py-3.5 text-sm font-semibold text-[#F7E3B5] transition hover:bg-[#8E303D] disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Enregistrer mon mot de passe
        </button>
      </form>
    </main>
  );
}