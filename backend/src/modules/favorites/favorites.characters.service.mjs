import AppError from "../../utils/appError.mjs";
import { ensureCharacterEntry } from "../anime/index.mjs";
import FavoriteCharacter from "./favorites.characters.model.mjs";

export const MAX_FAVORITE_CHARACTERS = 20;

const LIMIT_MESSAGE = `You can have at most ${MAX_FAVORITE_CHARACTERS} favorite characters`;

// Takes a userId so the public endpoint can reuse it (privacy is decided there).
export const listFavoriteCharacters = async (userId) => {
  const rows = await FavoriteCharacter.listByUser(userId);
  return rows.map((row) => ({
    externalId: row.external_id,
    name: { full: row.name_full, native: row.name_native ?? null },
    image: row.image_url ? { large: row.image_url } : null,
    favoritedAt: new Date(row.created_at).toISOString(),
  }));
};

export const addFavoriteCharacter = async (userId, externalId) => {
  const result = { externalId, isFavorite: true };

  // Already a favorite: no recount, no AniList.
  if (await FavoriteCharacter.isFavorite(userId, externalId)) return result;

  // Cheap early rejection: no AniList call when the list is already full.
  if ((await FavoriteCharacter.count(userId)) >= MAX_FAVORITE_CHARACTERS) {
    throw new AppError(LIMIT_MESSAGE, 409);
  }

  // Network call happens before the transaction (no lock held meanwhile).
  const entry = await ensureCharacterEntry(externalId);

  // The real guard: recount under the user lock.
  const outcome = await FavoriteCharacter.addWithLimit(
    userId,
    entry.id,
    MAX_FAVORITE_CHARACTERS,
  );
  if (outcome === "limit") throw new AppError(LIMIT_MESSAGE, 409);

  return result;
};

export const removeFavoriteCharacter = async (userId, externalId) => {
  await FavoriteCharacter.remove(userId, externalId);
  return { externalId, isFavorite: false };
};
