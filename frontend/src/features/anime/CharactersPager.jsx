import { ChevronLeft, ChevronRight } from "../../components/common/icons";
import cx from "../../utils/cx";

const controlClass =
  "inline-flex size-11 items-center justify-center rounded-md border border-border-strong bg-canvas text-fg transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-canvas";

// [1, "gap-4", 5, 6, 7, "gap-10", 12]: first, last, and current +/- 1.
function getPageItems(page, totalPages) {
  const pages = [...new Set([1, totalPages, page - 1, page, page + 1])]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  const items = [];
  pages.forEach((value, index) => {
    if (index > 0 && value - pages[index - 1] > 1) items.push(`gap-${value}`);
    items.push(value);
  });
  return items;
}

// totalPages is null when the server did not send meta.total.
function CharactersPager({
  page,
  totalPages,
  hasNextPage,
  onPageChange,
  className = "",
}) {
  const knownTotal = typeof totalPages === "number";
  const canGoNext = knownTotal ? page < totalPages : hasNextPage;

  return (
    <nav
      aria-label="Characters pagination"
      className={cx("flex items-center justify-center gap-2", className)}
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={controlClass}
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>

      {knownTotal ? (
        <>
          {/* Phone: short text. From sm: numbered pages. */}
          <span
            aria-current="page"
            className="min-w-28 text-center text-sm font-semibold text-fg sm:hidden"
          >
            Page {page} of {totalPages}
          </span>
          <ol className="hidden items-center gap-2 sm:flex">
            {getPageItems(page, totalPages).map((item) =>
              typeof item === "string" ? (
                <li key={item} aria-hidden="true" className="px-1 text-muted">
                  …
                </li>
              ) : (
                <li key={item}>
                  <button
                    type="button"
                    aria-label={`Page ${item}`}
                    aria-current={item === page ? "page" : undefined}
                    onClick={
                      item === page ? undefined : () => onPageChange(item)
                    }
                    className={cx(
                      controlClass,
                      "text-sm font-semibold",
                      item === page &&
                        "border-accent-emphasis bg-accent-emphasis text-on-accent hover:bg-accent-emphasis",
                    )}
                  >
                    {item}
                  </button>
                </li>
              ),
            )}
          </ol>
        </>
      ) : (
        <span
          aria-current="page"
          className="min-w-24 text-center text-sm font-semibold text-fg"
        >
          Page {page}
        </span>
      )}

      <button
        type="button"
        aria-label="Next page"
        disabled={!canGoNext}
        onClick={() => onPageChange(page + 1)}
        className={controlClass}
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </nav>
  );
}

export default CharactersPager;
