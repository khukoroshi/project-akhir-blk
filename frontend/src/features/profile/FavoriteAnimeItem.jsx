import { Link } from "react-router-dom";

import { formatLabel, getAnimeTitle } from "../../utils/animeLabels";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function FavoriteAnimeItem({ anime }) {
  const title = getAnimeTitle({ romaji: anime.title });
  const episodes =
    anime.totalEpisodes > 0 ? `${anime.totalEpisodes} eps` : "? eps";
  const meta = [formatLabel(anime.type), episodes].filter(Boolean).join(" · ");

  return (
    <li className="min-w-0">
      <Link
        to={`/anime/${anime.externalId}`}
        className={`group flex min-h-18 overflow-hidden rounded-md border border-border bg-canvas transition-colors hover:border-accent motion-reduce:transition-none ${focusRing}`}
      >
        <div className="h-18 w-12 shrink-0 bg-border">
          {anime.imgUrl ? (
            <img
              src={anime.imgUrl}
              alt=""
              width={48}
              height={72}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-1 text-center text-[10px] leading-tight text-muted">
              No image
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center px-3 py-1.5">
          <p className="line-clamp-2 break-words text-sm font-medium text-fg group-hover:text-accent">
            {title}
          </p>
          <p className="mt-1 text-xs text-muted">{meta}</p>
        </div>
      </Link>
    </li>
  );
}

export default FavoriteAnimeItem;
