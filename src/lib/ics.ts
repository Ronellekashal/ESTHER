import type { WeddingEvent, WeddingSettings } from "@/types/database";

function escapeIcsText(input: string): string {
  return input
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function toIcsUtcDateTime(dateStr: string, timeStr: string): string {
  // Format YYYYMMDDTHHMMSS
  const cleanDate = dateStr.replace(/-/g, "");
  const parts = timeStr.split(":");
  const hh = (parts[0] || "10").padStart(2, "0");
  const mm = (parts[1] || "00").padStart(2, "0");
  const ss = (parts[2] || "00").padStart(2, "0");
  return `${cleanDate}T${hh}${mm}${ss}`;
}

export function generateWeddingIcsContent(
  settings: WeddingSettings,
  events: WeddingEvent[]
): string {
  const nowStamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Elegance//Plateforme de Mariage//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(`Mariage ${settings.couple_display_name}`)}`,
  ];

  for (const ev of events) {
    const start = toIcsUtcDateTime(ev.event_date, ev.start_time);
    const end = ev.end_time
      ? toIcsUtcDateTime(ev.event_date, ev.end_time)
      : toIcsUtcDateTime(ev.event_date, "23:59:00");

    // Si la soirée finit après minuit (ex: 04:00 alors que start = 19:00), incrémenter d'un jour
    let finalEnd = end;
    if (ev.end_time && ev.end_time < ev.start_time) {
      const d = new Date(`${ev.event_date}T00:00:00Z`);
      d.setUTCDate(d.getUTCDate() + 1);
      const nextDate = d.toISOString().slice(0, 10);
      finalEnd = toIcsUtcDateTime(nextDate, ev.end_time);
    }

    const descriptionParts = [
      `Mariage de ${settings.couple_display_name} — ${settings.slogan}`,
      ev.description || "",
      ev.dress_code ? `Code vestimentaire : ${ev.dress_code}` : "",
      ev.google_maps_url ? `Localisation : ${ev.google_maps_url}` : "",
    ].filter(Boolean);

    lines.push(
      "BEGIN:VEVENT",
      `UID:wedding-elegance-${ev.event_type}-${ev.id}@wedding-elegance`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${start}`,
      `DTEND:${finalEnd}`,
      `SUMMARY:${escapeIcsText(`${ev.title} — ${settings.couple_display_name}`)}`,
      `LOCATION:${escapeIcsText(`${ev.venue_name}, ${ev.address}`)}`,
      `DESCRIPTION:${escapeIcsText(descriptionParts.join("\n"))}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function buildGoogleCalendarUrl(
  settings: WeddingSettings,
  event: WeddingEvent
): string {
  const start = toIcsUtcDateTime(event.event_date, event.start_time);
  let endDate = event.event_date;
  if (event.end_time && event.end_time < event.start_time) {
    const d = new Date(`${event.event_date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1);
    endDate = d.toISOString().slice(0, 10);
  }
  const end = event.end_time
    ? toIcsUtcDateTime(endDate, event.end_time)
    : toIcsUtcDateTime(event.event_date, "23:59:00");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${event.title} — Mariage ${settings.couple_display_name}`,
    dates: `${start}/${end}`,
    location: `${event.venue_name}, ${event.address}`,
    details: `${event.description || ""}\n\nCode vestimentaire : ${event.dress_code || "Tenue de cérémonie"}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
