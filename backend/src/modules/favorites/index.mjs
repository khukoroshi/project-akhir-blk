// Public surface of the favorites module. Other code must import only from here.
export { createFavoritesRoutes } from "./favorites.routes.mjs";
export { listFavoriteAnime, MAX_FAVORITE_ANIME } from "./favorites.service.mjs";
export {
  listFavoriteCharacters,
  MAX_FAVORITE_CHARACTERS,
} from "./favorites.characters.service.mjs";
