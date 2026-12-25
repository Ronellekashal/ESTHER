"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Music, Pause, Play, ExternalLink } from "lucide-react";

type TrackKey = "dans_ma_tete" | "lelo_mokolo";

const TRACKS: Record<
  TrackKey,
  { label: string; shortLabel: string; youtubeId: string }
> = {
  dans_ma_tete: {
    label: "Dans ma tête — Moïse Mbiye",
    shortLabel: "Dans ma tête",
    youtubeId: "GN0xNqs3E3I",
  },
  lelo_mokolo: {
    label: "Lelo Mokolo (Ba Sango Malamu) — Moïse Mbiye",
    shortLabel: "Lelo Mokolo",
    youtubeId: "Rv-Q1ySD5Xg",
  },
};

export function RomanticAudioPlayer() {
  const pathname = usePathname();
  const [activeTrack, setActiveTrack] = useState<TrackKey>("dans_ma_tete");
  const [isPlaying, setIsPlaying] = useState(false);

  if (pathname.startsWith("/admin")) return null;

  const track = TRACKS[activeTrack];
  const embedSrc = `https://www.youtube.com/embed/${track.youtubeId}?autoplay=1&loop=1&playlist=${track.youtubeId}&enablejsapi=1`;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {/* Lecteur audio YouTube discret lorsqu'il est activé */}
      {isPlaying && (
        <div className="w-64 h-16 rounded-2xl overflow-hidden border-2 border-[#C59B43] shadow-2xl bg-black">
          <iframe
            key={activeTrack}
            title={track.label}
            src={embedSrc}
            allow="autoplay; encrypted-media"
            className="w-full h-full border-0"
          />
        </div>
      )}

      <div className="flex items-center gap-1.5 rounded-full bg-[#420D1C]/95 text-[#F7E3B5] border border-[#C59B43]/75 px-3 py-2 shadow-2xl backdrop-blur-md">
        <button
          type="button"
          onClick={() => setIsPlaying((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7E3B5] text-[#420D1C] text-xs font-bold hover:bg-white transition cursor-pointer"
          aria-label={isPlaying ? "Arrêter la chanson" : "Écouter Moïse Mbiye"}
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
          <span>{isPlaying ? "Stop" : "Moïse Mbiye"}</span>
        </button>

        <div className="flex items-center rounded-full bg-white/10 p-0.5 text-[10px] font-bold">
          <button
            type="button"
            onClick={() => {
              setActiveTrack("dans_ma_tete");
              setIsPlaying(true);
            }}
            className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
              activeTrack === "dans_ma_tete"
                ? "bg-[#EBC1B7] text-[#420D1C]"
                : "text-[#F7E3B5]/85 hover:text-white"
            }`}
            title="Dans ma tête — Moïse Mbiye"
          >
            Dans ma tête
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTrack("lelo_mokolo");
              setIsPlaying(true);
            }}
            className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
              activeTrack === "lelo_mokolo"
                ? "bg-[#EBC1B7] text-[#420D1C]"
                : "text-[#F7E3B5]/85 hover:text-white"
            }`}
            title="Lelo Mokolo (Ba Sango Malamu) — Moïse Mbiye"
          >
            Lelo Mokolo
          </button>
        </div>

        <a
          href={`https://www.youtube.com/watch?v=${track.youtubeId}`}
          target="_blank"
          rel="noopener noreferrer"
          title={`Ouvrir ${track.label} sur YouTube`}
          className="p-1.5 rounded-full hover:bg-white/10 transition text-[#F7E3B5]"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>

        <Music
          className={`w-3.5 h-3.5 text-[#C59B43] ${
            isPlaying ? "animate-pulse" : "opacity-60"
          }`}
        />
      </div>
    </div>
  );
}
