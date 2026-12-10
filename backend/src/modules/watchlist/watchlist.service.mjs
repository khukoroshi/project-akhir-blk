import Anime from "./watchlist.model.mjs";

const STATUSES = ["watching", "completed", "dropped", "plan to watch"];
const SCORE_KEYS = Array.from({ length: 10 }, (_, i) => String(i + 1));

export const getUserStats = async (userId) => {
  const { statusRows, scoreRows, mean } = await Anime.getStatsByUser(userId);

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  let total = 0;
  let episodesWatched = 0;
  for (const row of statusRows) {
    total += Number(row.total);
    episodesWatched += Number(row.episodes);
    if (Object.hasOwn(byStatus, row.status)) {
      byStatus[row.status] = Number(row.total);
    }
  }

  // Key = integer part of the score (8.5 -> "8"). Always 10 keys.
  const scoreDistribution = Object.fromEntries(SCORE_KEYS.map((k) => [k, 0]));
  for (const row of scoreRows) {
    const key = String(Math.floor(Number(row.bucket)));
    if (Object.hasOwn(scoreDistribution, key)) {
      scoreDistribution[key] = Number(row.total);
    }
  }

  return {
    total,
    byStatus,
    episodesWatched,
    meanScore: mean === null ? null : Number(mean),
    scoreDistribution,
  };
};

// Public shape (camelCase). No notes, anim_id, us_id, or email.
// The caller (users module) decides WHO may see this; privacy is not checked here.
// Returns { data, total }. total = all entries of the user, not data.length.
export const listAnimeByUser = async (userId, { limit } = {}) => {
  const { rows, total } = await Anime.getPublicListByUser(userId, { limit });
  const data = rows.map((row) => ({
    externalId: row.external_id,
    title: row.title,
    imgUrl: row.cover_image ?? null,
    type: row.anim_type,
    totalEpisodes: row.total_episodes,
    status: row.status,
    episodesWatched: row.episodes_watched,
    score: row.score === null ? null : Number(row.score),
    tier: row.tier ?? null,
    rewatches: row.rewatches,
    addedAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  }));
  return { data, total };
};
