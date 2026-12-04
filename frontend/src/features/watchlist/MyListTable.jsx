import { Link } from "react-router-dom";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import { ArrowDown, ArrowUp } from "../../components/common/icons";
import { watchStatus } from "../../utils/animeLabels";
import { formatIsoDate } from "../../utils/formatDate";
import { Poster, Progress } from "./MyListParts";
import { SORT_OPTIONS } from "./sortAnime";

const ACTION_CLASS = "min-h-11!";

function SortHeader({ label, column, sort, dir, onSort }) {
  const active = sort === column;
  const ariaSort = active
    ? dir === "asc"
      ? "ascending"
      : "descending"
    : "none";
  const Icon = dir === "asc" ? ArrowUp : ArrowDown;

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className="px-3 py-1 text-left font-semibold"
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={
          "inline-flex min-h-11 items-center gap-1 rounded-md px-1 hover:text-accent " +
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent " +
          (active ? "text-fg" : "text-muted")
        }
      >
        {label}
        {active && <Icon size={14} aria-hidden="true" />}
      </button>
    </th>
  );
}

function Row({ anime, index, onEdit, onDelete }) {
  const status = watchStatus(anime.anim_status);

  return (
    <tr className="border-b border-border last:border-b-0 hover:bg-border/30">
      <td className="px-3 py-2 text-center tabular-nums text-muted">
        {index + 1}
      </td>
      <td className="px-3 py-2">
        <Poster src={anime.anim_img_url} className="aspect-[2/3] w-12" />
      </td>
      <td className="min-w-56 max-w-xs px-3 py-2">
        <Link
          to={`/anime/${anime.external_id}`}
          className="rounded-sm font-semibold text-fg hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {anime.anim_title}
        </Link>
      </td>
      <td className="px-3 py-2">
        <Badge tone={status.tone}>{status.label}</Badge>
      </td>
      <td className="px-3 py-2 text-fg">
        {anime.anim_score != null ? (
          <>
            <span aria-hidden="true">★ </span>
            {anime.anim_score}
          </>
        ) : (
          "-"
        )}
      </td>
      <td className="px-3 py-2 text-fg">{anime.anim_type || "-"}</td>
      <td className="w-32 px-3 py-2">
        <Progress
          current={anime.anim_current_episode}
          total={anime.anim_total_episode}
        />
      </td>
      <td className="px-3 py-2">
        {anime.anim_tier ? <Badge>{anime.anim_tier}</Badge> : "-"}
      </td>
      <td className="px-3 py-2 tabular-nums text-fg">
        {anime.anim_rewatches > 0 ? anime.anim_rewatches : "-"}
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-muted">
        {formatIsoDate(anime.anim_created_at)}
      </td>
      <td className="px-3 py-2">
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            className={ACTION_CLASS}
            aria-label={`Edit ${anime.anim_title}`}
            onClick={() => onEdit(anime)}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            className={ACTION_CLASS}
            aria-label={`Delete ${anime.anim_title}`}
            onClick={() => onDelete(anime.anim_id)}
          >
            Delete
          </Button>
        </div>
      </td>
    </tr>
  );
}

export default function MyListTable({
  animeList,
  sort,
  dir,
  onSort,
  onEdit,
  onDelete,
}) {
  const sortLabel =
    SORT_OPTIONS.find((option) => option.value === sort)?.label ?? "Added";
  const header = { sort, dir, onSort };

  return (
    <Card className="hidden overflow-hidden lg:block">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">
            {`Your anime list, sorted by ${sortLabel}, ${dir === "asc" ? "ascending" : "descending"}`}
          </caption>
          <thead>
            <tr className="border-b border-border">
              <th
                scope="col"
                className="w-12 px-3 py-1 text-center font-semibold text-muted"
              >
                #
              </th>
              <th scope="col" className="w-20 px-3 py-1">
                <span className="sr-only">Poster</span>
              </th>
              <SortHeader label="Title" column="title" {...header} />
              <SortHeader label="Status" column="status" {...header} />
              <SortHeader label="Score" column="score" {...header} />
              <SortHeader label="Type" column="type" {...header} />
              <SortHeader label="Progress" column="progress" {...header} />
              <SortHeader label="Tier" column="tier" {...header} />
              <SortHeader label="Rewatches" column="rewatches" {...header} />
              <SortHeader label="Added" column="added" {...header} />
              <th
                scope="col"
                className="px-3 py-1 text-right font-semibold text-muted"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {animeList.map((anime, index) => (
              <Row
                key={anime.anim_id}
                anime={anime}
                index={index}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
