import {
  MAX_FAVORITE_ANIME,
  listFavoriteAnime,
  addFavoriteAnime,
  removeFavoriteAnime,
} from "./favorites.service.mjs";
import {
  MAX_FAVORITE_CHARACTERS,
  listFavoriteCharacters,
  addFavoriteCharacter,
  removeFavoriteCharacter,
} from "./favorites.characters.service.mjs";

export const listMyFavoriteCharacters = async (req, res) => {
  const data = await listFavoriteCharacters(req.user.id);
  res.status(200).json({
    status: "success",
    results: data.length,
    limit: MAX_FAVORITE_CHARACTERS,
    data,
  });
};

export const addFavoriteCharacterHandler = async (req, res) => {
  // req.body is the validated body (externalId is already a number).
  const data = await addFavoriteCharacter(req.user.id, req.body.externalId);
  res.status(200).json({ status: "success", data });
};

export const removeFavoriteCharacterHandler = async (req, res) => {
  const data = await removeFavoriteCharacter(
    req.user.id,
    Number(req.params.externalId),
  );
  res.status(200).json({ status: "success", data });
};

export const listMyFavoriteAnime = async (req, res) => {
  const data = await listFavoriteAnime(req.user.id);
  res.status(200).json({
    status: "success",
    results: data.length,
    limit: MAX_FAVORITE_ANIME,
    data,
  });
};

export const addFavoriteAnimeHandler = async (req, res) => {
  const data = await addFavoriteAnime(
    req.user.id,
    Number(req.params.externalId),
  );
  res.status(200).json({ status: "success", data });
};

export const removeFavoriteAnimeHandler = async (req, res) => {
  const data = await removeFavoriteAnime(
    req.user.id,
    Number(req.params.externalId),
  );
  res.status(200).json({ status: "success", data });
};
