import { useEffect, useState } from "react";

import api from "../../services/api";

const PAGE = 1;
const PER_PAGE = 10;
const INITIAL = { key: null, characters: [], error: "" };

const toKey = (id, attempt) => `${id}:${attempt}`;

export default function useAnimeCharacters(id) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(INITIAL);

  useEffect(() => {
    const controller = new AbortController();
    const key = toKey(id, attempt);

    api
      .get(`/catalog/anime/${encodeURIComponent(id)}/characters`, {
        params: { page: PAGE, perPage: PER_PAGE },
        signal: controller.signal,
      })
      .then((response) => {
        setResult({ key, characters: response.data.data, error: "" });
      })
      .catch((error) => {
        if (error.code === "ERR_CANCELED") return;
        setResult({
          key,
          characters: [],
          error: error.response?.data?.message || "Failed to load characters.",
        });
      });

    return () => controller.abort();
  }, [id, attempt]);

  // A result for another id or attempt counts as "still loading".
  const loading = result.key !== toKey(id, attempt);

  return {
    characters: loading ? [] : result.characters,
    loading,
    error: loading ? "" : result.error,
    retry: () => setAttempt((value) => value + 1),
  };
}
