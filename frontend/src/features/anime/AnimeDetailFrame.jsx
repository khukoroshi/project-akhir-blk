import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import ErrorApiPage from "../../components/common/ErrorApiPage";
import { ChevronLeft } from "../../components/common/icons";
import { useAuth } from "../../context/useAuth";
import MainLayout from "../../layouts/MainLayout";
import { getAnimeTitle } from "../../utils/animeLabels";
import AnimeDetailSkeleton from "./AnimeDetailSkeleton";
import AnimeHero from "./AnimeHero";
import useAnimeDetail from "./useAnimeDetail";

// Shared shell for pages about one anime: layout, loading/error/404 states,
// Back button, and the hero. `children(anime)` renders the page's own columns.
function AnimeDetailFrame({ id, children }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { anime, loading, error, notFound } = useAnimeDetail(id);

  const title = anime ? getAnimeTitle(anime.title) : null;

  useEffect(() => {
    if (!title) return undefined;
    const previous = document.title;
    document.title = `${title} - AniSphere`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  const goBack = () =>
    window.history.length > 1 ? navigate(-1) : navigate("/");
  const goHome = () => navigate("/");

  const backButton = (
    <Button variant="ghost" className="-ml-3" onClick={goBack}>
      <ChevronLeft size={16} aria-hidden="true" />
      Back
    </Button>
  );

  let content;

  if (loading) {
    content = (
      <>
        {backButton}
        <AnimeDetailSkeleton />
      </>
    );
  } else if (error && !notFound) {
    content = (
      <>
        <ErrorApiPage error={error} />
        <div className="flex justify-center">
          <Button onClick={goHome}>Back to home</Button>
        </div>
      </>
    );
  } else if (notFound || !anime) {
    content = (
      <Card className="space-y-3 p-6 text-center">
        <h1 className="text-2xl font-semibold">Anime not found</h1>
        <p className="text-muted">
          This anime does not exist or the link is not valid.
        </p>
        <Button onClick={goHome}>Back to home</Button>
      </Card>
    );
  } else {
    content = (
      <>
        {backButton}
        <AnimeHero key={anime.id} anime={anime} />
        {children(anime)}
      </>
    );
  }

  return (
    <MainLayout username={user?.name}>
      <div className="space-y-6 py-4">{content}</div>
    </MainLayout>
  );
}

export default AnimeDetailFrame;
