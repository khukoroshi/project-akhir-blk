import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/useAuth";
import AnimeList from "../components/features/anime/AnimeList";

function MyList() {
  const { user } = useAuth();

  return (
    <MainLayout username={user?.name}>
      <AnimeList />
    </MainLayout>
  );
}

export default MyList;
