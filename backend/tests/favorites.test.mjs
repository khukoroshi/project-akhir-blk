import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import env from "../src/config/env.mjs";
import { createApp } from "../src/app.mjs";
import db from "../src/config/db.mjs";
import { api, createUserAndLogin, withSession } from "./support/helpers.mjs";
import { stubAniListDetail } from "./support/anilist.mjs";

const LIST_URL = "/api/favorites/anime";
const favUrl = (id) => `${LIST_URL}/${id}`;
const LIMIT_MESSAGE = "You can have at most 10 favorite anime";

const alice = () =>
  createUserAndLogin({ name: "alice", email: "alice@example.com" });
const bob = () => createUserAndLogin({ name: "bob", email: "bob@example.com" });

const put = (token, id, app) =>
  withSession((app ? request(app) : api()).put(favUrl(id)), token);
const del = (token, id, app) =>
  withSession((app ? request(app) : api()).delete(favUrl(id)), token);
const list = (token) => withSession(api().get(LIST_URL), token);

const countRows = async (userId) => {
  const [[{ total }]] = userId
    ? await db.query(
        "SELECT COUNT(*) AS total FROM user_favorite_anime WHERE us_id = ?",
        [userId],
      )
    : await db.query("SELECT COUNT(*) AS total FROM user_favorite_anime");
  return total;
};

const expectError = (res, status) => {
  expect(res.status).toBe(status);
  expect(res.body.status).toBe("error");
  expect(typeof res.body.message).toBe("string");
};

// Sequential on purpose: the order of insertion matters for some tests.
const fillFavorites = async (token, ids) => {
  for (const id of ids) {
    expect((await put(token, id)).status).toBe(200);
  }
};

const range = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

let anilist;
beforeEach(() => {
  anilist = stubAniListDetail();
});

describe("autentikasi dan CSRF", () => {
  it("401: GET, PUT, DELETE tanpa cookie", async () => {
    expectError(await api().get(LIST_URL), 401);
    expectError(await api().put(favUrl(1535)), 401);
    expectError(await api().delete(favUrl(1535)), 401);
  });

  it("403: PUT dan DELETE tanpa header CSRF", async () => {
    const a = await alice();

    const putRes = await withSession(api().put(favUrl(1535)), a.token, {
      csrf: false,
    });
    expectError(putRes, 403);
    expect(await countRows()).toBe(0);

    await put(a.token, 1535);
    const delRes = await withSession(api().delete(favUrl(1535)), a.token, {
      csrf: false,
    });
    expectError(delRes, 403);
    expect(await countRows()).toBe(1);
  });
});

describe("PUT /api/favorites/anime/:externalId", () => {
  it("200: menambah favorit", async () => {
    const a = await alice();

    const res = await put(a.token, 1535);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(res.body.data).toEqual({ externalId: 1535, isFavorite: true });
    expect(await countRows(a.user.id)).toBe(1);
  });

  it("idempotent: dua kali tetap satu baris, 200, AniList sekali", async () => {
    const a = await alice();

    expect((await put(a.token, 1535)).status).toBe(200);
    const second = await put(a.token, 1535);

    expect(second.status).toBe(200);
    expect(second.body.data).toEqual({ externalId: 1535, isFavorite: true });
    expect(await countRows()).toBe(1);
    expect(anilist.calls).toEqual([1535]);
  });

  it("anime baru: memanggil AniList sekali dan mengisi katalog", async () => {
    const a = await alice();

    expect((await put(a.token, 1535)).status).toBe(200);

    expect(anilist.calls).toEqual([1535]);
    const [rows] = await db.query(
      "SELECT title, source FROM anime_catalog WHERE external_id = 1535",
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual({ title: "Romaji 1535", source: "anilist" });
  });

  it("katalog sudah ada dan segar: tidak memanggil AniList", async () => {
    const a = await alice();
    await db.query(
      `INSERT INTO anime_catalog
         (external_id, source, title, total_episodes, anim_type, synced_at)
       VALUES (777, 'anilist', 'Seeded', 12, 'TV', NOW())`,
    );

    const res = await put(a.token, 777);

    expect(res.status).toBe(200);
    expect(anilist.calls).toEqual([]);
    expect(await countRows(a.user.id)).toBe(1);
  });

  it.each(["abc", "0", "-5", "1.5", "007", "2147483648", "9".repeat(30)])(
    "400: externalId tidak valid (%s), tanpa AniList",
    async (bad) => {
      const a = await alice();

      const res = await put(a.token, bad);

      expectError(res, 400);
      expect(anilist.calls).toEqual([]);
      expect(await countRows()).toBe(0);
    },
  );

  it("batas atas 2147483647 diterima", async () => {
    const a = await alice();
    expect((await put(a.token, 2147483647)).status).toBe(200);
  });

  it("404: anime tidak ada di AniList dan katalog kosong", async () => {
    const a = await alice();
    anilist.set(999, "not-found");

    expectError(await put(a.token, 999), 404);
    expect(await countRows()).toBe(0);
  });

  it("502: AniList tidak bisa dihubungi dan katalog kosong", async () => {
    const a = await alice();
    anilist.set(1535, "down");

    expectError(await put(a.token, 1535), 502);
    expect(await countRows()).toBe(0);
  });

  it("504: AniList timeout dan katalog kosong", async () => {
    const a = await alice();
    // Assumption: the client maps TimeoutError to 504. If catalog.test.mjs
    // simulates timeouts differently, copy that approach here.
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new DOMException("The operation timed out.", "TimeoutError");
      }),
    );

    expectError(await put(a.token, 1535), 504);
    expect(await countRows()).toBe(0);
  });
});

describe("DELETE /api/favorites/anime/:externalId", () => {
  it("200: menghapus favorit, tanpa AniList", async () => {
    const a = await alice();
    await put(a.token, 1535);
    const callsBefore = anilist.calls.length;

    const res = await del(a.token, 1535);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ externalId: 1535, isFavorite: false });
    expect(await countRows()).toBe(0);
    expect(anilist.calls).toHaveLength(callsBefore);
  });

  it("idempotent: ulang dan saat bukan favorit tetap 200", async () => {
    const a = await alice();
    await put(a.token, 1535);

    expect((await del(a.token, 1535)).status).toBe(200);
    const again = await del(a.token, 1535);
    expect(again.status).toBe(200);
    expect(again.body.data.isFavorite).toBe(false);

    const never = await del(a.token, 424242);
    expect(never.status).toBe(200);
    expect(anilist.calls).toEqual([1535]);
  });

  it("400: externalId tidak valid", async () => {
    const a = await alice();
    expectError(await del(a.token, "abc"), 400);
    expectError(await del(a.token, "2147483648"), 400);
  });
});

describe("GET /api/favorites/anime", () => {
  it("kosong: results 0, limit 10, data []", async () => {
    const a = await alice();

    const res = await list(a.token);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(res.body.results).toBe(0);
    expect(res.body.limit).toBe(10);
    expect(res.body.data).toEqual([]);
  });

  it("terbaru dulu, memuat limit 10 dan bentuk item yang benar", async () => {
    const a = await alice();
    await fillFavorites(a.token, [1, 2, 3]);

    const res = await list(a.token);

    expect(res.status).toBe(200);
    expect(res.body.results).toBe(3);
    expect(res.body.limit).toBe(10);
    expect(res.body.data.map((item) => item.externalId)).toEqual([3, 2, 1]);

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
      externalId: 1,
      title: "Romaji 1",
      imgUrl: "https://img.example.com/1-large.jpg",
      type: "TV",
      totalEpisodes: 12,
    });
    expect(new Date(item.favoritedAt).toISOString()).toBe(item.favoritedAt);
  });

  it("isolasi antar user", async () => {
    const a = await alice();
    const b = await bob();
    await put(a.token, 1535);

    expect((await list(b.token)).body.data).toEqual([]);

    // Bob's DELETE never touches Alice's row.
    expect((await del(b.token, 1535)).status).toBe(200);
    expect((await list(a.token)).body.results).toBe(1);

    // Bob can favorite the same anime independently.
    expect((await put(b.token, 1535)).status).toBe(200);
    expect(await countRows()).toBe(2);
  });
});

describe("independen dari watchlist", () => {
  const addToWatchlist = (token, externalId) =>
    withSession(api().post("/api/anime"), token).send({ externalId });

  it("menghapus anime dari watchlist tidak menghapus favorit", async () => {
    const a = await alice();
    await put(a.token, 1535);
    const added = await addToWatchlist(a.token, 1535);
    expect(added.status).toBe(201);

    const removed = await withSession(
      api().delete(`/api/anime/${added.body.data.anim_id}`),
      a.token,
    );
    expect(removed.status).toBe(200);

    const res = await list(a.token);
    expect(res.body.data.map((item) => item.externalId)).toEqual([1535]);
  });

  it("menghapus favorit tidak menghapus anime dari watchlist", async () => {
    const a = await alice();
    await put(a.token, 1535);
    expect((await addToWatchlist(a.token, 1535)).status).toBe(201);

    expect((await del(a.token, 1535)).status).toBe(200);

    const watchlist = await withSession(api().get("/api/anime"), a.token);
    expect(watchlist.body.results).toBe(1);
    expect(watchlist.body.data[0].external_id).toBe(1535);
  });
});

describe("batas 10 favorit", () => {
  it("PUT ke-11 (anime baru): 409 dan AniList tidak dipanggil", async () => {
    const a = await alice();
    await fillFavorites(a.token, range(1, 10));
    const callsBefore = anilist.calls.length;

    const res = await put(a.token, 11);

    expectError(res, 409);
    expect(res.body.message).toBe(LIMIT_MESSAGE);
    expect(anilist.calls).toHaveLength(callsBefore);
    expect(anilist.calls).not.toContain(11);
    expect(await countRows(a.user.id)).toBe(10);
  });

  it("PUT anime yang sudah favorit saat sudah 10: tetap 200", async () => {
    const a = await alice();
    await fillFavorites(a.token, range(1, 10));
    const callsBefore = anilist.calls.length;

    const res = await put(a.token, 3);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ externalId: 3, isFavorite: true });
    expect(anilist.calls).toHaveLength(callsBefore);
    expect(await countRows(a.user.id)).toBe(10);
  });

  it("setelah DELETE satu, PUT baru berhasil", async () => {
    const a = await alice();
    await fillFavorites(a.token, range(1, 10));
    expectError(await put(a.token, 11), 409);

    expect((await del(a.token, 5)).status).toBe(200);
    expect((await put(a.token, 11)).status).toBe(200);
    expect(await countRows(a.user.id)).toBe(10);
  });

  it("batas berlaku per user", async () => {
    const a = await alice();
    const b = await bob();
    await fillFavorites(a.token, range(1, 10));

    expectError(await put(a.token, 11), 409);
    expect((await put(b.token, 11)).status).toBe(200);
    expect(await countRows(b.user.id)).toBe(1);
  });

  it("serentak: 11 PUT paralel ke 11 anime berbeda = tepat 10 sukses dan 1 409", async () => {
    const a = await alice();

    const results = await Promise.all(
      range(101, 111).map((id) => put(a.token, id)),
    );

    const statuses = results.map((res) => res.status).sort();
    expect(statuses.filter((s) => s === 200)).toHaveLength(10);
    expect(statuses.filter((s) => s === 409)).toHaveLength(1);
    expect(await countRows(a.user.id)).toBe(10);

    const rejected = results.find((res) => res.status === 409);
    expect(rejected.body.message).toBe(LIMIT_MESSAGE);
  });

  it("serentak: 5 PUT paralel ke anime yang sama = semua 200, satu baris", async () => {
    const a = await alice();

    const results = await Promise.all(
      Array.from({ length: 5 }, () => put(a.token, 1535)),
    );

    results.forEach((res) => expect(res.status).toBe(200));
    expect(await countRows(a.user.id)).toBe(1);
  });
});

describe("favorit: pembatas laju", () => {
  // A fresh app has its own limiter memory, so state never leaks between tests.
  const limitedApp = () =>
    createApp({
      rateLimit: {
        enabled: true,
        limits: {
          ...env.rateLimit.limits,
          favorite: { limit: 2, windowMs: 15 * 60 * 1000 },
        },
      },
    });

  it("429 pada permintaan ke-3 (PUT + DELETE dihitung bersama), per user", async () => {
    const app = limitedApp();
    const a = await alice();
    const b = await bob();

    expect((await put(a.token, 1535, app)).status).toBe(200);
    expect((await del(a.token, 1535, app)).status).toBe(200);

    const blocked = await put(a.token, 1535, app);
    expectError(blocked, 429);
    expect(blocked.body.message).toContain("favorite requests");
    expect(Number(blocked.headers["retry-after"])).toBeGreaterThan(0);

    // A different user is not locked out.
    expect((await put(b.token, 1535, app)).status).toBe(200);
  });

  it("GET tidak dihitung oleh pembatas favorit", async () => {
    const app = limitedApp();
    const a = await alice();

    for (let i = 0; i < 4; i += 1) {
      const res = await withSession(request(app).get(LIST_URL), a.token);
      expect(res.status).toBe(200);
    }
  });
});
