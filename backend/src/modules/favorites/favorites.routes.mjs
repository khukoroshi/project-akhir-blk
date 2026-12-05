import { Router } from "express";
import { protect } from "../../middlewares/auth.middleware.mjs";
import { validate } from "../../middlewares/validate.middleware.mjs";
import { externalIdParamSchema } from "./favorites.validator.mjs";
import {
  listMyFavoriteAnime,
  addFavoriteAnimeHandler,
  removeFavoriteAnimeHandler,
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

  return router;
};
