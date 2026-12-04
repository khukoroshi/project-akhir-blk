import Button from "../../components/common/Button";
import Select from "../../components/common/Select";
import { ArrowDown, ArrowUp } from "../../components/common/icons";
import { SORT_OPTIONS } from "./sortAnime";
import { STATUS_FILTERS } from "./statusFilters";

export default function MyListControls({
  status,
  counts,
  onStatusChange,
  sort,
  dir,
  onSortChange,
  onToggleDir,
}) {
  const DirIcon = dir === "asc" ? ArrowUp : ArrowDown;

  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end lg:w-auto">
      <Select
        label="Status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className="w-full sm:w-52"
      >
        {STATUS_FILTERS.map((filter) => (
          <option key={filter.value} value={filter.value}>
            {`${filter.label} (${counts[filter.value] ?? 0})`}
          </option>
        ))}
      </Select>

      {/* Below lg the table headers are gone, so sorting moves here. */}
      <div className="flex items-end gap-2 lg:hidden">
        <Select
          label="Sort by"
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
          className="min-w-0 flex-1 sm:w-44 sm:flex-none"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Button
          variant="secondary"
          onClick={onToggleDir}
          aria-label={dir === "asc" ? "Sort ascending" : "Sort descending"}
        >
          <DirIcon size={18} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
