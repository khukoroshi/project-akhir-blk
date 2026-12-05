// Public surface of the favorites module. Other code must import only from here.
export { createFavoritesRoutes } from "./favorites.routes.mjs";
export { listFavoriteAnime, MAX_FAVORITE_ANIME } from "./favorites.service.mjs";
