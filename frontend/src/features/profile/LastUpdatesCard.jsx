import { Link } from "react-router-dom";

import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Skeleton from "../../components/common/Skeleton";
import LastUpdateItem from "./LastUpdateItem";

const LIMIT = 5;
const LIST = "mt-3 space-y-2";
const EMPTY_SELF =
  "Nothing here yet. Add an anime to your list and it will show up here.";

// Same size as LastUpdateItem (72px), so nothing jumps.
function UpdatesSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading anime updates…</span>
      <ul aria-hidden="true" className={LIST}>
        {Array.from({ length: LIMIT }, (_, index) => (
          <li
            key={index}
            className="flex min-h-18 overflow-hidden rounded-md border border-border bg-canvas"
          >
            <div className="h-18 w-12 shrink-0 bg-border/60" />
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-3 py-1.5">
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function UpdatesError({ error, onRetry }) {
  // Should not happen (the hook only runs when allowed), but never crash.
  if (error.status === 403) {
    return (
      <p role="alert" className="mt-3 text-sm text-muted">
        This profile is private.
      </p>
    );
  }

  let message = "Anime updates can't be loaded right now. Try again later.";

  if (error.status === 429) {
    message = error.message ?? "Too many requests. Try again later.";
  } else if (error.status === null) {
    message = "Can't reach the server. Check your internet connection.";
  }

  return (
    <div role="alert" className="mt-3">
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-3">
        <Button onClick={onRetry}>Retry</Button>
      </div>
    </div>
  );
}

function UpdatesBody({ updates, isSelf }) {
  const { items, loading, error, retry } = updates;

  if (loading) return <UpdatesSkeleton />;
  if (error) return <UpdatesError error={error} onRetry={retry} />;

  if (items.length === 0) {
    if (!isSelf) {
      return <p className="mt-3 text-sm text-muted">No anime updates yet.</p>;
    }

    return (
      <div className="mt-3">
        <p className="text-sm text-muted">{EMPTY_SELF}</p>
        <Link
          to="/"
          className="mt-1 inline-flex min-h-11 items-center text-sm text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Browse anime
        </Link>
      </div>
    );
  }

  return (
    <ul className={LIST}>
      {items.map((item) => (
        <LastUpdateItem key={item.anim_id} item={item} />
      ))}
    </ul>
  );
}

function LastUpdatesCard({ updates, username, isSelf }) {
  const showViewAll =
    !updates.loading && !updates.error && updates.total > LIMIT;

  return (
    <Card
      as="section"
      aria-labelledby="last-updates-heading"
      className="p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 id="last-updates-heading" className="text-base font-semibold">
          Last anime updates
        </h3>
        {showViewAll && (
          <Link
            to={`/u/${encodeURIComponent(username)}/list`}
            className="inline-flex min-h-11 items-center text-sm text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            View all
          </Link>
        )}
      </div>
      <UpdatesBody updates={updates} isSelf={isSelf} />
    </Card>
  );
}

export default LastUpdatesCard;
