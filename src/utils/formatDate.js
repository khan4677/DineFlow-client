/** Format a Date as YYYY-MM-DD in local time (for API payloads). */
export const toLocalDateString = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const LOCALE_OPTS = { year: "numeric", month: "long", day: "numeric" };

/** Display a calendar date (booking date) without timezone shifting the day. */
const formatCalendarDate = (dateStr) => {
  const iso = typeof dateStr === "string" ? dateStr : dateStr?.toISOString?.() ?? "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y) return "";
  return new Date(y, m - 1, d).toLocaleDateString("en-BD", LOCALE_OPTS);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const iso = typeof dateStr === "string" ? dateStr : dateStr.toISOString?.() ?? "";
  // Booking dates are stored at UTC midnight for the chosen calendar day
  if (/^\d{4}-\d{2}-\d{2}T00:00:00(\.000)?Z$/.test(iso) || /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return formatCalendarDate(iso);
  }
  return new Date(dateStr).toLocaleDateString("en-BD", LOCALE_OPTS);
};
