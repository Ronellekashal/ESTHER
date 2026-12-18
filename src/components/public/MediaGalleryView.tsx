"use client";

import React, { useMemo, useState } from "react";
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  Share2,
  X,
  FolderArchive,
  Loader2,
} from "lucide-react";
import type { MediaFile } from "@/types/database";
import { MEDIA_CATEGORY_LABELS, formatFileSize } from "@/lib/utils";
import { isSoloPhotoUrl } from "@/lib/couple-photos";

interface MediaGalleryViewProps {
  mediaFiles: MediaFile[];
  coupleName: string;
  guestToken?: string | null;
}

const CATEGORIES = [
  { key: "all", label: "Toutes les catégories" },
  { key: "notre-histoire", label: "Notre histoire" },
  { key: "fiancailles", label: "Fiançailles" },
  { key: "preparatifs", label: "Préparatifs" },
  { key: "mariage-civil", label: "Mariage civil" },
  { key: "mariage-religieux", label: "Mariage religieux" },
  { key: "soiree", label: "Soirée" },
  { key: "meilleurs-souvenirs", label: "Meilleurs souvenirs" },
];

export function MediaGalleryView({
  mediaFiles,
  coupleName,
  guestToken,
}: MediaGalleryViewProps) {
  const [activeTab, setActiveTab] = useState<"photo" | "video">("photo");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return mediaFiles.filter((m) => {
      if (m.media_type !== activeTab) return false;
      if (selectedCategory !== "all" && m.category !== selectedCategory)
        return false;
      if (
        m.media_type === "photo" &&
        [m.public_url, m.thumbnail_url, m.storage_path].some(isSoloPhotoUrl)
      )
        return false;
      return true;
    });
  }, [mediaFiles, activeTab, selectedCategory]);

  const zipDownloadableCount = filtered.filter(
    (file) => file.allow_download && !file.id.startsWith("archive:")
  ).length;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const buildDownloadUrl = (file: MediaFile) => {
    if (file.id.startsWith("archive:")) {
      return `/api/couple-photos?file=${encodeURIComponent(file.storage_path)}&download=1`;
    }
    const q = guestToken ? `?token=${encodeURIComponent(guestToken)}` : "";
    return `/api/media/download/${file.id}${q}`;
  };

  const handleDownloadZip = async () => {
    const downloadable = filtered.filter(
      (f) =>
        f.allow_download &&
        !f.id.startsWith("archive:") &&
        (selectedIds.length === 0 || selectedIds.includes(f.id))
    );
    if (downloadable.length === 0) return;

    setDownloadingZip(true);
    setDownloadError(null);
    try {
      const res = await fetch("/api/media/zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file_ids: downloadable.map((d) => d.id),
          token: guestToken || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setDownloadError(
          data.error || "Le téléchargement de l'album a échoué."
        );
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `souvenirs-${coupleName.toLowerCase().replace(/\s+/g, "-")}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setDownloadError(
        "Le téléchargement a échoué. Vérifiez votre connexion puis réessayez."
      );
    } finally {
      setDownloadingZip(false);
    }
  };

  const shareOnWhatsApp = (file: MediaFile) => {
    const pageUrl = typeof window !== "undefined" ? window.location.href : "";
    const text = `Découvrez ce souvenir du mariage de ${coupleName} : ${file.title || file.file_name} — ${pageUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const lightboxFile =
    lightboxIndex !== null && filtered[lightboxIndex]
      ? filtered[lightboxIndex]
      : null;

  return (
    <div className="floral-pattern-bg py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-[0.25em] text-[#8E303D] font-semibold">
            Galerie Multimédia • {coupleName}
          </span>
          <h1 className="mt-2 font-serif-title text-3xl sm:text-5xl font-bold text-[#420D1C]">
            📸🎥 NOS PLUS BEAUX SOUVENIRS
          </h1>
          <p className="mt-3 text-sm text-[#420D1C]/80">
            Revivez chaque émotion de notre mariage, visionnez nos vidéos et
            téléchargez vos souvenirs en haute qualité.
          </p>
        </div>

        {/* Onglets PHOTOS / VIDÉOS */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="inline-flex p-1.5 rounded-full bg-white border border-[#EBC1B7] shadow-sm">
            <button
              type="button"
              onClick={() => {
                setActiveTab("photo");
                setSelectedIds([]);
                setLightboxIndex(null);
              }}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition ${
                activeTab === "photo"
                  ? "bg-[#420D1C] text-[#F7E3B5]"
                  : "text-[#420D1C] hover:bg-[#F7E3B5]/40"
              }`}
            >
              <Camera className="w-4 h-4" />
              PHOTOS
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("video");
                setSelectedIds([]);
                setLightboxIndex(null);
              }}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold transition ${
                activeTab === "video"
                  ? "bg-[#420D1C] text-[#F7E3B5]"
                  : "text-[#420D1C] hover:bg-[#F7E3B5]/40"
              }`}
            >
              <Film className="w-4 h-4" />
              VIDÉOS
            </button>
          </div>

          {activeTab === "photo" && zipDownloadableCount > 0 && (
            <button
              type="button"
              disabled={downloadingZip}
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#626B35] text-white text-xs sm:text-sm font-semibold hover:bg-[#4c5428] transition shadow-sm disabled:opacity-60"
            >
              {downloadingZip ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FolderArchive className="w-4 h-4" />
              )}
              {selectedIds.length > 0
                ? `Télécharger la sélection (${selectedIds.length}) en ZIP`
                : `Télécharger les photos publiées (${zipDownloadableCount}) en ZIP`}
            </button>
          )}
        </div>

        {downloadError && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {downloadError}
          </p>
        )}

        {/* Filtres par catégorie */}
        {activeTab === "photo" && (
          <p className="text-sm text-[#420D1C]/75">
            Les photos sont disponibles individuellement; les photos publiées
            peuvent aussi être réunies dans une archive ZIP.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.key);
                setLightboxIndex(null);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${
                selectedCategory === cat.key
                  ? "bg-[#8E303D] text-white border-[#8E303D]"
                  : "bg-white text-[#420D1C] border-[#EBC1B7] hover:bg-[#F7E3B5]/40"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Grille Photos ou Vidéos */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EBC1B7] p-12 text-center text-[#420D1C]/75">
            {activeTab === "photo"
              ? "Aucune photo n'a encore été publiée dans cette catégorie."
              : "Aucune vidéo n'a encore été publiée dans cette catégorie."}
          </div>
        ) : activeTab === "photo" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((photo, idx) => {
              const isSelected = selectedIds.includes(photo.id);
              const imgSrc = photo.thumbnail_url || photo.public_url || "";
              return (
                <div
                  key={photo.id}
                  className={`bg-white rounded-3xl overflow-hidden border transition-all shadow-sm flex flex-col ${
                    isSelected
                      ? "border-[#626B35] ring-2 ring-[#626B35]"
                      : "border-[#EBC1B7]"
                  }`}
                >
                  <div className="relative aspect-[4/5] bg-zinc-100 group">
                    {imgSrc && (
                      <img
                        src={imgSrc}
                        alt={photo.title || photo.file_name}
                        loading="lazy"
                        decoding="async"
                        onClick={() => setLightboxIndex(idx)}
                        className="w-full h-full object-contain object-top cursor-zoom-in"
                      />
                    )}
                    {photo.allow_download && !photo.id.startsWith("archive:") && (
                      <button
                        type="button"
                        onClick={() => toggleSelect(photo.id)}
                        aria-label="Sélectionner pour ZIP"
                        className={`absolute top-3 left-3 w-7 h-7 rounded-full border flex items-center justify-center transition ${
                          isSelected
                            ? "bg-[#626B35] border-[#626B35] text-white"
                            : "bg-white/90 border-[#420D1C]/30 text-transparent hover:border-[#420D1C]"
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <span className="absolute top-3 right-3 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/65 text-white">
                      {MEDIA_CATEGORY_LABELS[photo.category] || photo.category}
                    </span>
                  </div>

                  <div className="p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-[#420D1C] truncate">
                        {photo.title || photo.file_name}
                      </p>
                      <p className="text-xs text-[#420D1C]/60">
                        {formatFileSize(photo.file_size_bytes)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => shareOnWhatsApp(photo)}
                        title="Partager sur WhatsApp"
                        className="p-2 rounded-full border border-[#EBC1B7] text-[#420D1C] hover:bg-[#F7E3B5]/50 transition"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      {photo.allow_download && (
                        <a
                          href={buildDownloadUrl(photo)}
                          download={photo.file_name}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#420D1C] text-[#F7E3B5] text-xs font-semibold hover:bg-[#8E303D] transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          ⬇️ TÉLÉCHARGER
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((video) => (
              <div
                key={video.id}
                className="bg-[#09090B] text-white rounded-3xl overflow-hidden border border-zinc-800 shadow-xl flex flex-col"
              >
                <div className="aspect-video bg-black">
                  <video
                    src={video.public_url || undefined}
                    poster={video.thumbnail_url || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="p-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-zinc-400">
                      {MEDIA_CATEGORY_LABELS[video.category] || video.category}
                    </span>
                    <h3 className="font-serif-title text-lg font-semibold text-white">
                      {video.title || video.file_name}
                    </h3>
                    {video.file_size_bytes > 0 && (
                      <p className="text-xs text-zinc-400">
                        {formatFileSize(video.file_size_bytes)}
                      </p>
                    )}
                  </div>
                  {video.allow_download && (
                    <a
                      href={buildDownloadUrl(video)}
                      download={video.file_name}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F7E3B5] text-[#420D1C] text-xs font-bold hover:bg-white transition"
                    >
                      <Download className="w-4 h-4" />
                      ⬇️ TÉLÉCHARGER
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox photo */}
      {lightboxFile && lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Fermer"
          >
            <X className="w-6 h-6" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + filtered.length) % filtered.length
                  )
                }
                className="absolute left-4 p-3 rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Photo précédente"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % filtered.length)
                }
                className="absolute right-4 p-3 rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Photo suivante"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="max-w-5xl max-h-[88vh] flex flex-col items-center gap-4">
            <img
              src={lightboxFile.public_url || lightboxFile.thumbnail_url || ""}
              alt={lightboxFile.title || lightboxFile.file_name}
              className="max-h-[75vh] w-auto object-contain rounded-xl"
            />
            <div className="flex flex-wrap items-center justify-center gap-4 text-white">
              <span className="text-sm font-medium">
                {lightboxFile.title || lightboxFile.file_name}
              </span>
              {lightboxFile.allow_download && (
                <a
                  href={buildDownloadUrl(lightboxFile)}
                  download={lightboxFile.file_name}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F7E3B5] text-[#420D1C] text-xs font-bold"
                >
                  <Download className="w-4 h-4" />
                  ⬇️ TÉLÉCHARGER
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
