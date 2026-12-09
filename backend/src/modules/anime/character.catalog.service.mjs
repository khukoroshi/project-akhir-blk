import db from "../../config/db.mjs";
import { getCharacterById } from "../../integrations/anilist/index.mjs";

const NAME_MAX = 255;
const IMAGE_MAX = 500;

// Name rule: full, then native, then "Unknown". Native is kept as its own column.
export const toCharacterRow = (character) => ({
  nameFull: (character.name?.full || character.name?.native || "Unknown").slice(
    0,
    NAME_MAX,
  ),
  nameNative: character.name?.native
    ? character.name.native.slice(0, NAME_MAX)
    : null,
  imageUrl:
    character.image?.large && character.image.large.length <= IMAGE_MAX
      ? character.image.large
      : null,
});

const findCharacterRow = async (externalId) => {
  const [rows] = await db.execute(
    "SELECT id, external_id FROM character_catalog WHERE external_id = ?",
    [externalId],
  );
  return rows[0] ?? null;
};

// Returns { id, external_id }. AniList is called ONLY when the character is
// not in the catalog yet. Existing rows are never refreshed (out of scope).
// The network call is made outside any DB transaction.
export const ensureCharacterEntry = async (externalId) => {
  const existing = await findCharacterRow(externalId);
  if (existing) return existing;

  const character = await getCharacterById(externalId); // 404/429/502/504 pass through
  const row = toCharacterRow(character);

  // Two users adding the same new character at once are both safe:
  // the duplicate insert changes nothing.
  await db.execute(
    `INSERT INTO character_catalog
       (external_id, name_full, name_native, image_url, synced_at)
     VALUES (?, ?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE external_id = external_id`,
    [externalId, row.nameFull, row.nameNative, row.imageUrl],
  );

  return await findCharacterRow(externalId);
};
