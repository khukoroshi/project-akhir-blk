const formatter = new Intl.NumberFormat("en-US");

// 4411 -> "4,411". Anything that is not a finite number becomes "0".
export function formatNumber(value) {
  return Number.isFinite(value) ? formatter.format(value) : "0";
}

// 7.25 -> "7.3"; null or invalid -> "-".
export function formatMeanScore(value) {
  return typeof value === "number" && Number.isFinite(value)
    ? value.toFixed(1)
    : "-";
}
