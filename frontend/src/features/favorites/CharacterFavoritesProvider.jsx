import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "../../context/useAuth";
import api from "../../services/api";
import { CharacterFavoritesContext } from "./CharacterFavoritesContext";

const EMPTY = [];
const DEFAULT_LIMIT = 20;
const INITIAL = { key: null, items: EMPTY, limit: DEFAULT_LIMIT, error: "" };

// Every mutation throws Error(message) with .status (HTTP status or null).
function toError(err, fallback) {
  const error = new Error(err.response?.data?.message || fallback, {
    cause: err,
  });
  error.status = err.response?.status ?? null;
  return error;
}

// Same idea as FavoritesProvider (anime), but for characters (limit 20).
function CharacterFavoritesProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [result, setResult] = useState(INITIAL);
  const [version, setVersion] = useState(0);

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
      .get("/favorites/characters", { signal: controller.signal })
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
        console.error("Failed to load favorite characters:", err);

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
                  "Failed to load your favorite characters.",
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

  // The list changes only AFTER the server says OK, so a failed request
  // leaves the heart as it was (nothing to roll back).
  const add = useCallback(
    (externalId) => {
      const id = Number(externalId);

      return run(id, async () => {
        let data;
        try {
          const response = await api.post("/favorites/characters", {
            externalId: id,
          });
          data = response.data.data;
        } catch (err) {
          throw toError(err, "Failed to add favorite character.");
        }

        patchItems((list) =>
          list.some((item) => Number(item.externalId) === id)
            ? list
            : [
                { externalId: id, name: null, image: null, favoritedAt: null },
                ...list,
              ],
        );
        return data;
      });
    },
    [run, patchItems],
  );

  const remove = useCallback(
    (externalId) => {
      const id = Number(externalId);

      return run(id, async () => {
        let data;
        try {
          const response = await api.delete(`/favorites/characters/${id}`);
          data = response.data.data;
        } catch (err) {
          throw toError(err, "Failed to remove favorite character.");
        }

        patchItems((list) =>
          list.filter((item) => Number(item.externalId) !== id),
        );
        return data;
      });
    },
    [run, patchItems],
  );

  const favoriteIds = useMemo(
    () => new Set(items.map((item) => Number(item.externalId))),
    [items],
  );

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
    <CharacterFavoritesContext.Provider value={value}>
      {children}
    </CharacterFavoritesContext.Provider>
  );
}

export default CharacterFavoritesProvider;
