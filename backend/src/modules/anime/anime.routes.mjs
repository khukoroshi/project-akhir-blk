import express from "express";

import {
  searchAnime,
  getDetail,
  getFeatured,
  getCharacters,
} from "./anime.controller.mjs";
import {
  catalogQuerySchema,
  featuredQuerySchema,
  animeIdParamsSchema,
  charactersQuerySchema,
} from "./anime.validator.mjs";
import { validate } from "../../middlewares/validate.middleware.mjs";

const router = express.Router();

router.get("/anime", validate(catalogQuerySchema, "query"), searchAnime);
// Must stay above "/anime/:id", otherwise "featured" would be read as an id.
router.get(
  "/anime/featured",
  validate(featuredQuerySchema, "query"),
  getFeatured,
);
router.get("/anime/:id", getDetail);
router.get(
  "/anime/:id/characters",
  validate(animeIdParamsSchema, "params"),
  validate(charactersQuerySchema, "query"),
  getCharacters,
);

export default router;
