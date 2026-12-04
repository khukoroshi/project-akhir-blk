import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../services/api";

import AnimeCard from "./AnimeCard";
import EditAnimeModal from "./EditAnimeModal";
import Button from "../../common/Button";
import Card from "../../common/Card";
import ConfirmDialog from "../../common/ConfirmDialog";
import ErrorApiPage from "../../common/ErrorApiPage";

import MyListCardRow from "../../../features/watchlist/MyListCardRow";
import MyListControls from "../../../features/watchlist/MyListControls";
import MyListSkeleton from "../../../features/watchlist/MyListSkeleton";
import MyListTable from "../../../features/watchlist/MyListTable";
import useMyListView, {
  STATUS_FILTERS,
} from "../../../features/watchlist/useMyListView";
import { sortAnime } from "../../../features/watchlist/sortAnime";

function AnimeList() {
  const [animeList, setAnimeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingAnime, setEditingAnime] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const view = useMyListView();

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
  // LOADING / ERROR
  // =========================
  if (loading) {
    return (
      <div className="space-y-8">
        <PageHeader count={null} />
        <MyListSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <PageHeader count={null} />
        <ErrorApiPage error={error} />
      </div>
    );
  }

  // =========================
  // DERIVED VIEW DATA
  // =========================
  const watchingAnime = animeList.filter(
    (anime) => anime.anim_status === "watching",
  );

  const counts = Object.fromEntries(
    STATUS_FILTERS.map((filter) => [
      filter.value,
      filter.apiStatus
        ? animeList.filter((anime) => anime.anim_status === filter.apiStatus)
            .length
        : animeList.length,
    ]),
  );

  const activeFilter = STATUS_FILTERS.find(
    (filter) => filter.value === view.status,
  );
  const filteredAnime = activeFilter.apiStatus
    ? animeList.filter((anime) => anime.anim_status === activeFilter.apiStatus)
    : animeList;
  const visibleAnime = sortAnime(filteredAnime, view.sort, view.dir);

  // =========================
  // EMPTY
  // =========================
  if (animeList.length === 0) {
    return (
      <div className="space-y-8">
        <PageHeader count={0} />
        <Card className="p-10 text-center">
          <h2 className="text-xl font-semibold text-fg">Your list is empty</h2>
          <p className="mt-2 text-muted">Add anime you want to watch.</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-sm font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Browse anime
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-10">
        <PageHeader count={animeList.length} />

        {/* CURRENTLY WATCHING */}
        {watchingAnime.length > 0 && (
          <section aria-labelledby="mylist-watching-heading">
            <SectionHeader
              id="mylist-watching-heading"
              title="Currently Watching"
              count={watchingAnime.length}
            />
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
          </section>
        )}

        {/* ALL STATUSES */}
        <section aria-labelledby="mylist-table-heading">
          <SectionHeader
            id="mylist-table-heading"
            title={activeFilter.heading}
            count={filteredAnime.length}
          >
            <MyListControls
              status={view.status}
              counts={counts}
              onStatusChange={view.setStatus}
              sort={view.sort}
              dir={view.dir}
              onSortChange={view.setSort}
              onToggleDir={view.toggleDir}
            />
          </SectionHeader>

          {filteredAnime.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="font-semibold text-fg">No anime with this status</p>
              <Button
                variant="secondary"
                className="mt-4"
                onClick={() => view.setStatus("all")}
              >
                Show all
              </Button>
            </Card>
          ) : (
            <>
              <MyListTable
                animeList={visibleAnime}
                sort={view.sort}
                dir={view.dir}
                onSort={view.toggleSort}
                onEdit={setEditingAnime}
                onDelete={handleDelete}
              />

              <ul className="space-y-3 lg:hidden">
                {visibleAnime.map((anime) => (
                  <MyListCardRow
                    key={anime.anim_id}
                    anime={anime}
                    onEdit={setEditingAnime}
                    onDelete={handleDelete}
                  />
                ))}
              </ul>
            </>
          )}
        </section>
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

function PageHeader({ count }) {
  return (
    <header>
      <h1 className="text-3xl font-bold tracking-tight text-fg">My List</h1>
      {count !== null && (
        <p className="mt-1 text-sm text-muted">{count} anime</p>
      )}
    </header>
  );
}

function SectionHeader({ id, title, count, children }) {
  return (
    <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h2 id={id} className="text-2xl font-bold text-fg">
          {title}
        </h2>
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          {count} anime
        </p>
      </div>
      {children}
    </div>
  );
}
export default AnimeList;
