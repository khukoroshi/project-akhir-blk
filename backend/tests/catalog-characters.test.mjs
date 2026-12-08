import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./support/helpers.mjs";
import { clearCacheForTests } from "../src/integrations/anilist/index.mjs";

const CATALOG = "/api/catalog/anime";
const charactersUrl = (id = 1535) => `${CATALOG}/${id}/characters`;

let fetchMock;

beforeEach(() => {
  clearCacheForTests();
  fetchMock = vi.fn(async () => {
    throw new Error("Panggilan AniList belum di-mock di tes ini.");
  });
  vi.stubGlobal("fetch", fetchMock);
});

const expectError = (res, status) => {
  expect(res.status).toBe(status);
  expect(res.body.status).toBe("error");
  expect(typeof res.body.message).toBe("string");
};

const jsonResponse = (body, { status = 200, headers = {} } = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

const person = (id, overrides = {}) => ({
  id,
  name: { full: `Name ${id}`, native: `Native ${id}` },
  image: { large: `https://img.example.com/p${id}.jpg` },
  ...overrides,
});

const japanese = (id) => ({ ...person(id), languageV2: "Japanese" });

const edge = (id, role = "MAIN", voiceActors = [japanese(id + 1000)]) => ({
  role,
  node: person(id),
  voiceActors,
});

const mockCharacters = (
  edges = [edge(1)],
  pageInfo = { total: edges.length, currentPage: 1, hasNextPage: false },
) =>
  fetchMock.mockImplementation(async () =>
    jsonResponse({ data: { Media: { characters: { pageInfo, edges } } } }),
  );

// The GraphQL payload (query + variables) sent to AniList in call n.
const sent = (n = 0) => JSON.parse(fetchMock.mock.calls[n][1].body);

describe("GET /api/catalog/anime/:id/characters: respons sukses", () => {
  it("200: bentuk data dan meta sesuai kontrak", async () => {
    mockCharacters([edge(1, "MAIN"), edge(2, "SUPPORTING", [])], {
      total: 40,
      currentPage: 1,
      hasNextPage: true,
    });

    const res = await api().get(charactersUrl());

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(res.body.data).toEqual([
      {
        id: 1,
        name: { full: "Name 1", native: "Native 1" },
        image: { large: "https://img.example.com/p1.jpg" },
        role: "MAIN",
        voiceActors: [
          {
            id: 1001,
            name: { full: "Name 1001", native: "Native 1001" },
            image: { large: "https://img.example.com/p1001.jpg" },
          },
        ],
      },
      {
        id: 2,
        name: { full: "Name 2", native: "Native 2" },
        image: { large: "https://img.example.com/p2.jpg" },
        role: "SUPPORTING",
        voiceActors: [],
      },
    ]);
    expect(res.body.meta).toEqual({
      page: 1,
      perPage: 10,
      hasNextPage: true,
      total: 40,
    });
  });

  it("200: pengisi suara non-Jepang tersaring", async () => {
    mockCharacters([
      edge(1, "MAIN", [
        { ...person(10), languageV2: "English" },
        japanese(11),
        { ...person(12), languageV2: "Korean" },
        person(13), // tanpa languageV2
      ]),
    ]);

    const res = await api().get(charactersUrl());

    expect(res.status).toBe(200);
    expect(res.body.data[0].voiceActors.map((v) => v.id)).toEqual([11]);
  });

  it("200: karakter tanpa pengisi suara Jepang punya voiceActors []", async () => {
    mockCharacters([
      edge(1, "MAIN", [{ ...person(10), languageV2: "English" }]),
    ]);

    const res = await api().get(charactersUrl());

    expect(res.status).toBe(200);
    expect(res.body.data[0].voiceActors).toEqual([]);
  });

  it("200: gambar kosong menjadi null", async () => {
    mockCharacters([
      {
        role: "MAIN",
        node: person(1, { image: { large: null } }),
        voiceActors: [{ ...japanese(2), image: null }],
      },
    ]);

    const res = await api().get(charactersUrl());

    expect(res.body.data[0].image).toBeNull();
    expect(res.body.data[0].voiceActors[0].image).toBeNull();
  });

  it("200: anime tanpa karakter mengembalikan data []", async () => {
    mockCharacters([], { total: 0, currentPage: 1, hasNextPage: false });

    const res = await api().get(charactersUrl());

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.meta).toEqual({
      page: 1,
      perPage: 10,
      hasNextPage: false,
      total: 0,
    });
  });

  it("200: urutan dari AniList dipertahankan (MAIN dulu) dan sort dikirim", async () => {
    mockCharacters([
      edge(1, "MAIN"),
      edge(2, "MAIN"),
      edge(3, "SUPPORTING"),
      edge(4, "BACKGROUND"),
    ]);

    const res = await api().get(charactersUrl());

    expect(res.body.data.map((c) => c.role)).toEqual([
      "MAIN",
      "MAIN",
      "SUPPORTING",
      "BACKGROUND",
    ]);
    expect(sent().query).toMatch(/sort:\s*\[\s*ROLE,\s*RELEVANCE,\s*ID\s*\]/);
    expect(sent().query).toMatch(/voiceActors\(language:\s*JAPANESE\)/);
  });

  it("variabel default: id angka, page 1, perPage 10", async () => {
    mockCharacters();

    await api().get(charactersUrl(1535));

    expect(sent().variables).toEqual({ id: 1535, page: 1, perPage: 10 });
  });

  it("page dan perPage diteruskan ke AniList dan ke meta", async () => {
    mockCharacters();

    const res = await api()
      .get(charactersUrl())
      .query({ page: "2", perPage: "25" });

    expect(res.status).toBe(200);
    expect(sent().variables).toEqual({ id: 1535, page: 2, perPage: 25 });
    expect(res.body.meta).toMatchObject({ page: 2, perPage: 25 });
  });

  it.each(["1", "25"])("200: perPage %s diterima", async (perPage) => {
    mockCharacters();

    const res = await api().get(charactersUrl()).query({ perPage });

    expect(res.status).toBe(200);
  });
});

describe("GET /api/catalog/anime/:id/characters: validasi", () => {
  it.each([
    ["id bukan angka", "abc", {}],
    ["id 0", "0", {}],
    ["id negatif", "-1", {}],
    ["id melebihi 2147483647", "2147483648", {}],
    ["page 0", "1535", { page: "0" }],
    ["page bukan angka", "1535", { page: "abc" }],
    ["perPage 0", "1535", { perPage: "0" }],
    ["perPage 26", "1535", { perPage: "26" }],
    ["perPage bukan angka", "1535", { perPage: "abc" }],
    ["parameter asing", "1535", { foo: "bar" }],
  ])("400: %s, AniList tidak dipanggil", async (_label, id, query) => {
    const res = await api().get(charactersUrl(id)).query(query);

    expectError(res, 400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("400: pesan perPage menyebut batas 25", async () => {
    const res = await api().get(charactersUrl()).query({ perPage: "26" });

    expectError(res, 400);
    expect(res.body.message).toContain("1 to 25");
  });
});

describe("GET /api/catalog/anime/:id/characters: error dari AniList", () => {
  it("404: anime tidak ditemukan (status 404)", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse(
        {
          data: { Media: null },
          errors: [{ message: "Not Found.", status: 404 }],
        },
        { status: 404 },
      ),
    );

    expectError(await api().get(charactersUrl(999999999)), 404);
  });

  it("404: Media null pada respons 200", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse({ data: { Media: null } }),
    );

    expectError(await api().get(charactersUrl()), 404);
  });

  it("429 dari AniList menjadi 429 dan memuat waktu tunggu", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse(
        { errors: [{ message: "Too Many Requests." }] },
        { status: 429, headers: { "Retry-After": "30" } },
      ),
    );

    const res = await api().get(charactersUrl());

    expectError(res, 429);
    expect(res.body.message).toContain("30");
  });

  it("gangguan jaringan menjadi 502", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    expectError(await api().get(charactersUrl()), 502);
  });

  it("timeout menjadi 504 (disimulasikan)", async () => {
    fetchMock.mockRejectedValue(
      new DOMException("The operation timed out.", "TimeoutError"),
    );

    expectError(await api().get(charactersUrl()), 504);
  });

  it("status 500 dari AniList menjadi 502", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse(
        { errors: [{ message: "Internal Server Error" }] },
        { status: 500 },
      ),
    );

    expectError(await api().get(charactersUrl()), 502);
  });

  it("503 dengan body bukan JSON menjadi 502", async () => {
    fetchMock.mockImplementation(
      async () => new Response("<html>Bad Gateway</html>", { status: 503 }),
    );

    expectError(await api().get(charactersUrl()), 502);
  });
});

describe("GET /api/catalog/anime/:id/characters: cache", () => {
  it("request yang sama dua kali memanggil AniList sekali", async () => {
    mockCharacters();

    const first = await api().get(charactersUrl()).query({ page: "2" });
    const second = await api().get(charactersUrl()).query({ page: "2" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(second.body).toEqual(first.body);
  });

  it("page, perPage, atau id berbeda memanggil AniList lagi", async () => {
    mockCharacters();

    await api().get(charactersUrl(1535));
    await api().get(charactersUrl(1535)).query({ page: "2" });
    await api().get(charactersUrl(1535)).query({ perPage: "5" });
    await api().get(charactersUrl(1536));

    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
});
