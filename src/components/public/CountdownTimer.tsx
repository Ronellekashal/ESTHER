"use client";

import React, { useEffect, useState } from "react";

interface CountdownTimerProps {
  targetDatetime: string;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeRemaining(targetIso: string): TimeRemaining {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - Date.now();
  if (Number.isNaN(targetMs) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export function CountdownTimer({ targetDatetime }: CountdownTimerProps) {
  const [time, setTime] = useState<TimeRemaining>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  useEffect(() => {
    setTime(computeRemaining(targetDatetime));
    const timer = setInterval(() => {
      setTime(computeRemaining(targetDatetime));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDatetime]);

  if (time.isPast) {
    return (
      <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#420D1C] text-[#F7E3B5] text-sm font-medium shadow-md">
        💍 Le grand jour est arrivé ! Vive les mariés !
      </div>
    );
  }

  const units = [
    { label: "Jours", value: time.days },
    { label: "Heures", value: time.hours },
    { label: "Minutes", value: time.minutes },
    { label: "Secondes", value: time.seconds },
  ];

  return (
    <div
      className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-lg mx-auto"
      aria-label="Compte à rebours du mariage"
    >
      {units.map((u) => (
        <div
          key={u.label}
          className="bg-white/90 backdrop-blur-sm border border-[#EBC1B7] rounded-2xl py-3 px-2 sm:py-4 sm:px-3 text-center shadow-sm"
        >
          <span className="block font-serif-title text-2xl sm:text-4xl font-bold text-[#420D1C] tabular-nums">
            {String(u.value).padStart(2, "0")}
          </span>
          <span className="block text-[11px] sm:text-xs uppercase tracking-wider text-[#8E303D] font-medium mt-1">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
