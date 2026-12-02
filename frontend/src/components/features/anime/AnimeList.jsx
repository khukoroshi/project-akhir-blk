import { useEffect, useState } from "react";
import api from "../../../services/api";

import AnimeSection from "./AnimeSection";
import AnimeCard from "./AnimeCard";
import AnimeTable from "./AnimeTable";
import EditAnimeModal from "./EditAnimeModal";
import ConfirmDialog from "../../common/ConfirmDialog";

import LoadingPage from "../../common/LoadingPage";
import ErrorApiPage from "../../common/ErrorApiPage";

function AnimeList() {
  const [animeList, setAnimeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingAnime, setEditingAnime] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    const fetchAnimeList = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/anime");

        setAnimeList(response.data.data || []);
      } catch (err) {
        console.error("Failed to load anime list:", err);

        setError(err.response?.data?.message || "Failed to load your list.");
      } finally {
        setLoading(false);
      }
    };
    fetchAnimeList();
  }, []);

  // =========================
  // INCREMENT EPISODE
  // =========================
  const handleIncrement = async (animId) => {
    try {
      const response = await api.patch(`/anime/${animId}/increment`);
      const updatedAnime = response.data.data;

      setAnimeList((prev) =>
        prev.map((anime) =>
          anime.anim_id === updatedAnime.anim_id ? updatedAnime : anime,
        ),
      );
    } catch (err) {
      console.error("Failed to increment episode:", err);
      alert(err.response?.data?.message || "Failed to increment episode.");
    }
  };

  // =========================
  // DELETE
  // =========================
  // Performs the request and updates the list. Throws Error(message) on failure.
  const deleteAnime = async (animId) => {
    try {
      await api.delete(`/anime/${animId}`);
    } catch (err) {
      console.error("Failed to delete anime:", err);
      throw new Error(err.response?.data?.message || "Failed to delete anime", {
        cause: err,
      });
    }

    setAnimeList((prev) => prev.filter((anime) => anime.anim_id !== animId));
  };

  // Row/card delete: only opens the confirmation dialog.
  const handleDelete = (animId) => {
    const target = animeList.find((anime) => anime.anim_id === animId);
    if (!target) return;
    setDeleteError("");
    setDeleteTarget(target);
  };

  const cancelDelete = () => {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteError("");
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await deleteAnime(deleteTarget.anim_id);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  // Delete from inside the edit modal (the modal shows its own inline confirmation).
  const handleDeleteFromModal = async (animId) => {
    await deleteAnime(animId);
    setEditingAnime(null);
  };

  // =========================
  // UPDATE
  // =========================
  const handleUpdate = async (animId, formData) => {
    try {
      const response = await api.put(`/anime/${animId}`, formData);
      const updatedAnime = response.data.data;

      setAnimeList((prev) =>
        prev.map((anime) =>
          anime.anim_id === updatedAnime.anim_id ? updatedAnime : anime,
        ),
      );

      setEditingAnime(null);
    } catch (err) {
      console.error("Failed to update anime:", err);

      throw new Error(err.response?.data?.message || "Failed to update anime", {
        cause: err,
      });
    }
  };

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return <LoadingPage />;
  }

  // =========================
  // ERROR
  // =========================
  if (error) {
    return <ErrorApiPage error={error} />;
  }

  // =========================
  // FILTER BERDASARKAN STATUS
  // =========================
  const watchingAnime = animeList.filter(
    (anime) => anime.anim_status === "watching",
  );

  const completedAnime = animeList.filter(
    (anime) => anime.anim_status === "completed",
  );

  const planToWatchAnime = animeList.filter(
    (anime) => anime.anim_status === "plan to watch",
  );

  const droppedAnime = animeList.filter(
    (anime) => anime.anim_status === "dropped",
  );

  // =========================
  // EMPTY
  // =========================
  if (animeList.length === 0) {
    return (
      <div className="rounded-xl bg-white p-10 text-center shadow-sm">
        <h2 className="text-xl font-semibold">Your list is empty</h2>

        <p className="mt-2 text-gray-500">Add anime you want to watch.</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-10">
        {/* CURRENTLY WATCHING */}

        {watchingAnime.length > 0 && (
          <AnimeSection title="Currently Watching" count={watchingAnime.length}>
            <div className="space-y-4">
              {watchingAnime.map((anime) => (
                <AnimeCard
                  key={anime.anim_id}
                  anime={anime}
                  onIncrement={handleIncrement}
                  onEdit={() => setEditingAnime(anime)}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </AnimeSection>
        )}

        {/* COMPLETED */}

        {completedAnime.length > 0 && (
          <AnimeSection title="Completed" count={completedAnime.length}>
            <AnimeTable
              animeList={completedAnime}
              onEdit={setEditingAnime}
              onDelete={handleDelete}
            />
          </AnimeSection>
        )}

        {/* PLAN TO WATCH */}

        {planToWatchAnime.length > 0 && (
          <AnimeSection title="Plan to Watch" count={planToWatchAnime.length}>
            <AnimeTable
              animeList={planToWatchAnime}
              onEdit={setEditingAnime}
              onDelete={handleDelete}
            />
          </AnimeSection>
        )}

        {/* DROPPED */}

        {droppedAnime.length > 0 && (
          <AnimeSection title="Dropped" count={droppedAnime.length}>
            <AnimeTable
              animeList={droppedAnime}
              onEdit={setEditingAnime}
              onDelete={handleDelete}
            />
          </AnimeSection>
        )}
      </div>

      {/* EDIT MODAL */}

      {editingAnime && (
        <EditAnimeModal
          anime={editingAnime}
          onClose={() => setEditingAnime(null)}
          onSave={handleUpdate}
          onDelete={handleDeleteFromModal}
        />
      )}

      {/* DELETE CONFIRMATION */}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove anime"
        message={`Remove "${deleteTarget?.anim_title ?? ""}" from your list?`}
        confirmLabel={deleting ? "Removing..." : "Remove"}
        cancelLabel="Cancel"
        danger
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </>
  );
}
export default AnimeList;
