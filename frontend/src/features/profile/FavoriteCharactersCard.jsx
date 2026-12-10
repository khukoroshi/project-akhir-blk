import { Link } from "react-router-dom";

import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Skeleton from "../../components/common/Skeleton";
import FavoriteCharacterItem from "./FavoriteCharacterItem";

const SKELETON_COUNT = 4;
const GRID = "mt-3 grid gap-2 sm:grid-cols-2";
const EMPTY_SELF =
  "You haven't picked any favorite characters yet. Tap the heart on a character card.";

// Same size as FavoriteCharacterItem (72px poster), so nothing jumps.
function CharactersSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading favorite characters…</span>
      <ul aria-hidden="true" className={GRID}>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <li
            key={index}
            className="flex min-h-18 overflow-hidden rounded-md border border-border bg-canvas"
          >
            <div className="h-18 w-12 shrink-0 bg-border/60" />
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-3 py-1.5">
              <Skeleton className="h-4 w-4/5" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CharactersError({ error, onRetry }) {
  // Should not happen (the hook only runs when allowed), but never crash.
  if (error.status === 403) {
    return (
      <p role="alert" className="mt-3 text-sm text-muted">
        This profile is private.
      </p>
    );
  }

  let message =
    "Favorite characters can't be loaded right now. Try again later.";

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

function CharactersBody({ favorites, isSelf }) {
  const { items, loading, error, retry } = favorites;

  if (loading) return <CharactersSkeleton />;
  if (error) return <CharactersError error={error} onRetry={retry} />;

  if (items.length === 0) {
    if (!isSelf) {
      return (
        <p className="mt-3 text-sm text-muted">No favorite characters yet.</p>
      );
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
    <ul className={GRID}>
      {items.map((character) => (
        <FavoriteCharacterItem
          key={character.externalId}
          character={character}
        />
      ))}
    </ul>
  );
}

function FavoriteCharactersCard({ favorites, isSelf }) {
  const showCount = !favorites.loading && !favorites.error;
  const heading = showCount
    ? `Characters (${favorites.items.length}/${favorites.limit})`
    : "Characters";

  return (
    <Card
      as="section"
      aria-labelledby="favorite-characters-heading"
      className="p-4 sm:p-5"
    >
      <h3 id="favorite-characters-heading" className="text-base font-semibold">
        {heading}
      </h3>
      <CharactersBody favorites={favorites} isSelf={isSelf} />
    </Card>
  );
}

export default FavoriteCharactersCard;
