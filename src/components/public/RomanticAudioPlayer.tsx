"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Music, Pause, Play, Volume2, VolumeX } from "lucide-react";

type MelodyLang = "fr" | "en";

// Fréquences douces (Hz) pour deux mélodies romantiques jouées en arpèges feutrés
const FR_ROMANTIC_NOTES = [
  // Valse romantique en Fa majeur (douce, chaleureuse)
  349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
  293.66, 349.23, 440.0, 587.33, 440.0, 349.23,
  349.23, 440.0, 523.25, 698.46, 659.25, 587.33,
  261.63, 329.63, 392.0, 523.25, 392.0, 329.63,
];

const EN_BALLAD_NOTES = [
  // Ballade nuptiale en Do majeur / Sol (style Canon doux)
  261.63, 329.63, 392.0, 523.25, 392.0, 329.63,
  196.0, 293.66, 392.0, 493.88, 392.0, 293.66,
  220.0, 261.63, 329.63, 440.0, 329.63, 261.63,
  174.61, 220.0, 261.63, 349.23, 261.63, 220.0,
];

export function RomanticAudioPlayer() {
  const pathname = usePathname();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [lang, setLang] = useState<MelodyLang>("fr");
  const [userDisabled, setUserDisabled] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepRef = useRef(0);
  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);
  const langRef = useRef<MelodyLang>("fr");

  isMutedRef.current = isMuted;
  langRef.current = lang;

  const isTargetPage =
    pathname === "/" ||
    pathname.startsWith("/livre-dor") ||
    pathname.startsWith("/invitation") ||
    pathname.startsWith("/notre-histoire") ||
    pathname.startsWith("/invite");

  const isAdminRoute = pathname.startsWith("/admin");

  const playSoftNote = (freq: number) => {
    const ctx = audioCtxRef.current;
    if (!ctx || isMutedRef.current) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(freq * 0.5, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1100, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + 1.55);
    subOsc.stop(now + 1.55);
  };

  const startMelody = async () => {
    if (typeof window === "undefined") return;
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      audioCtxRef.current = new AudioCtx();
    }

    if (audioCtxRef.current.state === "suspended") {
      await audioCtxRef.current.resume().catch(() => {});
    }

    if (timerRef.current) clearInterval(timerRef.current);

    isPlayingRef.current = true;
    setIsPlaying(true);

    const tick = () => {
      if (!isPlayingRef.current) return;
      const notes =
        langRef.current === "fr" ? FR_ROMANTIC_NOTES : EN_BALLAD_NOTES;
      const freq = notes[stepRef.current % notes.length];
      playSoftNote(freq);
      stepRef.current += 1;
    };

    tick();
    timerRef.current = setInterval(tick, 680);
  };

  const stopMelody = () => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // Démarrage automatique au premier geste utilisateur sur l'accueil / livre d'or
  useEffect(() => {
    if (isAdminRoute || !isTargetPage || userDisabled) return;

    const handleFirstInteraction = () => {
      if (!isPlayingRef.current && !userDisabled) {
        startMelody();
      }
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { once: true });
    window.addEventListener("keydown", handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, [isAdminRoute, isTargetPage, userDisabled]);

  useEffect(() => {
    if (isAdminRoute && isPlayingRef.current) {
      stopMelody();
    }
  }, [isAdminRoute]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  if (isAdminRoute) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-1.5 rounded-full bg-[#420D1C]/95 text-[#F7E3B5] border border-[#C59B43]/70 px-3 py-2 shadow-2xl backdrop-blur-md">
      <button
        type="button"
        onClick={() => {
          if (isPlaying) {
            setUserDisabled(true);
            stopMelody();
          } else {
            setUserDisabled(false);
            startMelody();
          }
        }}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7E3B5] text-[#420D1C] text-xs font-bold hover:bg-white transition cursor-pointer"
        aria-label={isPlaying ? "Mettre en pause la mélodie" : "Jouer la mélodie d'amour"}
      >
        {isPlaying ? (
          <Pause className="w-3.5 h-3.5" />
        ) : (
          <Play className="w-3.5 h-3.5" />
        )}
        <span className="hidden sm:inline">
          {isPlaying ? "Pause" : "Mélodie d'amour"}
        </span>
      </button>

      <div className="flex items-center rounded-full bg-white/10 p-0.5 text-[10px] font-bold">
        <button
          type="button"
          onClick={() => {
            setLang("fr");
            stepRef.current = 0;
            if (!isPlaying) startMelody();
          }}
          className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
            lang === "fr"
              ? "bg-[#EBC1B7] text-[#420D1C]"
              : "text-[#F7E3B5]/80 hover:text-white"
          }`}
          title="Mélodie romantique française"
        >
          FR
        </button>
        <button
          type="button"
          onClick={() => {
            setLang("en");
            stepRef.current = 0;
            if (!isPlaying) startMelody();
          }}
          className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
            lang === "en"
              ? "bg-[#EBC1B7] text-[#420D1C]"
              : "text-[#F7E3B5]/80 hover:text-white"
          }`}
          title="English love ballad melody"
        >
          EN
        </button>
      </div>

      <button
        type="button"
        onClick={() => setIsMuted((m) => !m)}
        className="p-1.5 rounded-full hover:bg-white/10 transition cursor-pointer"
        aria-label={isMuted ? "Activer le son" : "Couper le son"}
        title={isMuted ? "Activer le son" : "Couper le son"}
      >
        {isMuted ? (
          <VolumeX className="w-3.5 h-3.5 text-[#EBC1B7]" />
        ) : (
          <Volume2 className="w-3.5 h-3.5 text-[#F7E3B5]" />
        )}
      </button>

      <Music
        className={`w-3.5 h-3.5 text-[#C59B43] ${
          isPlaying && !isMuted ? "animate-pulse" : "opacity-60"
        }`}
      />
    </div>
  );
}
