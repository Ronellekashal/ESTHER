import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFrenchDate(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return String(dateInput);
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatTimeFr(timeStr: string | null | undefined): string {
  if (!timeStr) return "";
  const [hh, mm] = timeStr.split(":");
  return `${hh}h${mm || "00"}`;
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 o";
  const units = ["o", "Ko", "Mo", "Go"];
  const idx = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function getAppBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export const MEDIA_CATEGORY_LABELS: Record<string, string> = {
  "notre-histoire": "Notre histoire",
  fiancailles: "Fiançailles",
  preparatifs: "Préparatifs",
  "mariage-civil": "Mariage civil",
  "mariage-religieux": "Mariage religieux",
  soiree: "Soirée",
  "meilleurs-souvenirs": "Meilleurs souvenirs",
};
