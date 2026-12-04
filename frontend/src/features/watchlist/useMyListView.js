import { useSearchParams } from "react-router-dom";
import { SORT_OPTIONS } from "./sortAnime";
import { STATUS_FILTERS } from "./statusFilters";

const DEFAULT_STATUS = "all";
const DEFAULT_SORT = "added";
const SORT_VALUES = SORT_OPTIONS.map((option) => option.value);

// "added" starts newest first; every other column starts ascending.
function defaultDir(sort) {
  return sort === DEFAULT_SORT ? "desc" : "asc";
}

function setOrDelete(params, key, value, defaultValue) {
  if (value === defaultValue) params.delete(key);
  else params.set(key, value);
}

export default function useMyListView() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get("status");
  const status = STATUS_FILTERS.some((f) => f.value === rawStatus)
    ? rawStatus
    : DEFAULT_STATUS;

  const rawSort = searchParams.get("sort");
  const sort = SORT_VALUES.includes(rawSort) ? rawSort : DEFAULT_SORT;

  const rawDir = searchParams.get("dir");
  const dir = rawDir === "asc" || rawDir === "desc" ? rawDir : defaultDir(sort);

  function commit(next) {
    const params = new URLSearchParams(searchParams);
    setOrDelete(params, "status", next.status, DEFAULT_STATUS);
    setOrDelete(params, "sort", next.sort, DEFAULT_SORT);
    setOrDelete(params, "dir", next.dir, defaultDir(next.sort));
    setSearchParams(params, { replace: true });
  }

  function toggleDir() {
    commit({ status, sort, dir: dir === "asc" ? "desc" : "asc" });
  }

  return {
    status,
    sort,
    dir,
    setStatus: (value) => commit({ status: value, sort, dir }),
    // From the "Sort by" select: use that column's default direction.
    setSort: (value) => commit({ status, sort: value, dir: defaultDir(value) }),
    toggleDir,
    // From a column header: new column = ascending, same column = flip.
    toggleSort: (column) =>
      column === sort
        ? toggleDir()
        : commit({ status, sort: column, dir: "asc" }),
  };
}
