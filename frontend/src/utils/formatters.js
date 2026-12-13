/**
 * Backend stores naive UTC timestamps. Normalize strings without an explicit
 * timezone offset so JavaScript parses them as UTC rather than local time.
 */
export function parseUtcDate(isoString) {
  if (!isoString) return null;
  const hasZone = /[Zz]|[+-]\d{2}:\d{2}$/.test(isoString);
  return new Date(hasZone ? isoString : `${isoString}Z`);
}

export function isEventStarted(isoString) {
  const date = parseUtcDate(isoString);
  if (!date || Number.isNaN(date.getTime())) return false;
  return date.getTime() <= Date.now();
}

export function formatDateTime(isoString) {
  const date = parseUtcDate(isoString);
  if (!date || Number.isNaN(date.getTime())) return "TBD";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

/**
 * Format a UTC ISO string into YYYY-MM-DDTHH:mm in the user's local timezone
 * for <input type="datetime-local" />.
 */
export function toDatetimeLocalValue(isoString) {
  const date = parseUtcDate(isoString);
  if (!date || Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

