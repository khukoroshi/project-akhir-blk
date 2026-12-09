import { vi } from "vitest";
import { clearCacheForTests } from "../../src/integrations/anilist/index.mjs";

export const makeMedia = (id, overrides = {}) => ({
  id,
  title: {
    romaji: `Romaji ${id}`,
    english: `Anime ${id}`,
    native: `Native ${id}`,
  },
  description: null,
  episodes: 12,
  duration: 24,
  format: "TV",
  status: "FINISHED",
  averageScore: 80,
  genres: [],
  coverImage: {
    large: `https://img.example.com/${id}-large.jpg`,
    extraLarge: `https://img.example.com/${id}-xl.jpg`,
  },
  bannerImage: null,
  startDate: { year: 2020, month: 1, day: 1 },
  endDate: { year: 2020, month: 3, day: 1 },
  ...overrides,
});

export const makeCharacter = (id, overrides = {}) => ({
  id,
  name: { full: `Character ${id}`, native: `キャラ ${id}` },
  image: { large: `https://img.example.com/c${id}.jpg` },
  ...overrides,
});

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

// Stubs global fetch for AniList detail and character queries and clears the cache.
// anilist.set(id, media | "down" | "not-found") changes the anime answer;
// anilist.setCharacter(id, character | "down" | "not-found" | "rate-limited")
// does the same for Character(id). calls / characterCalls list every id that
// was requested (cache hits do not count).
export const stubAniListDetail = () => {
  clearCacheForTests();
  const registry = new Map();
  const characterRegistry = new Map();
  const calls = [];
  const characterCalls = [];

  const fetchMock = vi.fn(async (_url, init) => {
    const { query, variables } = JSON.parse(init.body);
    const id = variables?.id;
    if (!Number.isInteger(id)) {
      throw new Error("Stub only supports the AniList detail queries");
    }

    if (typeof query === "string" && query.includes("Character(")) {
      characterCalls.push(id);
      const entry = characterRegistry.has(id)
        ? characterRegistry.get(id)
        : makeCharacter(id);
      if (entry === "down") throw new TypeError("fetch failed");
      if (entry === "not-found") {
        return json({ errors: [{ message: "Not Found." }] }, 404);
      }
      if (entry === "rate-limited") {
        return new Response(
          JSON.stringify({ errors: [{ message: "Too Many Requests." }] }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": "30",
            },
          },
        );
      }
      return json({ data: { Character: entry } });
    }

    calls.push(id);
    const entry = registry.has(id) ? registry.get(id) : makeMedia(id);
    if (entry === "down") throw new TypeError("fetch failed");
    if (entry === "not-found") {
      return json({ errors: [{ message: "Not Found." }] }, 404);
    }
    return json({ data: { Media: entry } });
  });

  vi.stubGlobal("fetch", fetchMock);

  return {
    calls,
    characterCalls,
    set: (id, entry) => registry.set(id, entry),
    setCharacter: (id, entry) => characterRegistry.set(id, entry),
    clearCache: clearCacheForTests,
  };
};
