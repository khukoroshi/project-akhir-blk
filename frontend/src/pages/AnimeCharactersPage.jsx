import { useParams } from "react-router-dom";

import AllCharactersSection from "../features/anime/AllCharactersSection";
import AnimeDetailFrame from "../features/anime/AnimeDetailFrame";
import AnimeInfoSidebar from "../features/anime/AnimeInfoSidebar";
import NotFound from "./NotFound";

const MAX_ANIME_ID = 2147483647;

function parseAnimeId(value) {
  if (!/^[1-9]\d*$/.test(value ?? "")) return null;
  const number = Number(value);
  return number <= MAX_ANIME_ID ? number : null;
}

function AnimeCharactersPage() {
  const { id } = useParams();
  const animeId = parseAnimeId(id);

  if (animeId === null) return <NotFound />;

  return (
    <AnimeDetailFrame id={animeId}>
      {(anime) => (
        /* Below lg: characters first, then Information. From lg: sidebar left. */
        <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <div className="min-w-0 lg:col-start-2 lg:row-start-1">
            <AllCharactersSection animeId={anime.id} />
          </div>
          <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:self-start">
            <AnimeInfoSidebar anime={anime} />
          </div>
        </div>
      )}
    </AnimeDetailFrame>
  );
}

export default AnimeCharactersPage;
