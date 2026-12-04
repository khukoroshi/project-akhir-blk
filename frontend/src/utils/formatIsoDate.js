import formatDate from "./formatDate";

// Input: ISO 8601 string (e.g. "2026-12-01T10:00:00.000Z"). Output: "Dec 1, 2026", or null if invalid.
function formatIsoDate(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  return formatDate({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  });
}

export default formatIsoDate;
