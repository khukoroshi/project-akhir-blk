import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Skeleton from "../../components/common/Skeleton";
import CharacterCard from "./CharacterCard";
import useAnimeCharacters from "./useAnimeCharacters";

const SKELETON_COUNT = 6;

function CharactersSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading characters</span>
      <div aria-hidden="true" className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <Skeleton key={index} className="h-20" />
        ))}
      </div>
    </div>
  );
}

function AnimeCharacters({ animeId }) {
  const { characters, loading, error, retry } = useAnimeCharacters(animeId);

  let body;

  if (loading) {
    body = <CharactersSkeleton />;
  } else if (error) {
    body = (
      <div role="alert" className="space-y-3">
        <p className="text-sm text-danger">{error}</p>
        <Button variant="secondary" onClick={retry}>
          Retry
        </Button>
      </div>
    );
  } else if (characters.length === 0) {
    body = <p className="text-sm text-muted">No characters listed yet.</p>;
  } else {
    body = (
      <ul className="grid gap-3 sm:grid-cols-2">
        {characters.map((character) => (
          <CharacterCard key={character.id} character={character} />
        ))}
      </ul>
    );
  }

  return (
    <Card
      as="section"
      aria-labelledby="characters-heading"
      className="p-4 sm:p-6"
    >
      <h2 id="characters-heading" className="mb-3 text-xl font-semibold">
        Characters
      </h2>
      {body}
    </Card>
  );
}

export default AnimeCharacters;
