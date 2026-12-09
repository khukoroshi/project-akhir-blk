import { Router } from "express";
import { protect } from "../../middlewares/auth.middleware.mjs";
import { validate } from "../../middlewares/validate.middleware.mjs";
import {
  externalIdParamSchema,
  addFavoriteCharacterSchema,
} from "./favorites.validator.mjs";
import {
  listMyFavoriteAnime,
  addFavoriteAnimeHandler,
  removeFavoriteAnimeHandler,
  listMyFavoriteCharacters,
  addFavoriteCharacterHandler,
  removeFavoriteCharacterHandler,
} from "./favorites.controller.mjs";

// Factory because the per-user limiter is injected from app.mjs.
export const createFavoritesRoutes = (limiters) => {
  const router = Router();

  router.get("/anime", protect, listMyFavoriteAnime);

  // PUT and DELETE share ONE limiter instance, so they count together.
  router.put(
    "/anime/:externalId",
    protect,
    limiters.favorite,
    validate(externalIdParamSchema, "params"),
    addFavoriteAnimeHandler,
  );

  router.delete(
    "/anime/:externalId",
    protect,
    limiters.favorite,
    validate(externalIdParamSchema, "params"),
    removeFavoriteAnimeHandler,
  );

  router.get("/characters", protect, listMyFavoriteCharacters);

  // POST and DELETE share ONE limiter instance, so they count together.
  router.post(
    "/characters",
    protect,
    limiters.favoriteCharacter,
    validate(addFavoriteCharacterSchema),
    addFavoriteCharacterHandler,
  );

  router.delete(
    "/characters/:externalId",
    protect,
    limiters.favoriteCharacter,
    validate(externalIdParamSchema, "params"),
    removeFavoriteCharacterHandler,
  );

  return router;
};
