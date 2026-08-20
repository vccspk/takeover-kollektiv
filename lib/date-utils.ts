import { Locale } from "./i18n-config";

export const localeMap: Record<Locale, string> = {
  en: "en-US",
  de: "de-DE",
};

export function formatDate(
  date: string | Date,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = {},
): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  const defaultOptions: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  };

  return dateObj.toLocaleDateString(localeMap[locale], defaultOptions);
}

export function formatTime(
  time: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = {},
): string {
  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(parseInt(hours), parseInt(minutes));

  const defaultOptions: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    ...options,
  };

  return date.toLocaleTimeString(localeMap[locale], defaultOptions);
}

export function formatDateTime(
  date: string,
  time: string,
  locale: Locale,
): { date: string; time: string; full: string } {
  const formattedDate = formatDate(date, locale);
  const formattedTime = formatTime(time, locale);

  const dateTime = new Date(`${date}T${time}`);

  const fullDateTime = dateTime.toLocaleDateString(localeMap[locale], {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return {
    date: formattedDate,
    time: formattedTime,
    full: fullDateTime,
  };
}

export function isPastEvent(eventDate: string, startTime?: string): boolean {
  const warsawTime = new Date().toLocaleString("en-US", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const currentWarsawDate = new Date(warsawTime);

  const eventDateTime = new Date(`${eventDate}T${startTime || "00:00"}:00`);

  return eventDateTime < currentWarsawDate;
}

const WARSAW_TZ = "Europe/Warsaw";

const warsawParts = new Intl.DateTimeFormat("en-US", {
  timeZone: WARSAW_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Warsaw's UTC offset in ms at a given instant (+1h in CET, +2h in CEST). */
function warsawOffsetMs(instantMs: number): number {
  const parts = warsawParts.formatToParts(new Date(instantMs));
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const hour = get("hour") % 24;
  const asIfUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    hour,
    get("minute"),
    get("second"),
  );
  return asIfUtc - instantMs;
}

/**
 * Resolves a stored event date/time to a real UTC instant.
 *
 * `date` ("2026-08-19") and `startAt` ("22:00") are Warsaw wall-clock values,
 * so they are shifted by Warsaw's offset *at that date* rather than parsed in
 * the viewer's local timezone. Mirrors `eventStartUtcMs` in convex/admin.ts, so
 * the client and the backend agree on what counts as past.
 */
export function eventStartUtcMs(date: string, startAt: string): number {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = (startAt || "00:00").split(":").map(Number);
  if (!year || !month || !day) return NaN;

  const naive = Date.UTC(year, month - 1, day, hour || 0, minute || 0);
  let instant = naive - warsawOffsetMs(naive);
  instant = naive - warsawOffsetMs(instant);
  return instant;
}

/** True once an event's start time has passed in Warsaw. */
export function isEventPast(date: string, startAt: string): boolean {
  return eventStartUtcMs(date, startAt) < Date.now();
}
