export const SORT_OPTIONS = [
  { value: "added", label: "Added" },
  { value: "title", label: "Title" },
  { value: "status", label: "Status" },
  { value: "score", label: "Score" },
  { value: "type", label: "Type" },
  { value: "progress", label: "Progress" },
  { value: "tier", label: "Tier" },
  { value: "rewatches", label: "Rewatches" },
];

const STATUS_ORDER = ["watching", "completed", "plan to watch", "dropped"];
const TIER_ORDER = ["S", "A", "B", "C", "D"];
const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

// Each getter returns a comparable value, or null when the value is empty.
// Empty values always sort last, whatever the direction.
const GETTERS = {
  added: (a) => {
    const time = Date.parse(a.anim_created_at);
    return Number.isNaN(time) ? null : time;
  },
  title: (a) => a.anim_title ?? "",
  status: (a) => {
    const index = STATUS_ORDER.indexOf(a.anim_status);
    return index === -1 ? STATUS_ORDER.length : index;
  },
  score: (a) => a.anim_score ?? null,
  type: (a) => a.anim_type || null,
  progress: (a) =>
    a.anim_total_episode > 0
      ? a.anim_current_episode / a.anim_total_episode
      : 0,
  tier: (a) => {
    const index = TIER_ORDER.indexOf(a.anim_tier);
    return index === -1 ? null : index;
  },
  rewatches: (a) => a.anim_rewatches ?? 0,
};

function compareValues(x, y) {
  return typeof x === "string" ? collator.compare(x, y) : x - y;
}

// Pure: returns a new sorted array. dir: "asc" | "desc".
export function sortAnime(list, sort, dir) {
  const getValue = GETTERS[sort] ?? GETTERS.added;
  const sign = dir === "desc" ? -1 : 1;

  return [...list].sort((a, b) => {
    const x = getValue(a);
    const y = getValue(b);

    if (x === null && y !== null) return 1;
    if (x !== null && y === null) return -1;
    if (x !== null && y !== null) {
      const result = compareValues(x, y) * sign;
      if (result !== 0) return result;
    }

    // Tie-break: title, then id (not affected by direction).
    return (
      collator.compare(a.anim_title ?? "", b.anim_title ?? "") ||
      a.anim_id - b.anim_id
    );
  });
}
