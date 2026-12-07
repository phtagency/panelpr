const dayMs = 24 * 60 * 60 * 1000;

export function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatRelativeTime(value) {
  if (!value) return "never";
  const target = new Date(value).getTime();
  if (Number.isNaN(target)) return "never";

  const diff = target - Date.now();
  /** @type {Array<[Intl.RelativeTimeFormatUnit, number]>} */
  const units = [
    ["year", 365 * dayMs],
    ["month", 30 * dayMs],
    ["week", 7 * dayMs],
    ["day", dayMs],
    ["hour", 60 * 60 * 1000],
    ["minute", 60 * 1000],
  ];

  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, ms] of units) {
    if (Math.abs(diff) >= ms || unit === "minute") {
      return formatter.format(Math.round(diff / ms), unit);
    }
  }

  return "just now";
}

export function daysSince(value) {
  if (!value) return null;
  const target = new Date(value).getTime();
  if (Number.isNaN(target)) return null;
  return Math.floor((Date.now() - target) / dayMs);
}

/**
 * ISO timestamp for "N days ago". Kept in a plain module so components can use
 * it without calling an impure date API directly during render.
 */
export function isoDaysAgo(days) {
  const amount = Number(days);
  if (!Number.isFinite(amount)) return new Date(0).toISOString();
  return new Date(Date.now() - amount * dayMs).toISOString();
}

export function initialsFor(name, email) {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
