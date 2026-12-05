import AppError from "../../utils/appError.mjs";
import { ensureCatalogEntry } from "../anime/index.mjs";
import Favorite from "./favorites.model.mjs";

export const MAX_FAVORITE_ANIME = 10;

const LIMIT_MESSAGE = `You can have at most ${MAX_FAVORITE_ANIME} favorite anime`;

// Takes a userId so D6 can reuse it for other users (privacy is decided there).
export const listFavoriteAnime = async (userId) => {
  const rows = await Favorite.listByUser(userId);
  return rows.map((row) => ({
    externalId: row.external_id,
    title: row.title,
    imgUrl: row.cover_image ?? null,
    type: row.anim_type,
    totalEpisodes: row.total_episodes,
    favoritedAt: new Date(row.created_at).toISOString(),
  }));
};

export const addFavoriteAnime = async (userId, externalId) => {
  const result = { externalId, isFavorite: true };

  // Already a favorite: no recount, no AniList.
  if (await Favorite.isFavorite(userId, externalId)) return result;

  // Cheap early rejection: no AniList call when the list is already full.
  if ((await Favorite.count(userId)) >= MAX_FAVORITE_ANIME) {
    throw new AppError(LIMIT_MESSAGE, 409);
  }

  // Same function as POST /anime. The network call happens before the
  // transaction, so no lock is held while waiting for AniList.
  const catalog = await ensureCatalogEntry(externalId);

  // The real guard: recount under the user lock.
  const outcome = await Favorite.addWithLimit(
    userId,
    catalog.id,
    MAX_FAVORITE_ANIME,
  );
  if (outcome === "limit") throw new AppError(LIMIT_MESSAGE, 409);

  return result;
};

export const removeFavoriteAnime = async (userId, externalId) => {
  await Favorite.remove(userId, externalId);
  return { externalId, isFavorite: false };
};
