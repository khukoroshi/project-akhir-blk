import {
  MAX_FAVORITE_ANIME,
  listFavoriteAnime,
  addFavoriteAnime,
  removeFavoriteAnime,
} from "./favorites.service.mjs";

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
