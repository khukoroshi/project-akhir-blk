import { Link } from "react-router-dom";

import Badge from "../../components/common/Badge";
import Card from "../../components/common/Card";
import { Repeat, Star } from "../../components/common/icons";
import { watchStatus } from "../../utils/animeLabels";
import cx from "../../utils/cx";

// Read-only twin of MyListCardRow: no edit/start buttons, no notes.
export default function PublicListCard({ anime }) {
  const status = watchStatus(anime.anim_status);
  const total = anime.anim_total_episode > 0 ? anime.anim_total_episode : "?";
  const detailPath = `/anime/${anime.external_id}`;

  return (
    <Card as="li" className="flex flex-col overflow-hidden">
      <div className="relative aspect-[2/3] overflow-hidden border-b border-border bg-subtle">
        <Link
          to={detailPath}
          tabIndex={-1}
          aria-hidden="true"
          className="block h-full w-full"
        >
          {anime.anim_img_url ? (
            <img
              src={anime.anim_img_url}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-xs text-muted">
              No image
            </span>
          )}
        </Link>

        <div className="pointer-events-none absolute inset-x-2 top-2 flex items-start justify-between gap-1">
          <Badge className="shrink-0">
            {anime.anim_score != null ? (
              <>
                <Star
                  className="size-3 fill-current text-attention"
                  aria-hidden="true"
                />
                <span className="sr-only">Score </span>
                {Number(anime.anim_score).toFixed(1)}
              </>
            ) : (
              "N/A"
            )}
          </Badge>

          <div className="flex min-w-0 flex-1 justify-center gap-1 overflow-hidden">
            {anime.anim_tier && (
              <Badge>
                <span className="sr-only">Tier </span>
                {anime.anim_tier}
              </Badge>
            )}
            {anime.anim_rewatches > 0 && (
              <Badge>
                <Repeat className="size-3" aria-hidden="true" />
                <span className="sr-only">Rewatches </span>
                {anime.anim_rewatches}
              </Badge>
            )}
          </div>

          {anime.anim_type && (
            <Badge className="shrink-0">{anime.anim_type}</Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-fg">
          <Link
            to={detailPath}
            title={anime.anim_title}
            className="rounded-sm hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {anime.anim_title}
          </Link>
        </h3>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs text-muted">
          <span className="shrink-0 tabular-nums">
            {anime.anim_current_episode}/{total} eps
          </span>
          <span className={cx("truncate font-medium", status.text)}>
            {status.label}
          </span>
        </div>
      </div>
    </Card>
  );
}
