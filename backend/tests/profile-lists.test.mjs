import request from "supertest";
import { describe, expect, it } from "vitest";
import env from "../src/config/env.mjs";
import { createApp } from "../src/app.mjs";
import db from "../src/config/db.mjs";
import { api, createUserAndLogin, withSession } from "./support/helpers.mjs";

const profileUrl = (username) => `/api/users/${encodeURIComponent(username)}`;
const favoritesUrl = (username) => `${profileUrl(username)}/favorites/anime`;
const animeUrl = (username) => `${profileUrl(username)}/anime`;
const PRIVATE_MESSAGE = "This profile is private";

const owner = () =>
  createUserAndLogin({ name: "otaku", email: "otaku@example.com" });
const visitor = () =>
  createUserAndLogin({ name: "penonton", email: "penonton@example.com" });
const follower = () =>
  createUserAndLogin({ name: "pengikut", email: "pengikut@example.com" });

const get = (url, token, app) => {
  const req = (app ? request(app) : api()).get(url);
  return token ? withSession(req, token) : req;
};

const setPrivate = (token, isPrivate = true) =>
  withSession(api().put("/api/users/profile"), token).send({
    displayName: null,
    bio: null,
    isPrivate,
  });

const follow = (token, username) =>
  withSession(api().post(`${profileUrl(username)}/follow`), token);

const expectError = (res, status) => {
  expect(res.status).toBe(status);
  expect(res.body.status).toBe("error");
  expect(typeof res.body.message).toBe("string");
};

let nextExternalId = 5000;
// Inserts straight into the test database; AniList is never called.
const seedCatalog = async ({ title, totalEpisodes = 12, type = "TV" } = {}) => {
  const externalId = nextExternalId++;
  const [result] = await db.query(
    `INSERT INTO anime_catalog
       (source, external_id, title, total_episodes, anim_type, cover_image)
     VALUES ('anilist', ?, ?, ?, ?, ?)`,
    [
      externalId,
      title ?? `Anime ${externalId}`,
      totalEpisodes,
      type,
      `https://img.example.com/${externalId}.jpg`,
    ],
  );
  return { id: result.insertId, externalId };
};

const seedFavorite = async (userId, title) => {
  const catalog = await seedCatalog({ title });
  await db.query(
    "INSERT INTO user_favorite_anime (us_id, anime_id) VALUES (?, ?)",
    [userId, catalog.id],
  );
  return catalog.externalId;
};

const seedListItem = async (userId, item = {}) => {
  const catalog = await seedCatalog({ title: item.title });
  await db.query(
    `INSERT INTO user_anime
       (user_id, anime_id, status, episodes_watched, score, tier, notes, rewatches)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      catalog.id,
      item.status ?? "watching",
      item.eps ?? 0,
      item.score ?? null,
      item.tier ?? null,
      item.notes ?? null,
      item.rewatches ?? 0,
    ],
  );
  return catalog.externalId;
};

describe.each([
  ["GET /users/:username/favorites/anime", favoritesUrl, seedFavorite],
  ["GET /users/:username/anime", animeUrl, (id) => seedListItem(id)],
])("%s: akses dan privasi", (_name, urlOf, seed) => {
  it("200 untuk anonim dan pengguna lain pada profil publik", async () => {
    const o = await owner();
    const v = await visitor();
    await seed(o.user.id);

    const anon = await get(urlOf("otaku"));
    const other = await get(urlOf("otaku"), v.token);

    for (const res of [anon, other]) {
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("success");
      expect(res.body.results).toBe(1);
      expect(res.body.data).toHaveLength(1);
    }
  });

  it("profil privat: 403 untuk anonim, pengguna lain, dan pengikut; 200 untuk pemilik", async () => {
    const o = await owner();
    const v = await visitor();
    const f = await follower();
    await seed(o.user.id);
    await setPrivate(o.token);
    expect((await follow(f.token, "otaku")).status).toBe(200);

    for (const token of [undefined, v.token, f.token]) {
      const res = await get(urlOf("otaku"), token);
      expectError(res, 403);
      expect(res.body.message).toBe(PRIVATE_MESSAGE);
      expect(res.body.data).toBeUndefined();
    }

    const own = await get(urlOf("otaku"), o.token);
    expect(own.status).toBe(200);
    expect(own.body.results).toBe(1);
  });

  it("kembali publik: data terlihat lagi oleh anonim", async () => {
    const o = await owner();
    await seed(o.user.id);
    await setPrivate(o.token);
    expectError(await get(urlOf("otaku")), 403);

    await setPrivate(o.token, false);
    expect((await get(urlOf("otaku"))).status).toBe(200);
  });

  it("404: pengguna tidak ada", async () => {
    const res = await get(urlOf("tidakada"));
    expectError(res, 404);
    expect(res.body.message).toBe("User not found");
  });

  it("400: username kurang dari 3 karakter", async () => {
    expectError(await get(urlOf("ab")), 400);
  });

  it("kosong: results 0 dan data []", async () => {
    await owner();
    const res = await get(urlOf("otaku"));
    expect(res.status).toBe(200);
    expect(res.body.results).toBe(0);
    expect(res.body.data).toEqual([]);
  });

  it("isolasi: tidak memuat data pengguna lain", async () => {
    const o = await owner();
    const v = await visitor();
    const mine = await seed(o.user.id);
    await seed(v.user.id);
    await seed(v.user.id);

    const res = await get(urlOf("otaku"));
    expect(res.body.results).toBe(1);
    expect(res.body.data[0].externalId).toBe(mine);
  });
});

describe("GET /users/:username/favorites/anime: isi", () => {
  it("terbaru dulu, bentuk FavoriteAnime, limit 10", async () => {
    const o = await owner();
    const first = await seedFavorite(o.user.id, "Pertama");
    const second = await seedFavorite(o.user.id, "Kedua");
    const third = await seedFavorite(o.user.id, "Ketiga");

    const res = await get(favoritesUrl("otaku"));

    expect(res.body.limit).toBe(10);
    expect(res.body.data.map((item) => item.externalId)).toEqual([
      third,
      second,
      first,
    ]);
    const item = res.body.data[2];
    expect(Object.keys(item).sort()).toEqual([
      "externalId",
      "favoritedAt",
      "imgUrl",
      "title",
      "totalEpisodes",
      "type",
    ]);
    expect(item).toMatchObject({
      title: "Pertama",
      type: "TV",
      totalEpisodes: 12,
    });
    expect(new Date(item.favoritedAt).toISOString()).toBe(item.favoritedAt);
    expect(JSON.stringify(res.body)).not.toMatch(/us_id|"email"|password/i);
  });
});

describe("GET /users/:username/anime: isi", () => {
  it("bentuk camelCase, tanpa catatan, anim_id, us_id, atau email", async () => {
    const o = await owner();
    await seedListItem(o.user.id, {
      title: "Frieren",
      status: "completed",
      eps: 12,
      score: 9.5,
      tier: "S",
      notes: "catatan rahasia",
      rewatches: 2,
    });

    const res = await get(animeUrl("otaku"));

    expect(res.status).toBe(200);
    expect(res.body.results).toBe(1);
    const item = res.body.data[0];
    expect(Object.keys(item).sort()).toEqual([
      "addedAt",
      "episodesWatched",
      "externalId",
      "imgUrl",
      "rewatches",
      "score",
      "status",
      "tier",
      "title",
      "totalEpisodes",
      "type",
    ]);
    expect(item).toMatchObject({
      title: "Frieren",
      type: "TV",
      totalEpisodes: 12,
      status: "completed",
      episodesWatched: 12,
      score: 9.5,
      tier: "S",
      rewatches: 2,
    });
    expect(item.imgUrl).toContain("https://img.example.com/");
    expect(new Date(item.addedAt).toISOString()).toBe(item.addedAt);

    const raw = JSON.stringify(res.body);
    expect(raw).not.toContain("catatan rahasia");
    expect(raw).not.toContain(o.user.email);
    expect(raw).not.toMatch(/anim_id|us_id|"email"|password|notes/i);
  });

  it("tanpa skor dan tier: keduanya null", async () => {
    const o = await owner();
    await seedListItem(o.user.id);
    const [item] = (await get(animeUrl("otaku"))).body.data;
    expect(item.score).toBeNull();
    expect(item.tier).toBeNull();
    expect(item.rewatches).toBe(0);
  });

  it("urutan sama dengan GET /anime milik sendiri (baris terbaru dulu)", async () => {
    const o = await owner();
    await seedListItem(o.user.id, { title: "A" });
    await seedListItem(o.user.id, { title: "B" });
    await seedListItem(o.user.id, { title: "C" });

    const publicRes = await get(animeUrl("otaku"));
    const ownRes = await withSession(api().get("/api/anime"), o.token);

    const publicTitles = publicRes.body.data.map((item) => item.title);
    expect(publicTitles).toEqual(["C", "B", "A"]);
    expect(ownRes.body.data.map((item) => item.anim_title)).toEqual(
      publicTitles,
    );
  });
});

describe("daftar profil publik: pembatas laju", () => {
  // A fresh app has its own limiter memory, so state never leaks between tests.
  const limitedApp = () =>
    createApp({
      rateLimit: {
        enabled: true,
        limits: {
          ...env.rateLimit.limits,
          userLists: { limit: 2, windowMs: 60 * 1000 },
        },
      },
    });

  it("429 pada permintaan ke-3; kedua endpoint dihitung bersama", async () => {
    const app = limitedApp();
    await owner();

    expect((await get(favoritesUrl("otaku"), undefined, app)).status).toBe(200);
    expect((await get(animeUrl("otaku"), undefined, app)).status).toBe(200);

    const blocked = await get(favoritesUrl("otaku"), undefined, app);
    expectError(blocked, 429);
    expect(blocked.body.message).toContain("profile list requests");
    expect(Number(blocked.headers["retry-after"])).toBeGreaterThan(0);

    expectError(await get(animeUrl("otaku"), undefined, app), 429);
  });
});
