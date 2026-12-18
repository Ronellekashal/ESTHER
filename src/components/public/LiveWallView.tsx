"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Maximize2, Minimize2, Sparkles, RefreshCw, Heart } from "lucide-react";
import type { GuestMessage } from "@/types/database";

interface LiveWallViewProps {
  initialMessages: GuestMessage[];
  coupleName: string;
}

export function LiveWallView({
  initialMessages,
  coupleName,
}: LiveWallViewProps) {
  const [messages, setMessages] = useState<GuestMessage[]>(initialMessages);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Actualisation en temps réel par polling sécurisé toutes les 8 secondes
  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const res = await fetch("/api/guestbook?approved=true", {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.messages)) {
            setMessages(data.messages);
          }
        }
      } catch {
        // Ignorer erreur transitoire de réseau
      }
    };

    const interval = setInterval(fetchLatest, 8000);
    return () => clearInterval(interval);
  }, []);

  // Diaporama automatique toutes les 7 secondes
  useEffect(() => {
    if (messages.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % messages.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [messages.length]);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const current = messages[currentIndex % Math.max(messages.length, 1)];

  return (
    <div className="min-h-[calc(100vh-4rem)] black-elegance-bg text-white flex flex-col justify-between p-6 sm:p-12 relative overflow-hidden">
      {/* En-tête */}
      <div className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 z-10">
        <div>
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-zinc-400">
            <Sparkles className="w-3.5 h-3.5 text-[#F7E3B5]" />
            BLACK ELEGANCE • MUR DES FÉLICITATIONS EN DIRECT
          </span>
          <h1 className="font-script text-4xl sm:text-5xl text-[#F7E3B5] mt-1">
            {coupleName}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: "8s" }} />
            Direct ({messages.length} messages)
          </span>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-4 h-4" />
                Quitter plein écran
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4" />
                Mode plein écran
              </>
            )}
          </button>
        </div>
      </div>

      {/* Diaporama central */}
      <div className="max-w-4xl w-full mx-auto my-auto py-12 z-10">
        {!current ? (
          <div className="text-center py-20 border border-zinc-800 rounded-3xl bg-white/5">
            <Heart className="w-12 h-12 text-[#EBC1B7] mx-auto mb-4" />
            <p className="font-serif-title text-2xl text-zinc-200">
              En attente des premiers messages de félicitations...
            </p>
            <p className="text-sm text-zinc-400 mt-2">
              Scannez votre invitation ou rendez-vous dans le Livre d&apos;or
              pour afficher votre message sur cet écran !
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24, scale: 0.98 }}
              transition={{ duration: 0.6 }}
              className="rounded-[2rem] border border-zinc-700/80 bg-zinc-900/80 backdrop-blur-md p-8 sm:p-14 shadow-2xl text-center space-y-6"
            >
              <div className="text-5xl">{current.emoji || "❤️"}</div>
              <blockquote className="font-serif-title italic text-2xl sm:text-4xl text-white leading-relaxed">
                « {current.message} »
              </blockquote>

              {current.photo_url && (
                <div className="max-w-md mx-auto rounded-2xl overflow-hidden border border-zinc-700 max-h-72">
                  <img
                    src={current.photo_url}
                    alt={current.author_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="pt-2">
                <p className="text-lg font-semibold text-[#F7E3B5] tracking-wide">
                  — {current.author_name}
                </p>
                {current.couple_reply && (
                  <p className="mt-3 text-sm text-zinc-300 italic">
                    Réponse des mariés : « {current.couple_reply} »
                  </p>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Indicateurs de diapositives */}
      {messages.length > 1 && (
        <div className="flex justify-center gap-2 z-10">
          {messages.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Message ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === currentIndex % messages.length
                  ? "w-8 bg-[#F7E3B5]"
                  : "w-2 bg-zinc-700"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
