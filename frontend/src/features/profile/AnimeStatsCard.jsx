import { Link } from "react-router-dom";

import Card from "../../components/common/Card";
import { watchStatus } from "../../utils/animeLabels";
import { formatNumber, formatMeanScore } from "../../utils/formatNumber";

// Same order as the MyList status select.
const STATUS_ORDER = ["watching", "completed", "plan to watch", "dropped"];

function toCount(value) {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function AnimeStatsCard({ stats, isSelf }) {
  const segments = STATUS_ORDER.map((key) => ({
    key,
    ...watchStatus(key),
    count: toCount(stats.byStatus?.[key]),
  }));

  const total = toCount(stats.total);

  const numbers = [
    { label: "Total entries", value: formatNumber(total) },
    { label: "Episodes watched", value: formatNumber(stats.episodesWatched) },
    { label: "Mean score", value: formatMeanScore(stats.meanScore) },
  ];

  return (
    <Card
      as="section"
      aria-labelledby="anime-stats-heading"
      className="p-4 sm:p-5"
    >
      <h3 id="anime-stats-heading" className="text-base font-semibold">
        Anime stats
      </h3>

      {/* Decorative: the legend below carries the same numbers as text. */}
      <div
        aria-hidden="true"
        className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full bg-border/60"
      >
        {segments
          .filter((segment) => segment.count > 0)
          .map((segment) => (
            <div
              key={segment.key}
              className={`h-full min-w-0.5 ${segment.fill}`}
              style={{ flex: `${segment.count} 1 0%` }}
            />
          ))}
      </div>

      {total === 0 && (
        <p className="mt-3 text-sm text-muted">
          {isSelf ? (
            <>
              No anime in the list yet.{" "}
              <Link to="/" className="text-accent underline">
                Browse the catalog
              </Link>
            </>
          ) : (
            "No anime yet."
          )}
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-6">
        <ul className="grid grid-cols-1 gap-x-4 gap-y-2 min-[360px]:grid-cols-2 sm:grid-cols-1">
          {segments.map((segment) => (
            <li key={segment.key} className="flex items-center gap-2 text-sm">
              <span
                aria-hidden="true"
                className={`size-2.5 shrink-0 rounded-full ${segment.fill}`}
              />
              <span className="min-w-0 flex-1">{segment.label}</span>
              <span className="font-medium tabular-nums">
                {formatNumber(segment.count)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="grid grid-cols-3 gap-2 sm:grid-cols-1 sm:gap-1">
          {numbers.map((item) => (
            <div
              key={item.label}
              className="min-w-0 rounded-md border border-border bg-canvas px-2 py-2 sm:flex sm:items-baseline sm:justify-between sm:gap-3 sm:border-0 sm:bg-transparent sm:px-0 sm:py-1"
            >
              <dt className="text-xs text-muted sm:text-sm">{item.label}</dt>
              <dd className="mt-0.5 text-lg font-semibold tabular-nums sm:mt-0 sm:text-right">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Card>
  );
}

export default AnimeStatsCard;
