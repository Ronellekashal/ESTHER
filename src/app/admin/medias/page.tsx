"use client";

import React, { useState } from "react";
import { Film, Loader2, Upload } from "lucide-react";
import { MEDIA_CATEGORY_LABELS } from "@/lib/utils";

export default function AdminMediaPage() {
  const [category, setCategory] = useState("meilleurs-souvenirs");
  const [allowDownload, setAllowDownload] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setFeedback(null);

    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      fd.append("category", category);
      fd.append("allow_download", String(allowDownload));

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      setFeedback(
        res.ok
          ? `${data.uploaded?.length || 0} fichier(s) publié(s) dans la galerie.`
          : `Erreur : ${data.error}`
      );
    } finally {
      setUploading(false);
    }
  };

  const handleExternalVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: videoTitle || "Vidéo du mariage",
          file_name: `${(videoTitle || "video").toLowerCase().replace(/\s+/g, "-")}.mp4`,
          media_type: "video",
          category,
          storage_provider: "external_stream",
          public_url: videoUrl,
          allow_download: allowDownload,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setVideoUrl("");
        setVideoTitle("");
        setFeedback("Vidéo volumineuse ajoutée à la galerie.");
      } else {
        setFeedback(`Erreur : ${data.error}`);
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
          GESTION DES PHOTOS ET VIDÉOS
        </h1>
        <p className="text-sm text-[#420D1C]/75">
          Publiez vos photos et vidéos dans Supabase Storage ou liez des vidéos
          volumineuses hébergées sur un service de streaming compatible.
        </p>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-[#F7E3B5]/60 border border-[#EBC1B7] text-sm text-[#420D1C]">
          {feedback}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-[#EBC1B7] p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#420D1C] mb-1.5">
              Catégorie cible
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm bg-white"
            >
              {Object.entries(MEDIA_CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm text-[#420D1C]">
              <input
                type="checkbox"
                checked={allowDownload}
                onChange={(e) => setAllowDownload(e.target.checked)}
              />
              Autoriser le téléchargement par les invités
            </label>
          </div>
        </div>

        <label className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed border-[#8E303D]/50 bg-[#FFFBF7] cursor-pointer hover:bg-[#F7E3B5]/30 transition">
          {uploading ? (
            <Loader2 className="w-8 h-8 text-[#420D1C] animate-spin" />
          ) : (
            <Upload className="w-8 h-8 text-[#8E303D]" />
          )}
          <span className="text-sm font-semibold text-[#420D1C]">
            Importer plusieurs photos ou vidéos (Supabase Storage)
          </span>
          <span className="text-xs text-[#420D1C]/70 text-center">
            Pour les photos, publiez uniquement des images où les deux mariés
            apparaissent ensemble.
          </span>
          <input
            type="file"
            multiple
            accept="image/*,video/mp4,video/quicktime,video/webm"
            className="hidden"
            onChange={handleMultiUpload}
          />
        </label>
      </div>

      <form
        onSubmit={handleExternalVideo}
        className="bg-white rounded-3xl border border-[#EBC1B7] p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2 text-[#420D1C]">
          <Film className="w-5 h-5 text-[#8E303D]" />
          <h2 className="font-serif-title text-xl font-bold">
            Ajouter une vidéo volumineuse (Cloudflare Stream / Mux / CDN)
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            value={videoTitle}
            onChange={(e) => setVideoTitle(e.target.value)}
            placeholder="Titre de la vidéo *"
            className="px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
          />
          <input
            type="url"
            required
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="URL directe MP4 / HLS *"
            className="px-4 py-2.5 rounded-xl border border-[#EBC1B7] text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="px-6 py-2.5 rounded-full bg-[#420D1C] text-[#F7E3B5] text-sm font-semibold hover:bg-[#8E303D]"
        >
          Publier la vidéo
        </button>
      </form>
    </div>
  );
}
