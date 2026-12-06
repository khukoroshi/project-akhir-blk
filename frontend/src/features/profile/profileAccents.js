// Must match the keys accepted by PUT /users/profile and the
// [data-accent] rules in assets/styles/index.css.
export const PROFILE_ACCENTS = [
  { key: "default", label: "Default" },
  { key: "violet", label: "Violet" },
  { key: "teal", label: "Teal" },
  { key: "orange", label: "Orange" },
  { key: "pink", label: "Pink" },
  { key: "green", label: "Green" },
];

const KEYS = new Set(PROFILE_ACCENTS.map((item) => item.key));

export function toAccentKey(value) {
  return KEYS.has(value) ? value : "default";
}
