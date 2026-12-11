import { useRef } from "react";

import cx from "../../utils/cx";
import { STATUS_FILTERS } from "../watchlist/statusFilters";

// Tabs with roving tabindex: arrow keys move, Home/End jump.
// The tab id is `${idPrefix}-${value}` so the panel can point to the active tab.
function PublicListTabs({ idPrefix, panelId, value, counts, onChange }) {
  const refs = useRef([]);
  const index = STATUS_FILTERS.findIndex((filter) => filter.value === value);

  function handleKeyDown(event) {
    const last = STATUS_FILTERS.length - 1;
    let next = null;

    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;

    if (next === null) return;
    event.preventDefault();
    onChange(STATUS_FILTERS[next].value);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Filter by status"
      onKeyDown={handleKeyDown}
      className="flex gap-1 overflow-x-auto border-b border-border"
    >
      {STATUS_FILTERS.map((filter, i) => {
        const selected = filter.value === value;
        return (
          <button
            key={filter.value}
            ref={(node) => {
              refs.current[i] = node;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-${filter.value}`}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(filter.value)}
            className={cx(
              "-mb-px inline-flex min-h-11 shrink-0 items-center whitespace-nowrap border-b-2 px-3 text-sm font-medium",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              selected
                ? "border-accent text-fg"
                : "border-transparent text-muted hover:text-fg",
            )}
          >
            {`${filter.label} (${counts[filter.value] ?? 0})`}
          </button>
        );
      })}
    </div>
  );
}

export default PublicListTabs;
