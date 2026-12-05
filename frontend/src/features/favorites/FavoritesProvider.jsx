import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "../../context/useAuth";
import api from "../../services/api";
import { FavoritesContext } from "./FavoritesContext";

const EMPTY = [];
const DEFAULT_LIMIT = 10;
const INITIAL = { key: null, items: EMPTY, limit: DEFAULT_LIMIT, error: "" };

// Every mutation throws Error(message) with .status (HTTP status or null).
function toError(err, fallback) {
  const error = new Error(err.response?.data?.message || fallback, {
    cause: err,
  });
  error.status = err.response?.status ?? null;
  return error;
}

function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  // key = the user the list belongs to (same idea as WatchlistProvider).
  const [result, setResult] = useState(INITIAL);
  const [version, setVersion] = useState(0);

  // Ids with a request running: the ref blocks duplicates right away,
  // the state lets the UI disable the matching heart.
  const inFlight = useRef(new Set());
  const [pending, setPending] = useState(() => new Set());

  // Logout: drop the stored list (adjusting state during render is allowed).
  if (userId === null && result.key !== null) {
    setResult(INITIAL);
  }

  useEffect(() => {
    if (userId === null) return undefined;

    const controller = new AbortController();

    api
      .get("/favorites/anime", { signal: controller.signal })
      .then((response) => {
        setResult({
          key: userId,
          items: response.data.data || EMPTY,
          limit: response.data.limit ?? DEFAULT_LIMIT,
          error: "",
        });
      })
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        console.error("Failed to load favorites:", err);

        // A failed refresh keeps the list we already have.
        setResult((prev) =>
          prev.key === userId
            ? prev
            : {
                key: userId,
                items: EMPTY,
                limit: DEFAULT_LIMIT,
                error:
                  err.response?.data?.message ||
                  "Failed to load your favorites.",
              },
        );
      });

    return () => controller.abort();
  }, [userId, version]);

  const ready = userId !== null && result.key === userId;
  const items = ready ? result.items : EMPTY;
  const limit = ready ? result.limit : DEFAULT_LIMIT;
  const error = ready ? result.error : "";
  const loading = userId !== null && !ready;

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  const patchItems = useCallback(
    (change) =>
      setResult((prev) =>
        prev.key === userId ? { ...prev, items: change(prev.items) } : prev,
      ),
    [userId],
  );

  const run = useCallback(async (id, task) => {
    if (inFlight.current.has(id)) return null;

    inFlight.current.add(id);
    setPending((prev) => new Set(prev).add(id));

    try {
      return await task();
    } finally {
      inFlight.current.delete(id);
      setPending((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, []);

  // Resolves with the server data, or null when a request for this id is
  // already running.
  const add = useCallback(
    (externalId) => {
      const id = Number(externalId);

      return run(id, async () => {
        let data;
        try {
          const response = await api.put(`/favorites/anime/${id}`);
          data = response.data.data;
        } catch (err) {
          throw toError(err, "Failed to add favorite.");
        }

        // PUT returns no anime details. Show the heart right away with a
        // temporary item; refresh() below replaces it with the full data.
        patchItems((list) =>
          list.some((item) => Number(item.externalId) === id)
            ? list
            : [
                {
                  externalId: id,
                  title: null,
                  imgUrl: null,
                  type: null,
                  totalEpisodes: 0,
                  favoritedAt: null,
                },
                ...list,
              ],
        );
        refresh();
        return data;
      });
    },
    [run, patchItems, refresh],
  );

  const remove = useCallback(
    (externalId) => {
      const id = Number(externalId);

      return run(id, async () => {
        let data;
        try {
          const response = await api.delete(`/favorites/anime/${id}`);
          data = response.data.data;
        } catch (err) {
          throw toError(err, "Failed to remove favorite.");
        }

        patchItems((list) =>
          list.filter((item) => Number(item.externalId) !== id),
        );
        // The first load is still running and may still contain this item.
        if (!ready) refresh();
        return data;
      });
    },
    [run, patchItems, ready, refresh],
  );

  const favoriteIds = useMemo(
    () => new Set(items.map((item) => Number(item.externalId))),
    [items],
  );

  // Route params are strings, externalId is a number: compare with Number().
  const isFavorite = useCallback(
    (externalId) => favoriteIds.has(Number(externalId)),
    [favoriteIds],
  );

  const isPending = useCallback(
    (externalId) => pending.has(Number(externalId)),
    [pending],
  );

  const value = useMemo(
    () => ({
      items,
      limit,
      count: items.length,
      loading,
      error,
      isFavorite,
      isPending,
      add,
      remove,
      refresh,
    }),
    [items, limit, loading, error, isFavorite, isPending, add, remove, refresh],
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export default FavoritesProvider;
