import { useParams } from "react-router-dom";

import AnimeCharacters from "../features/anime/AnimeCharacters";
import AnimeDetailFrame from "../features/anime/AnimeDetailFrame";
import AnimeInfoSidebar from "../features/anime/AnimeInfoSidebar";
import AnimeRelations from "../features/anime/AnimeRelations";
import AnimeSynopsis from "../features/anime/AnimeSynopsis";
import { getAnimeTitle } from "../utils/animeLabels";

function AnimeDetail() {
  const { id } = useParams();

  return (
    <AnimeDetailFrame id={id}>
      {(anime) => (
        /* Below lg: one column in DOM order. From lg: sidebar left, rest right. */
        <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr]">
          <div className="min-w-0 lg:col-start-2 lg:row-start-1">
            <AnimeSynopsis description={anime.description} />
          </div>
          <div className="min-w-0 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:self-start">
            <AnimeInfoSidebar anime={anime} />
          </div>
          <div className="min-w-0 lg:col-start-2 lg:row-start-2">
            <AnimeRelations />
          </div>
          <div className="min-w-0 lg:col-start-2 lg:row-start-3 lg:self-start">
            <AnimeCharacters
              animeId={anime.id}
              title={getAnimeTitle(anime.title)}
            />
          </div>
        </div>
      )}
    </AnimeDetailFrame>
  );
}

export default AnimeDetail;
