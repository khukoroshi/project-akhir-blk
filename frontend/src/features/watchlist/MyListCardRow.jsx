import { useId, useState } from "react";
import { Link } from "react-router-dom";
import Badge from "../../components/common/Badge";
import Card from "../../components/common/Card";
import {
  Pencil,
  Play,
  Repeat,
  Star,
  StickyNote,
} from "../../components/common/icons";
import { watchStatus } from "../../utils/animeLabels";
import cx from "../../utils/cx";
import { IconAction } from "./MyListParts";

export default function MyListCardRow({ anime, onEdit, onStart, startingId }) {
  const [notesOpen, setNotesOpen] = useState(false);
  const notesId = useId();

  const status = watchStatus(anime.anim_status);
  const isPlan = anime.anim_status === "plan to watch";
  const notes = anime.anim_personal_notes?.trim() || "";
  const hasRewatches = anime.anim_rewatches > 0;
  const total = anime.anim_total_episode > 0 ? anime.anim_total_episode : "?";
  const detailPath = `/anime/${anime.external_id}`;

  return (
    <Card as="li" className="flex flex-col overflow-hidden">
      {/* POSTER */}
      <div className="relative aspect-[2/3] overflow-hidden border-b border-border bg-subtle">
        {/* The title link below is the accessible one, so this link is skipped. */}
        <Link
          to={detailPath}
          tabIndex={-1}
          aria-hidden="true"
          className="block h-full w-full"
        >
          {anime.anim_img_url && (
            <img
              src={anime.anim_img_url}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          )}
        </Link>

        {/* Top row: score | tier + rewatches | type */}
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
            {hasRewatches && (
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

        {/* Actions, bottom right (always visible: touch screens have no hover) */}
        <div className="absolute bottom-2 right-2 flex gap-1.5">
          {isPlan && (
            <IconAction
              size="lg"
              label={`Start watching ${anime.anim_title}`}
              loading={startingId === anime.anim_id}
              disabled={startingId !== null}
              onClick={() => onStart(anime)}
            >
              <Play size={18} aria-hidden="true" className="fill-current" />
            </IconAction>
          )}
          <IconAction
            size="lg"
            label={`Edit ${anime.anim_title}`}
            onClick={() => onEdit(anime)}
          >
            <Pencil size={18} aria-hidden="true" />
          </IconAction>
        </div>
      </div>

      {/* BODY */}
      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-start gap-1.5">
          {notes && (
            <button
              type="button"
              onClick={() => setNotesOpen((open) => !open)}
              aria-expanded={notesOpen}
              aria-controls={notesId}
              aria-label={notesOpen ? "Hide notes" : "Show notes"}
              title={notesOpen ? "Hide notes" : "Show notes"}
              className={cx(
                "-ml-1 -mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-md hover:bg-border/40",
                "focus-visible:outline-2 focus-visible:outline-accent",
                notesOpen ? "text-accent" : "text-muted",
              )}
            >
              <StickyNote size={16} aria-hidden="true" />
            </button>
          )}

          <h3 className="line-clamp-2 min-h-10 min-w-0 flex-1 text-sm font-semibold leading-5 text-fg">
            <Link
              to={detailPath}
              title={anime.anim_title}
              className="rounded-sm hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {anime.anim_title}
            </Link>
          </h3>
        </div>

        {notes && (
          <p
            id={notesId}
            hidden={!notesOpen}
            className="mt-2 whitespace-pre-wrap break-words rounded-md border border-border bg-canvas p-2 text-xs text-muted"
          >
            {notes}
          </p>
        )}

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
