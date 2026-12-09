import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import env from "../src/config/env.mjs";
import { createApp } from "../src/app.mjs";
import db from "../src/config/db.mjs";
import { api, createUserAndLogin, withSession } from "./support/helpers.mjs";
import { makeCharacter, stubAniListDetail } from "./support/anilist.mjs";

const LIST_URL = "/api/favorites/characters";
const favUrl = (id) => `${LIST_URL}/${id}`;
const LIMIT_MESSAGE = "You can have at most 20 favorite characters";
const PRIVATE_MESSAGE = "This profile is private";

const alice = () =>
  createUserAndLogin({ name: "alice", email: "alice@example.com" });
const bob = () => createUserAndLogin({ name: "bob", email: "bob@example.com" });

const addRaw = (token, body, app) =>
  withSession((app ? request(app) : api()).post(LIST_URL), token).send(body);
const add = (token, id, app) => addRaw(token, { externalId: id }, app);
const del = (token, id, app) =>
  withSession((app ? request(app) : api()).delete(favUrl(id)), token);
const list = (token) => withSession(api().get(LIST_URL), token);

const countRows = async (userId) => {
  const [[{ total }]] = userId
    ? await db.query(
        "SELECT COUNT(*) AS total FROM user_favorite_characters WHERE us_id = ?",
        [userId],
      )
    : await db.query("SELECT COUNT(*) AS total FROM user_favorite_characters");
  return total;
};

const countCatalog = async () => {
  const [[{ total }]] = await db.query(
    "SELECT COUNT(*) AS total FROM character_catalog",
  );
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
    expect((await add(token, id)).status).toBe(200);
  }
};

const range = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

let anilist;
beforeEach(() => {
  anilist = stubAniListDetail();
});

describe("autentikasi dan CSRF", () => {
  it("401: GET, POST, DELETE tanpa cookie", async () => {
    expectError(await api().get(LIST_URL), 401);
    expectError(await api().post(LIST_URL).send({ externalId: 1 }), 401);
    expectError(await api().delete(favUrl(1)), 401);
  });

  it("403: POST dan DELETE tanpa header CSRF", async () => {
    const a = await alice();

    const postRes = await withSession(api().post(LIST_URL), a.token, {
      csrf: false,
    }).send({ externalId: 1 });
    expectError(postRes, 403);
    expect(await countRows()).toBe(0);
    expect(anilist.characterCalls).toEqual([]);

    await add(a.token, 1);
    const delRes = await withSession(api().delete(favUrl(1)), a.token, {
      csrf: false,
    });
    expectError(delRes, 403);
    expect(await countRows()).toBe(1);
  });
});

describe("POST /api/favorites/characters", () => {
  it("200: menambah favorit", async () => {
    const a = await alice();

    const res = await add(a.token, 1);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(res.body.data).toEqual({ externalId: 1, isFavorite: true });
    expect(await countRows(a.user.id)).toBe(1);
  });

  it("karakter baru: memanggil AniList sekali dan mengisi katalog", async () => {
    const a = await alice();

    expect((await add(a.token, 1)).status).toBe(200);

    expect(anilist.characterCalls).toEqual([1]);
    expect(anilist.calls).toEqual([]);
    const [rows] = await db.query(
      "SELECT external_id, name_full, name_native, image_url FROM character_catalog",
    );
    expect(rows).toEqual([
      {
        external_id: 1,
        name_full: "Character 1",
        name_native: "キャラ 1",
        image_url: "https://img.example.com/c1.jpg",
      },
    ]);
  });

  it("idempotent: dua kali tetap satu baris, 200, AniList sekali", async () => {
    const a = await alice();

    expect((await add(a.token, 1)).status).toBe(200);
    const second = await add(a.token, 1);

    expect(second.status).toBe(200);
    expect(second.body.data).toEqual({ externalId: 1, isFavorite: true });
    expect(await countRows()).toBe(1);
    expect(anilist.characterCalls).toEqual([1]);
  });

  it("katalog sudah ada: tidak memanggil AniList", async () => {
    const a = await alice();
    await db.query(
      `INSERT INTO character_catalog (external_id, name_full, synced_at)
       VALUES (777, 'Seeded', NOW())`,
    );

    const res = await add(a.token, 777);

    expect(res.status).toBe(200);
    expect(anilist.characterCalls).toEqual([]);
    expect(await countRows(a.user.id)).toBe(1);
  });

  it("katalog dibagi: favorit kedua oleh user lain tidak memanggil AniList", async () => {
    const a = await alice();
    const b = await bob();

    expect((await add(a.token, 7)).status).toBe(200);
    expect((await add(b.token, 7)).status).toBe(200);

    expect(anilist.characterCalls).toEqual([7]);
    expect(await countCatalog()).toBe(1);
    expect(await countRows()).toBe(2);
  });

  it("batas atas 2147483647 diterima", async () => {
    const a = await alice();
    expect((await add(a.token, 2147483647)).status).toBe(200);
  });

  it.each([
    ["nol", 0],
    ["negatif", -5],
    ["desimal", 1.5],
    ["teks", "abc"],
    ["angka sebagai teks", "5"],
    ["null", null],
    ["boolean", true],
    ["di atas batas", 2147483648],
  ])("400: externalId tidak valid (%s), tanpa AniList", async (_label, bad) => {
    const a = await alice();

    expectError(await addRaw(a.token, { externalId: bad }), 400);

    expect(anilist.characterCalls).toEqual([]);
    expect(await countRows()).toBe(0);
    expect(await countCatalog()).toBe(0);
  });

  it("400: body kosong atau tanpa externalId", async () => {
    const a = await alice();

    expectError(await addRaw(a.token, {}), 400);
    expectError(await withSession(api().post(LIST_URL), a.token), 400);
    expect(anilist.characterCalls).toEqual([]);
  });

  it("400: field asing ditolak, tanpa AniList", async () => {
    const a = await alice();

    const res = await addRaw(a.token, {
      externalId: 1,
      name: "Hacker",
      imgUrl: "https://evil.example.com/x.jpg",
    });

    expectError(res, 400);
    expect(res.body.message).toContain("Unknown field");
    expect(anilist.characterCalls).toEqual([]);
    expect(await countRows()).toBe(0);
  });

  it("nama kosong: memakai native, lalu Unknown; gambar kosong jadi null", async () => {
    const a = await alice();
    anilist.setCharacter(
      10,
      makeCharacter(10, { name: { full: null, native: "ネイティブ" } }),
    );
    anilist.setCharacter(
      11,
      makeCharacter(11, { name: { full: null, native: null }, image: null }),
    );
    await fillFavorites(a.token, [10, 11]);

    const res = await list(a.token);

    expect(res.body.data[0]).toMatchObject({
      externalId: 11,
      name: { full: "Unknown", native: null },
      image: null,
    });
    expect(res.body.data[1]).toMatchObject({
      externalId: 10,
      name: { full: "ネイティブ", native: "ネイティブ" },
    });
  });

  it("404: karakter tidak ada di AniList dan katalog kosong", async () => {
    const a = await alice();
    anilist.setCharacter(999, "not-found");

    const res = await add(a.token, 999);

    expectError(res, 404);
    expect(res.body.message).toBe("Character not found on AniList");
    expect(await countRows()).toBe(0);
    expect(await countCatalog()).toBe(0);
  });

  it("429: AniList membatasi dan katalog kosong", async () => {
    const a = await alice();
    anilist.setCharacter(1, "rate-limited");

    const res = await add(a.token, 1);

    expectError(res, 429);
    expect(res.body.message).toContain("AniList rate limit");
    expect(await countRows()).toBe(0);
    expect(await countCatalog()).toBe(0);
  });

  it("502: AniList tidak bisa dihubungi dan katalog kosong", async () => {
    const a = await alice();
    anilist.setCharacter(1, "down");

    expectError(await add(a.token, 1), 502);
    expect(await countRows()).toBe(0);
    expect(await countCatalog()).toBe(0);
  });

  it("504: AniList timeout dan katalog kosong", async () => {
    const a = await alice();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new DOMException("The operation timed out.", "TimeoutError");
      }),
    );

    expectError(await add(a.token, 1), 504);
    expect(await countRows()).toBe(0);
    expect(await countCatalog()).toBe(0);
  });
});

describe("DELETE /api/favorites/characters/:externalId", () => {
  it("200: menghapus favorit, tanpa AniList, katalog tetap ada", async () => {
    const a = await alice();
    await add(a.token, 1);
    const callsBefore = anilist.characterCalls.length;

    const res = await del(a.token, 1);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ externalId: 1, isFavorite: false });
    expect(await countRows()).toBe(0);
    expect(await countCatalog()).toBe(1);
    expect(anilist.characterCalls).toHaveLength(callsBefore);
  });

  it("idempotent: ulang dan saat bukan favorit tetap 200", async () => {
    const a = await alice();
    await add(a.token, 1);

    expect((await del(a.token, 1)).status).toBe(200);
    const again = await del(a.token, 1);
    expect(again.status).toBe(200);
    expect(again.body.data.isFavorite).toBe(false);

    const never = await del(a.token, 424242);
    expect(never.status).toBe(200);
    expect(anilist.characterCalls).toEqual([1]);
  });

  it("tidak menyentuh favorit user lain", async () => {
    const a = await alice();
    const b = await bob();
    await add(a.token, 1);

    expect((await del(b.token, 1)).status).toBe(200);
    expect(await countRows(a.user.id)).toBe(1);
  });

  it.each(["abc", "0", "-5", "1.5", "2147483648"])(
    "400: externalId tidak valid (%s)",
    async (bad) => {
      const a = await alice();
      expectError(await del(a.token, bad), 400);
    },
  );
});

describe("GET /api/favorites/characters", () => {
  it("kosong: results 0, limit 20, data []", async () => {
    const a = await alice();

    const res = await list(a.token);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(res.body.results).toBe(0);
    expect(res.body.limit).toBe(20);
    expect(res.body.data).toEqual([]);
  });

  it("terbaru dulu, memuat limit 20 dan bentuk item yang benar", async () => {
    const a = await alice();
    await fillFavorites(a.token, [1, 2, 3]);

    const res = await list(a.token);

    expect(res.status).toBe(200);
    expect(res.body.results).toBe(3);
    expect(res.body.limit).toBe(20);
    expect(res.body.data.map((item) => item.externalId)).toEqual([3, 2, 1]);

    const item = res.body.data[2];
    expect(Object.keys(item).sort()).toEqual([
      "externalId",
      "favoritedAt",
      "image",
      "name",
    ]);
    expect(item).toMatchObject({
      externalId: 1,
      name: { full: "Character 1", native: "キャラ 1" },
      image: { large: "https://img.example.com/c1.jpg" },
    });
    expect(new Date(item.favoritedAt).toISOString()).toBe(item.favoritedAt);
  });

  it("isolasi antar user", async () => {
    const a = await alice();
    const b = await bob();
    await add(a.token, 1);

    expect((await list(b.token)).body.data).toEqual([]);
    expect((await del(b.token, 1)).status).toBe(200);
    expect((await list(a.token)).body.results).toBe(1);

    // Bob can favorite the same character independently.
    expect((await add(b.token, 1)).status).toBe(200);
    expect(await countRows()).toBe(2);
  });
});

describe("independen dari favorit anime", () => {
  it("favorit karakter tidak memengaruhi favorit anime dan sebaliknya", async () => {
    const a = await alice();
    expect((await add(a.token, 1)).status).toBe(200);
    expect(
      (await withSession(api().put("/api/favorites/anime/1"), a.token)).status,
    ).toBe(200);

    expect((await del(a.token, 1)).status).toBe(200);

    const animeList = await withSession(
      api().get("/api/favorites/anime"),
      a.token,
    );
    expect(animeList.body.results).toBe(1);
  });
});

describe("batas 20 favorit", () => {
  it("POST ke-21 (karakter baru): 409 dan AniList tidak dipanggil", async () => {
    const a = await alice();
    await fillFavorites(a.token, range(1, 20));
    const callsBefore = anilist.characterCalls.length;

    const res = await add(a.token, 21);

    expectError(res, 409);
    expect(res.body.message).toBe(LIMIT_MESSAGE);
    expect(anilist.characterCalls).toHaveLength(callsBefore);
    expect(anilist.characterCalls).not.toContain(21);
    expect(await countRows(a.user.id)).toBe(20);
  });

  it("POST karakter yang sudah favorit saat sudah 20: tetap 200", async () => {
    const a = await alice();
    await fillFavorites(a.token, range(1, 20));

    const res = await add(a.token, 3);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ externalId: 3, isFavorite: true });
    expect(await countRows(a.user.id)).toBe(20);
  });

  it("setelah DELETE satu, POST baru berhasil", async () => {
    const a = await alice();
    await fillFavorites(a.token, range(1, 20));
    expectError(await add(a.token, 21), 409);

    expect((await del(a.token, 5)).status).toBe(200);
    expect((await add(a.token, 21)).status).toBe(200);
    expect(await countRows(a.user.id)).toBe(20);
  });

  it("batas berlaku per user", async () => {
    const a = await alice();
    const b = await bob();
    await fillFavorites(a.token, range(1, 20));

    expectError(await add(a.token, 21), 409);
    expect((await add(b.token, 21)).status).toBe(200);
    expect(await countRows(b.user.id)).toBe(1);
  });

  it("serentak: 21 POST paralel ke 21 karakter berbeda = tepat 20 sukses dan 1 409", async () => {
    const a = await alice();

    const results = await Promise.all(
      range(101, 121).map((id) => add(a.token, id)),
    );

    const statuses = results.map((res) => res.status);
    expect(statuses.filter((s) => s === 200)).toHaveLength(20);
    expect(statuses.filter((s) => s === 409)).toHaveLength(1);
    expect(await countRows(a.user.id)).toBe(20);

    const rejected = results.find((res) => res.status === 409);
    expect(rejected.body.message).toBe(LIMIT_MESSAGE);
  });

  it("serentak: 5 POST paralel ke karakter yang sama = semua 200, satu baris", async () => {
    const a = await alice();

    const results = await Promise.all(
      Array.from({ length: 5 }, () => add(a.token, 1)),
    );

    results.forEach((res) => expect(res.status).toBe(200));
    expect(await countRows(a.user.id)).toBe(1);
    expect(await countCatalog()).toBe(1);
  });
});

describe("favorit karakter: pembatas laju", () => {
  // A fresh app has its own limiter memory, so state never leaks between tests.
  const limitedApp = (limits) =>
    createApp({
      rateLimit: {
        enabled: true,
        limits: { ...env.rateLimit.limits, ...limits },
      },
    });

  it("429 pada permintaan ke-3 (POST + DELETE dihitung bersama), per user", async () => {
    const app = limitedApp({
      favoriteCharacter: { limit: 2, windowMs: 15 * 60 * 1000 },
    });
    const a = await alice();
    const b = await bob();

    expect((await add(a.token, 1, app)).status).toBe(200);
    expect((await del(a.token, 1, app)).status).toBe(200);

    const blocked = await add(a.token, 1, app);
    expectError(blocked, 429);
    expect(blocked.body.message).toContain("favorite character requests");
    expect(Number(blocked.headers["retry-after"])).toBeGreaterThan(0);

    // A different user is not locked out.
    expect((await add(b.token, 1, app)).status).toBe(200);
  });

  it("GET tidak dihitung oleh pembatas favorit karakter", async () => {
    const app = limitedApp({
      favoriteCharacter: { limit: 2, windowMs: 15 * 60 * 1000 },
    });
    const a = await alice();

    for (let i = 0; i < 4; i += 1) {
      const res = await withSession(request(app).get(LIST_URL), a.token);
      expect(res.status).toBe(200);
    }
  });

  it("pembatas favorit anime terpisah dari favorit karakter", async () => {
    const app = limitedApp({
      favoriteCharacter: { limit: 1, windowMs: 15 * 60 * 1000 },
    });
    const a = await alice();

    expect((await add(a.token, 1, app)).status).toBe(200);
    expectError(await add(a.token, 2, app), 429);

    const animeRes = await withSession(
      request(app).put("/api/favorites/anime/1"),
      a.token,
    );
    expect(animeRes.status).toBe(200);
  });
});

// ---------------------------------------------------------------------------
// GET /api/users/:username/favorites/characters (publik, ikut privasi profil)
// ---------------------------------------------------------------------------
describe("GET /api/users/:username/favorites/characters", () => {
  const profileUrl = (username) => `/api/users/${encodeURIComponent(username)}`;
  const publicUrl = (username) =>
    `${profileUrl(username)}/favorites/characters`;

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

  let nextExternalId = 9000;
  // Inserts straight into the test database; AniList is never called.
  const seedFavorite = async (userId, name) => {
    const externalId = nextExternalId++;
    const [result] = await db.query(
      `INSERT INTO character_catalog
         (external_id, name_full, name_native, image_url, synced_at)
       VALUES (?, ?, ?, ?, NOW())`,
      [
        externalId,
        name ?? `Seeded ${externalId}`,
        `ネイティブ ${externalId}`,
        `https://img.example.com/c${externalId}.jpg`,
      ],
    );
    await db.query(
      "INSERT INTO user_favorite_characters (us_id, character_id) VALUES (?, ?)",
      [userId, result.insertId],
    );
    return externalId;
  };

  it("200 untuk anonim dan pengguna lain pada profil publik", async () => {
    const o = await owner();
    const v = await visitor();
    await seedFavorite(o.user.id);

    for (const token of [undefined, v.token]) {
      const res = await get(publicUrl("otaku"), token);
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("success");
      expect(res.body.results).toBe(1);
      expect(res.body.limit).toBe(20);
      expect(res.body.data).toHaveLength(1);
    }
  });

  it("profil privat: 403 untuk anonim, pengguna lain, dan pengikut; 200 untuk pemilik", async () => {
    const o = await owner();
    const v = await visitor();
    const f = await follower();
    await seedFavorite(o.user.id);
    await setPrivate(o.token);
    expect(
      (await withSession(api().post(`${profileUrl("otaku")}/follow`), f.token))
        .status,
    ).toBe(200);

    for (const token of [undefined, v.token, f.token]) {
      const res = await get(publicUrl("otaku"), token);
      expectError(res, 403);
      expect(res.body.message).toBe(PRIVATE_MESSAGE);
      expect(res.body.data).toBeUndefined();
    }

    const own = await get(publicUrl("otaku"), o.token);
    expect(own.status).toBe(200);
    expect(own.body.results).toBe(1);
  });

  it("kembali publik: data terlihat lagi oleh anonim", async () => {
    const o = await owner();
    await seedFavorite(o.user.id);
    await setPrivate(o.token);
    expectError(await get(publicUrl("otaku")), 403);

    await setPrivate(o.token, false);
    expect((await get(publicUrl("otaku"))).status).toBe(200);
  });

  it("404: pengguna tidak ada", async () => {
    const res = await get(publicUrl("tidakada"));
    expectError(res, 404);
    expect(res.body.message).toBe("User not found");
  });

  it("400: username kurang dari 3 karakter", async () => {
    expectError(await get(publicUrl("ab")), 400);
  });

  it("kosong: results 0 dan data []", async () => {
    await owner();
    const res = await get(publicUrl("otaku"));
    expect(res.status).toBe(200);
    expect(res.body.results).toBe(0);
    expect(res.body.data).toEqual([]);
  });

  it("isolasi: tidak memuat data pengguna lain", async () => {
    const o = await owner();
    const v = await visitor();
    const mine = await seedFavorite(o.user.id);
    await seedFavorite(v.user.id);
    await seedFavorite(v.user.id);

    const res = await get(publicUrl("otaku"));
    expect(res.body.results).toBe(1);
    expect(res.body.data[0].externalId).toBe(mine);
  });

  it("terbaru dulu, sama dengan GET /favorites/characters milik sendiri, tanpa us_id atau email", async () => {
    const o = await owner();
    const first = await seedFavorite(o.user.id, "Pertama");
    const second = await seedFavorite(o.user.id, "Kedua");
    const third = await seedFavorite(o.user.id, "Ketiga");

    const publicRes = await get(publicUrl("otaku"));
    const ownRes = await list(o.token);

    expect(publicRes.body.data.map((item) => item.externalId)).toEqual([
      third,
      second,
      first,
    ]);
    expect(publicRes.body.data).toEqual(ownRes.body.data);

    const item = publicRes.body.data[2];
    expect(Object.keys(item).sort()).toEqual([
      "externalId",
      "favoritedAt",
      "image",
      "name",
    ]);
    expect(item.name.full).toBe("Pertama");
    expect(JSON.stringify(publicRes.body)).not.toMatch(
      /us_id|"email"|password/i,
    );
  });

  it("429: dihitung bersama dengan dua endpoint daftar profil lain", async () => {
    const app = createApp({
      rateLimit: {
        enabled: true,
        limits: {
          ...env.rateLimit.limits,
          userLists: { limit: 2, windowMs: 60 * 1000 },
        },
      },
    });
    await owner();

    expect((await get(publicUrl("otaku"), undefined, app)).status).toBe(200);
    expect(
      (await get(`${profileUrl("otaku")}/anime`, undefined, app)).status,
    ).toBe(200);

    const blocked = await get(publicUrl("otaku"), undefined, app);
    expectError(blocked, 429);
    expect(blocked.body.message).toContain("profile list requests");
  });
});
