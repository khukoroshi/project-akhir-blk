import { Link } from "react-router-dom";

import Badge from "../../components/common/Badge";
import Card from "../../components/common/Card";
import { watchStatus } from "../../utils/animeLabels";
import cx from "../../utils/cx";
import { formatIsoDate } from "../../utils/formatDate";
import { Poster, Progress } from "../watchlist/MyListParts";
import { SORT_OPTIONS } from "../watchlist/sortAnime";
import { SortHeader } from "../watchlist/MyListTable";

function Row({ anime, index }) {
  const status = watchStatus(anime.anim_status);

  return (
    <tr className="border-b border-border last:border-b-0 hover:bg-border/30">
      <td
        className={cx(
          "w-16 border-l-4 px-3 py-2 text-center tabular-nums text-muted",
          status.bar,
        )}
      >
        {index + 1}
      </td>
      <td className="px-3 py-2">
        <Poster src={anime.anim_img_url} className="aspect-[2/3] w-12" />
      </td>
      <td className="min-w-56 max-w-sm px-3 py-2">
        <Link
          to={`/anime/${anime.external_id}`}
          className="rounded-sm font-semibold text-fg hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {anime.anim_title}
        </Link>
        <span className="sr-only"> Status: {status.label}.</span>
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
    </tr>
  );
}

// Read-only twin of MyListTable: same columns, no actions, no notes.
export default function PublicListTable({
  animeList,
  owner,
  sort,
  dir,
  onSort,
}) {
  const sortLabel =
    SORT_OPTIONS.find((option) => option.value === sort)?.label ?? "Added";
  const header = { sort, dir, onSort };

  return (
    <Card className="hidden overflow-hidden lg:block">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">
            {`Anime list of ${owner}, sorted by ${sortLabel}, ${dir === "asc" ? "ascending" : "descending"}`}
          </caption>
          <thead>
            <tr className="border-b border-border">
              <SortHeader
                label="#"
                column="status"
                ariaLabel="Sort by status"
                center
                {...header}
              />
              <th scope="col" className="w-20 px-3 py-1">
                <span className="sr-only">Poster</span>
              </th>
              <SortHeader label="Title" column="title" {...header} />
              <SortHeader label="Score" column="score" {...header} />
              <SortHeader label="Type" column="type" {...header} />
              <SortHeader label="Progress" column="progress" {...header} />
              <SortHeader label="Tier" column="tier" {...header} />
              <SortHeader label="Rewatches" column="rewatches" {...header} />
              <SortHeader label="Added" column="added" {...header} />
            </tr>
          </thead>
          <tbody>
            {animeList.map((anime, index) => (
              <Row key={anime.anim_id} anime={anime} index={index} />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
