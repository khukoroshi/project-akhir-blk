import { Link } from "react-router-dom";

import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Skeleton from "../../components/common/Skeleton";
import FavoriteCharactersCard from "./FavoriteCharactersCard";
import FavoriteAnimeItem from "./FavoriteAnimeItem";

const SKELETON_COUNT = 4;
const GRID = "mt-3 grid gap-2 sm:grid-cols-2";
const EMPTY_SELF =
  "You haven't picked any favorite anime yet. Tap the heart on an anime page.";

// Same size as FavoriteAnimeItem (72px poster), so nothing jumps.
function FavoriteSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading favorite anime…</span>
      <ul aria-hidden="true" className={GRID}>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <li
            key={index}
            className="flex min-h-18 overflow-hidden rounded-md border border-border bg-canvas"
          >
            <div className="h-18 w-12 shrink-0 bg-border/60" />
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-3 py-1.5">
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FavoriteError({ error, onRetry }) {
  // Should not happen (the hook only runs when allowed), but never crash.
  if (error.status === 403) {
    return (
      <p role="alert" className="mt-3 text-sm text-muted">
        This profile is private.
      </p>
    );
  }

  let message = "Favorite anime can't be loaded right now. Try again later.";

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

function FavoriteAnimeBody({ favorites, isSelf }) {
  const { items, loading, error, retry } = favorites;

  if (loading) return <FavoriteSkeleton />;
  if (error) return <FavoriteError error={error} onRetry={retry} />;

  if (items.length === 0) {
    if (!isSelf) {
      return <p className="mt-3 text-sm text-muted">No favorite anime yet.</p>;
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
      {items.map((anime) => (
        <FavoriteAnimeItem key={anime.externalId} anime={anime} />
      ))}
    </ul>
  );
}

function ProfileFavorites({ favorites, characterFavorites, isSelf }) {
  const showCount = !favorites.loading && !favorites.error;
  const animeHeading = showCount
    ? `Anime (${favorites.items.length}/${favorites.limit})`
    : "Anime";

  return (
    <section aria-labelledby="profile-favorites-heading">
      <h2 id="profile-favorites-heading" className="text-xl font-semibold">
        Favorites
      </h2>

      <div className="mt-3 space-y-4">
        <Card
          as="section"
          aria-labelledby="favorite-anime-heading"
          className="p-4 sm:p-5"
        >
          <h3 id="favorite-anime-heading" className="text-base font-semibold">
            {animeHeading}
          </h3>
          <FavoriteAnimeBody favorites={favorites} isSelf={isSelf} />
        </Card>

        <FavoriteCharactersCard
          favorites={characterFavorites}
          isSelf={isSelf}
        />
      </div>
    </section>
  );
}

export default ProfileFavorites;
