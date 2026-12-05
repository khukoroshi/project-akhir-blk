import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "../../context/useAuth";
import api from "../../services/api";
import { WatchlistContext } from "./WatchlistContext";

const EMPTY = [];
const INITIAL = { key: null, items: EMPTY, error: "" };

// Every mutation throws Error(message) with .status (HTTP status or null).
function toError(err, fallback) {
  const error = new Error(err.response?.data?.message || fallback, {
    cause: err,
  });
  error.status = err.response?.status ?? null;
  return error;
}

function WatchlistProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  // key = the user the list belongs to. A list for another user counts as
  // "not loaded yet", so stale data never leaks between accounts.
  const [result, setResult] = useState(INITIAL);
  const [version, setVersion] = useState(0);

  // Logout: drop the stored list (adjusting state during render is allowed).
  if (userId === null && result.key !== null) {
    setResult(INITIAL);
  }

  useEffect(() => {
    if (userId === null) return undefined;

    const controller = new AbortController();

    api
      .get("/anime", { signal: controller.signal })
      .then((response) => {
        setResult({
          key: userId,
          items: response.data.data || EMPTY,
          error: "",
        });
      })
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        console.error("Failed to load anime list:", err);

        // A failed refresh keeps the list we already have.
        setResult((prev) =>
          prev.key === userId
            ? prev
            : {
                key: userId,
                items: EMPTY,
                error:
                  err.response?.data?.message || "Failed to load your list.",
              },
        );
      });

    return () => controller.abort();
  }, [userId, version]);

  const ready = userId !== null && result.key === userId;
  const items = ready ? result.items : EMPTY;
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

  const add = useCallback(
    async (externalId, status) => {
      let created;
      try {
        const response = await api.post("/anime", { externalId, status });
        created = response.data.data;
      } catch (err) {
        throw toError(err, "Failed to add anime.");
      }

      patchItems((list) => [
        created,
        ...list.filter((item) => item.anim_id !== created.anim_id),
      ]);
      // The first load is still running and may have missed this item.
      if (!ready) refresh();
      return created;
    },
    [patchItems, ready, refresh],
  );

  const replaceItem = useCallback(
    (updated) =>
      patchItems((list) =>
        list.map((item) => (item.anim_id === updated.anim_id ? updated : item)),
      ),
    [patchItems],
  );

  const update = useCallback(
    async (animId, payload) => {
      let updated;
      try {
        const response = await api.put(`/anime/${animId}`, payload);
        updated = response.data.data;
      } catch (err) {
        throw toError(err, "Failed to update anime");
      }
      replaceItem(updated);
      return updated;
    },
    [replaceItem],
  );

  const increment = useCallback(
    async (animId) => {
      let updated;
      try {
        const response = await api.patch(`/anime/${animId}/increment`);
        updated = response.data.data;
      } catch (err) {
        throw toError(err, "Failed to increment episode.");
      }
      replaceItem(updated);
      return updated;
    },
    [replaceItem],
  );

  const remove = useCallback(
    async (animId) => {
      try {
        await api.delete(`/anime/${animId}`);
      } catch (err) {
        throw toError(err, "Failed to delete anime");
      }
      patchItems((list) => list.filter((item) => item.anim_id !== animId));
    },
    [patchItems],
  );

  const byExternalId = useMemo(
    () => new Map(items.map((item) => [Number(item.external_id), item])),
    [items],
  );

  // Route params are strings, external_id is a number: compare with Number().
  const findByExternalId = useCallback(
    (externalId) => byExternalId.get(Number(externalId)),
    [byExternalId],
  );

  const value = useMemo(
    () => ({
      items,
      loading,
      error,
      findByExternalId,
      add,
      update,
      increment,
      remove,
      refresh,
    }),
    [
      items,
      loading,
      error,
      findByExternalId,
      add,
      update,
      increment,
      remove,
      refresh,
    ],
  );

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
}

export default WatchlistProvider;
