"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Version Audio officielle : Moïse Mbiye - Dans ma tête (Topic / Audio uniquement)
const AUDIO_YOUTUBE_ID = "90WL-MzT_QM";

export function RomanticAudioPlayer() {
  const pathname = usePathname();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const startedRef = useRef(false);

  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;

    const triggerYouTubeAudio = () => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      try {
        win.postMessage(
          JSON.stringify({ event: "command", func: "unMute", args: [] }),
          "*"
        );
        win.postMessage(
          JSON.stringify({ event: "command", func: "setVolume", args: [85] }),
          "*"
        );
        win.postMessage(
          JSON.stringify({ event: "command", func: "playVideo", args: [] }),
          "*"
        );
        startedRef.current = true;
      } catch {
        // Ignorer si iframe non prête
      }
    };

    const timer = setTimeout(triggerYouTubeAudio, 800);

    const onFirstTouch = () => {
      triggerYouTubeAudio();
    };

    window.addEventListener("pointerdown", onFirstTouch, { once: true });
    window.addEventListener("touchstart", onFirstTouch, { once: true });
    window.addEventListener("keydown", onFirstTouch, { once: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", onFirstTouch);
      window.removeEventListener("touchstart", onFirstTouch);
      window.removeEventListener("keydown", onFirstTouch);
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  const embedSrc = `https://www.youtube.com/embed/${AUDIO_YOUTUBE_ID}?autoplay=1&loop=1&playlist=${AUDIO_YOUTUBE_ID}&enablejsapi=1&controls=0&playsinline=1`;

  return (
    <div
      aria-hidden="true"
      className="fixed bottom-0 right-0 w-px h-px overflow-hidden opacity-0 pointer-events-none"
    >
      <iframe
        ref={iframeRef}
        title="Moïse Mbiye — Dans ma tête (Audio)"
        src={embedSrc}
        allow="autoplay; encrypted-media"
        className="w-full h-full border-0"
      />
    </div>
  );
}
