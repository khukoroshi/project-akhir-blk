import api from "../../services/api";

export async function getProfile(username, { signal } = {}) {
  const response = await api.get(`/users/${encodeURIComponent(username)}`, {
    signal,
  });

  return response.data.data;
}

export async function updateProfile({ displayName, bio, isPrivate, accent }) {
  const response = await api.put("/users/profile", {
    displayName,
    bio,
    isPrivate,
    accent,
  });

  return response.data.data;
}

export async function followUser(username) {
  const response = await api.post(
    `/users/${encodeURIComponent(username)}/follow`,
  );

  return response.data.data;
}

export async function unfollowUser(username) {
  const response = await api.delete(
    `/users/${encodeURIComponent(username)}/follow`,
  );

  return response.data.data;
}

export async function getProfileFavoriteAnime(username, { signal } = {}) {
  const response = await api.get(
    `/users/${encodeURIComponent(username)}/favorites/anime`,
    { signal },
  );
  const body = response.data;

  return {
    items: Array.isArray(body.data) ? body.data : [],
    limit: Number.isFinite(body.limit) ? body.limit : 10,
  };
}

export async function getProfileFavoriteCharacters(username, { signal } = {}) {
  const response = await api.get(
    `/users/${encodeURIComponent(username)}/favorites/characters`,
    { signal },
  );
  const body = response.data;

  return {
    items: Array.isArray(body.data) ? body.data : [],
    limit: Number.isFinite(body.limit) ? body.limit : 20,
  };
}
