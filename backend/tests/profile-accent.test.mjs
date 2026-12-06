import { describe, expect, it } from "vitest";
import { api, createUserAndLogin, withSession } from "./support/helpers.mjs";

const UPDATE = "/api/users/profile";
const profileUrl = (username) => `/api/users/${encodeURIComponent(username)}`;

const validBody = { displayName: "Si Otaku", bio: null, isPrivate: false };

const owner = () =>
  createUserAndLogin({ name: "otaku", email: "otaku@example.com" });

const put = (token, body) => withSession(api().put(UPDATE), token).send(body);

const expectError = (res, status) => {
  expect(res.status).toBe(status);
  expect(res.body.status).toBe("error");
  expect(typeof res.body.message).toBe("string");
};

describe("accent profil", () => {
  it("GET: 'default' bila belum ada baris profil", async () => {
    await owner();
    const res = await api().get(profileUrl("otaku"));
    expect(res.status).toBe(200);
    expect(res.body.data.accent).toBe("default");
  });

  it("PUT dengan accent sah tersimpan dan muncul di GET", async () => {
    const { token } = await owner();

    const res = await put(token, { ...validBody, accent: "violet" });

    expect(res.status).toBe(200);
    expect(res.body.data.accent).toBe("violet");
    const anon = await api().get(profileUrl("otaku"));
    expect(anon.body.data.accent).toBe("violet");
  });

  it.each(["default", "violet", "teal", "orange", "pink", "green"])(
    "kunci '%s' diterima",
    async (key) => {
      const { token } = await owner();
      const res = await put(token, { ...validBody, accent: key });
      expect(res.status).toBe(200);
      expect(res.body.data.accent).toBe(key);
    },
  );

  it("PUT dengan accent 'default' mengembalikan ke default", async () => {
    const { token } = await owner();
    await put(token, { ...validBody, accent: "teal" });
    const res = await put(token, { ...validBody, accent: "default" });
    expect(res.body.data.accent).toBe("default");
  });

  it("PUT tanpa accent tidak mengubah nilai tersimpan", async () => {
    const { token } = await owner();
    await put(token, { ...validBody, accent: "orange" });

    const res = await put(token, {
      displayName: "Nama Baru",
      bio: "bio baru",
      isPrivate: true,
    });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      displayName: "Nama Baru",
      isPrivate: true,
      accent: "orange",
    });
  });

  it("PUT lama (3 field) pertama kali tetap berhasil dan accent 'default'", async () => {
    const { token } = await owner();
    const res = await put(token, validBody);
    expect(res.status).toBe(200);
    expect(res.body.data.accent).toBe("default");
  });

  it.each([
    ["bukan kunci", "red"],
    ["nilai warna heks", "#ff0000"],
    ["huruf besar", "Violet"],
    ["null", null],
    ["angka", 5],
    ["string kosong", ""],
  ])(
    "400: accent tidak valid (%s) dan nilai tersimpan tidak berubah",
    async (_l, value) => {
      const { token } = await owner();
      await put(token, { ...validBody, accent: "pink" });

      const res = await put(token, { ...validBody, accent: value });

      expectError(res, 400);
      expect(res.body.message).toContain("Accent");
      const after = await api().get(profileUrl("otaku"));
      expect(after.body.data.accent).toBe("pink");
    },
  );
});
