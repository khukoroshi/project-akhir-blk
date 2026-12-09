import { z } from "zod";
import { bodyStrictOptions } from "../../utils/validation.mjs";

const MAX_EXTERNAL_ID = 2147483647;
const EXTERNAL_ID_MESSAGE = `External ID must be a positive whole number up to ${MAX_EXTERNAL_ID}`;

// validate(..., "params") does not replace req.params, so the controller
// converts the string with Number() after this check.
export const externalIdParamSchema = z.strictObject(
  {
    externalId: z
      .string({ error: EXTERNAL_ID_MESSAGE })
      .regex(/^[1-9]\d*$/, EXTERNAL_ID_MESSAGE)
      .refine((value) => Number(value) <= MAX_EXTERNAL_ID, EXTERNAL_ID_MESSAGE),
  },
  bodyStrictOptions,
);

// Body of POST /favorites/characters. Only externalId; the server fills the rest.
export const addFavoriteCharacterSchema = z.strictObject(
  {
    externalId: z
      .number({ error: EXTERNAL_ID_MESSAGE })
      .int(EXTERNAL_ID_MESSAGE)
      .positive(EXTERNAL_ID_MESSAGE)
      .max(MAX_EXTERNAL_ID, EXTERNAL_ID_MESSAGE),
  },
  bodyStrictOptions,
);
