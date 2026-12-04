import { Link } from "react-router-dom";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import { watchStatus } from "../../utils/animeLabels";
import { Poster, Progress } from "./MyListParts";

export default function MyListCardRow({ anime, onEdit, onDelete }) {
  const status = watchStatus(anime.anim_status);
  const meta = [
    anime.anim_score != null ? `Score: ${anime.anim_score}` : null,
    anime.anim_tier ? `Tier: ${anime.anim_tier}` : null,
    anime.anim_rewatches > 0 ? `Rewatches: ${anime.anim_rewatches}` : null,
  ].filter(Boolean);

  return (
    <Card as="li" className="flex gap-3 p-3">
      <Poster
        src={anime.anim_img_url}
        className="aspect-[2/3] w-16 self-start"
      />

      <div className="min-w-0 flex-1 space-y-2">
        <Link
          to={`/anime/${anime.external_id}`}
          className="line-clamp-2 rounded-sm font-semibold text-fg hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {anime.anim_title}
        </Link>

        <div className="flex flex-wrap gap-1.5">
          <Badge tone={status.tone}>{status.label}</Badge>
          {anime.anim_type && <Badge>{anime.anim_type}</Badge>}
        </div>

        <Progress
          current={anime.anim_current_episode}
          total={anime.anim_total_episode}
        />

        {meta.length > 0 && (
          <p className="text-xs text-muted">{meta.join(" · ")}</p>
        )}

        <div className="flex gap-2 pt-1">
          <Button
            variant="secondary"
            size="sm"
            aria-label={`Edit ${anime.anim_title}`}
            onClick={() => onEdit(anime)}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            aria-label={`Delete ${anime.anim_title}`}
            onClick={() => onDelete(anime.anim_id)}
          >
            Delete
          </Button>
        </div>
      </div>
    </Card>
  );
}
