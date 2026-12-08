import { useEffect, useState } from "react";

import api from "../../services/api";

const INITIAL = { key: null, characters: [], meta: null, error: "" };

const toKey = (id, page, perPage, attempt) =>
  `${id}:${page}:${perPage}:${attempt}`;

export default function useAnimeCharacters(
  id,
  { page = 1, perPage = 10 } = {},
) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(INITIAL);
  const key = toKey(id, page, perPage, attempt);

  useEffect(() => {
    const controller = new AbortController();

    api
      .get(`/catalog/anime/${encodeURIComponent(id)}/characters`, {
        params: { page, perPage },
        signal: controller.signal,
      })
      .then((response) => {
        setResult({
          key,
          characters: response.data.data,
          meta: response.data.meta ?? null,
          error: "",
        });
      })
      .catch((error) => {
        if (error.code === "ERR_CANCELED") return;
        setResult({
          key,
          characters: [],
          meta: null,
          error: error.response?.data?.message || "Failed to load characters.",
        });
      });

    return () => controller.abort();
  }, [id, page, perPage, key]);

  // A result for another id, page, or attempt counts as "still loading".
  const loading = result.key !== key;

  return {
    characters: loading ? [] : result.characters,
    meta: loading ? null : result.meta,
    loading,
    error: loading ? "" : result.error,
    retry: () => setAttempt((value) => value + 1),
  };
}
