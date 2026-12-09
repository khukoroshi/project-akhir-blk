import {
  getProfile,
  updateOwnProfile,
  followUser,
  unfollowUser,
  getUserFavorites,
  getUserAnimeList,
  getUserFavoriteCharacters,
} from "./users.service.mjs";

export const getUserProfile = async (req, res) => {
  const data = await getProfile(req.params.username.trim(), req.user?.id);
  res.status(200).json({ status: "success", data });
};

export const updateMyProfile = async (req, res) => {
  const data = await updateOwnProfile(req.user.id, req.body);
  res.status(200).json({ status: "success", data });
};

export const followUserHandler = async (req, res) => {
  const data = await followUser(req.user.id, req.params.username.trim());
  res.status(200).json({ status: "success", data });
};

export const unfollowUserHandler = async (req, res) => {
  const data = await unfollowUser(req.user.id, req.params.username.trim());
  res.status(200).json({ status: "success", data });
};

export const getUserFavoritesHandler = async (req, res) => {
  const { data, limit } = await getUserFavorites(
    req.params.username.trim(),
    req.user?.id,
  );
  res
    .status(200)
    .json({ status: "success", results: data.length, limit, data });
};

export const getUserAnimeListHandler = async (req, res) => {
  const data = await getUserAnimeList(req.params.username.trim(), req.user?.id);
  res.status(200).json({ status: "success", results: data.length, data });
};

export const getUserFavoriteCharactersHandler = async (req, res) => {
  const { data, limit } = await getUserFavoriteCharacters(
    req.params.username.trim(),
    req.user?.id,
  );
  res
    .status(200)
    .json({ status: "success", results: data.length, limit, data });
};
