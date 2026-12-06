# PROGRESS.md — AniSphere (ringkas)

> Baca di awal setiap chat. Berisi kondisi sekarang, keputusan, rencana, dan pengingat penting.
> Struktur kode, database, utang teknis lengkap, dan riwayat penuh ada di `docs/PROGRESS-DETAIL.md` (repo saja; lampirkan ke chat hanya bila tugasnya membutuhkan).
> Dokumen lain: `API.md` (kontrak API), `DESIGN.md` (desain), PRD (target). Ringkas ini dibuat 2026-12-03 dari PROGRESS 2026-12-02.

## 1. Posisi Saat Ini

- **Phase aktif:** Phase 2 selesai. Fase desain: D0 sampai D5D selesai. L1 selesai (kerangka). F1A dan F1B selesai, D6A selesai.
- **Sedang dikerjakan:** -
- **Berikutnya:** D6B-[1/2/3]; lalu D4B (opsional), D7, D8.

## 2. Stack Aktual (sesuai repo)

- **Frontend:** React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), React Router 7, Axios, lucide-react (ikon, hanya lewat components/common/icons.jsx), React Compiler. Package manager: pnpm.
- **Backend:** Node.js (ESM, file `.mjs`), Express 5, MySQL (`mysql2`), JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`, `axios`, `cookie-parser`, `express-rate-limit`. Dev: `nodemon`, Vitest, Supertest.
- **API anime eksternal:** AniList (GraphQL) saja. Jikan dibuang.

## 3. Keputusan Final

- AniList adalah satu-satunya API anime publik. Jangan menambah atau memakai Jikan.
- Arsitektur target: modular monolith (`backend/src/modules/<fitur>/`) dan frontend per fitur (`frontend/src/features/<fitur>/`).
- Validasi input dengan Zod. HTML dari API eksternal wajib disanitasi.
- Strategi: refactor bertahap, jangan tulis ulang dari nol.
- Format anime AniList (TV_SHORT, MUSIC) ditampung di database lewat migrasi #6 sebagai 'TV Short' dan 'Music'. Frontend tidak memakai pemetaan format.
- Watchlist memakai anime_catalog + user_anime. Nilai status memakai spasi ('plan to watch', 'on hold', 'rewatching'), bukan underscore seperti draf PRD. API baru menerima 4 status (watching, completed, dropped, plan to watch).
- Perubahan skema database hanya lewat file migrasi bernomor di backend/src/db/migrations/ (pnpm migrate): tanpa DROP/TRUNCATE, tanpa DELIMITER, idempotent. project_akhir_blk.sql hanya untuk instalasi baru.
- Skor di API: angka 1-10 dengan maksimal 1 desimal (mis. 8.5). Kolom database DECIMAL(3,1).
- Katalog (anime_catalog) dibagi antar user dan diisi SERVER dari AniList berdasarkan externalId (opsi C, berlaku sejak C1). Total episode untuk aturan completed dan batas episode selalu dari katalog. Gambar katalog = coverImage.large. Field lama di body (title, imgUrl, totalEps, type di POST; teps di PUT) ditolak 400 sejak C3.
- Katalog: perPage 48 ditentukan server; daftar top (semua filter) maks 10 halaman; filter hanya berlaku tanpa q (klik tab menghapus q, mencari menghapus filter). q, page, dan filter disimpan di URL.
- Dua perangkat (Windows dan Linux): .env, .env.test, isi database, dan node_modules per perangkat, tidak ikut git. Setelah git pull: pnpm install bila package.json/lockfile berubah; pnpm migrate (backup dulu) bila ada file migrasi baru. Database test (AniWatchList_test) dibuat manual di tiap perangkat.
- Semua respons error API memakai status "error" (bukan "fail"). POST /auth/register mengembalikan us_id.
- Tes backend: black box lewat Supertest berdasarkan API.md; hanya jalan di database berakhiran `_test`; tidak boleh memanggil internet (AniList di-mock). Temuan yang belum diputuskan ditandai it.fails, bukan diperbaiki diam-diam.
- Auth cookie: access_token (JWT, HttpOnly) dan csrf_token (bisa dibaca JS, double-submit lewat header X-CSRF-Token). SameSite=Lax; frontend dan backend harus satu situs (localhost:5173 dan localhost:3000 sama-situs; di produksi satu domain induk, kalau tidak pakai none + Secure). CSRF dicek di dalam middleware protect (route baru otomatis terlindungi); register, login, logout bebas CSRF, Bearer dihapus; hanya cookie. CSRF wajib untuk semua mutasi terautentikasi.
- Path API dipertahankan (/anime, /catalog/anime, /auth/profile); PRD disesuaikan dengan kode.
- Modul backend diekspor lewat modules/<nama>/index.mjs. Kode di luar modul hanya boleh mengimpor index.mjs modul itu; integrations/ tidak boleh mengimpor modules/. Dijaga tests/architecture.test.mjs. Modul baru memakai pola controller-service-model.
- Phase 2: URL profil memakai username (us_name). Respons profil camelCase, tidak pernah memuat email, hash password, atau us_id. Profil privat menyembunyikan statistik dari orang lain; follow tanpa persetujuan. Avatar dan banner ditunda ke Phase 3. Follow memakai POST dan DELETE (idempotent), bukan toggle. Daftar followers/following dan pencarian pengguna ditunda; hanya jumlah yang tampil. Statistik dihitung saat diminta, tanpa cache. Kode frontend baru di frontend/src/features/profile/.
- Follow dan unfollow idempotent (INSERT ... ON DUPLICATE KEY UPDATE; DELETE), mengikuti diri sendiri 400, follow juga untuk profil privat. followersCount dan followingCount selalu tampil, juga untuk profil privat; isFollowing hanya true untuk pemanggil login non-pemilik yang mengikuti. Pembatas follow (60/15 menit per user) dipakai bersama oleh POST dan DELETE lewat satu instance.
- Desain: lihat DESIGN.md (tema terang/gelap/sistem ala GitHub, aksen global biru, aksen profil 5 pilihan + default, ponsel dulu dengan titik pisah 1024px). Perombakan hanya mengubah tampilan, bukan logika atau kontrak.
- UI dan pesan API berbahasa Inggris; dokumen kerja Indonesia; judul anime selalu romaji (pesan server diterjemahkan di server, bukan dipetakan di klien).
- Favorit: anime maks 10 per user (409 bila lewat); karakter favorit maks 20 (tugas terpisah nanti, tabel dan batas sendiri). Tabel user_favorite_anime, path /favorites/anime. Favorit dan anime list pengguna terlihat orang lain mengikuti profil publik/privat; detail di D6.

## 4. Rencana Berikutnya

Selesai: Phase 0 (keamanan, migrasi, test runner, cookie + CSRF, rate limiter), refactor modules/, Phase 2 (profil dan follow), desain D0 sampai D4, T1 (judul romaji), L1 dan L2 (terjemahan), W1 (Total Rewatches), D5A (modal edit baru), D5B (MyList: tabel gabungan), D5C, D5D, F1A, F1B, D6A.

Urutan yang tersisa:

1. D4B (opsional): field tambahan GET /catalog/anime/:id untuk Detail (backend).
2. D6B-1: kerangka, aksen, status, terjemahan, picker aksen
3. D6B-2: statistik dan distribusi skor
4. D6B-3: favorit dan tombol Anime List
5. F2: karakter favorit (maks 20), setelah Characters di Detail punya data.
6. D7: Login dan Register.
7. D8: poles (kondisi kosong, error, loading, aksesibilitas, konfirmasi perubahan belum disimpan).
8. L3: pesan 500 generik di produksi.
9. Phase 3: posts, comments, likes, upload gambar, avatar dan banner.

## 5. Pengingat dan Utang Penting

- DROP manual `animes_legacy` pada atau setelah 2026-12-16, setelah backup, di luar runner migrasi. Lalu hapus tests/base-legacy-animes.sql, rapikan project_akhir_blk.sql dan migrasi 001/002, dan catat di sini.
- Dua perangkat (Windows dan Linux): setelah `git pull` jalankan `pnpm install` bila perlu dan `pnpm migrate` (backup dulu). Migrasi terbaru: 008. `.env`, `.env.test`, dan isi database per perangkat; wajib ada CORS_ORIGINS, COOKIE_SECURE, COOKIE_SAMESITE.
- Skrip sekali pakai `pnpm catalog:refresh` (T1): jalankan `--dry-run` lalu sungguhan di tiap perangkat (backup dulu). Setelah itu skrip, fungsi refreshCatalog dan getAnimeBatches, serta tesnya boleh dihapus.
- Sebelum produksi: COOKIE_SECURE=true, HTTPS, CORS_ORIGINS produksi, frontend dan backend satu domain induk, NODE_ENV=production, TRUST_PROXY sesuai jumlah proxy, pembatas laju di memori (Redis bila multi-instance), dan L3 (500 generik).
- Detail (D4B): sidebar membaca season, seasonYear, popularity, favourites, source, studios, externalLinks (dan trailer) dari GET /catalog/anime/:id; bila tampil "-" untuk anime yang seharusnya punya data, perluas query AniList di backend dan perbarui API.md. Trailer, Relations, dan Characters masih placeholder.
- Frontend belum punya test runner (UI diuji manual). Pratinjau /design belum memuat komponen baru D5A dan FavoriteButton. Menutup modal edit tidak meminta konfirmasi perubahan yang belum disimpan (D8).
- Daftar lengkap utang teknis dan riwayat: `docs/PROGRESS-DETAIL.md`.
- MyList (D5B): tombol aksi tabel hanya muncul saat hover atau fokus, di tablet landscape perlu ketuk poster dulu; tinjau di D8.
- FeaturedSlide (Home) masih memakai state "In your list" lokal, belum memakai WatchlistProvider; rapikan di D8 atau tugas kecil.
- Alert +1 episode di MyList masih memakai window alert; ganti di D8. Daftar watchlist di-cache selama sesi (perubahan dari perangkat lain baru terlihat setelah muat ulang).

## 6. Template Serah-Terima (tempel di akhir tiap tugas)

```
- **[tanggal]** — [nama tugas]
  - Selesai: ...
  - File diubah: ...
  - Keputusan baru: ...
  - Berikutnya: ...
```

## 7. Log (3 entri terakhir)

### Ringkasan riwayat (lengkap: docs/PROGRESS-DETAIL.md)

- Phase 0: audit, hapus Jikan, perbaikan keamanan (DOMPurify, Zod, cookie HttpOnly + CSRF + CORS, rate limiter), migrasi database, test runner, katalog diisi server dari AniList, UX katalog (pagination, filter, Back).
- Refactor: pensiun tabel animes (animes_legacy), modules/ (16A sampai 16D). Phase 2: profil dan follow (2A sampai 2D).
- Desain: DESIGN.md (D0), fondasi (D1), kerangka (D2), Home (D3A sampai D3D), Detail (D4, D4b, D4c).
- Terjemahan: T1 (judul romaji), L1 (frontend), L2 (pesan server).
- Watchlist: W1 (Total Rewatches, migrasi 006).
- Desain lanjutan: D5A (modal edit baru), D5B (MyList: tabel gabungan, filter, urut, kartu), D5C (Currently Watching diperkaya), D5D (WatchlistProvider, "In your list" di Detail, hati placeholder).

- **2026-12-05** — F1A (Favorit anime: backend)
  - Selesai: migrasi 007 (tabel user_favorite_anime: us_id, anime_id → anime_catalog.id, UNIQUE per user dan anime, FK CASCADE). Modul modules/favorites (controller-service-model, index.mjs mengekspor createFavoritesRoutes, listFavoriteAnime(userId), MAX_FAVORITE_ANIME). Endpoint GET /favorites/anime, PUT dan DELETE /favorites/anime/:externalId (auth + CSRF, idempotent). Maks 10 favorit per user (409 bila penuh). Pembatas laju favorite 60/15 menit per user, satu instance untuk PUT dan DELETE. Tes favorites.test.mjs (termasuk batas dan 11 PUT paralel).
  - File diubah: backend/src/app.mjs, backend/src/config/{rateLimit,env}.mjs, backend/.env.example, backend/tests/support/db.mjs, API.md
  - File baru: backend/src/db/migrations/007_create_user_favorite_anime.sql, backend/src/modules/favorites/{index,favorites.controller,favorites.service,favorites.model,favorites.routes,favorites.validator}.mjs, backend/tests/favorites.test.mjs
  - Keputusan baru: kunci favorit = anime_catalog.id (dari externalId), independen dari user_anime. PUT: cek sudah-favorit (200 tanpa AniList), cek batas awal (409 tanpa AniList), ensureCatalogEntry (fungsi yang sama dengan POST /anime), lalu transaksi dengan SELECT ... FOR UPDATE pada baris users dan hitung ulang. AniList tidak pernah dipanggil di dalam transaksi. Urutan GET: created_at DESC, id DESC. base-schema.sql dan project_akhir_blk.sql tidak diubah (hanya tabel dasar, tabel lain dibuat migrasi). Visibilitas favorit ke pengguna lain mengikuti privasi profil, ditentukan di D6 (endpoint publik belum ada). Migrasi aksen profil D6 menjadi 008. PRD dan DESIGN.md disesuaikan (nama tabel dan path). Favorit karakter (maks 20) tugas terpisah nanti, memakai path /favorites/characters dan modul yang sama.
  - Wajib dilakukan sendiri: pnpm migrate (backup dulu) di Windows dan Linux. Variabel RATE_LIMIT_FAVORITE_MAX dan \_WINDOW_MIN bersifat opsional.
  - Berikutnya: F1B (frontend: hati berfungsi di AnimeHero dan EditAnimeModal lewat GET dan PUT dan DELETE /favorites/anime; muat daftar favorit sekali per sesi seperti WatchlistProvider; tangani 409 dan 429), lalu D4B (opsional), D6 (profil, aksen profil migrasi 008, favorit di profil sesuai privasi), D7, D8.
- **2026-12-05** — F1B (Favorit anime: frontend)
  - Selesai: FavoritesProvider (satu kali GET /favorites/anime per sesi login, terikat user.id, kosong saat logout, tanpa request saat anonim) menyediakan items, limit, count, loading, error, isFavorite(Number), isPending, add, remove, refresh. Mutasi tidak optimistik dan melempar Error(message) dengan .status; request ganda untuk id yang sama dicegah (ref + state). Komponen FavoriteButton (appearance "button" di AnimeHero, "icon" di header EditAnimeModal): aria-pressed, aria-label "Add to favorites"/"Remove from favorites", type="button", target 44px, nonaktif saat request, daftar dimuat, atau cek sesi berjalan, fokus dikembalikan setelah request. Anonim diarahkan ke /login dengan state.from, tanpa request. Error berdasarkan status: 409 pesan batas 10 + refresh(), 429 pesan server, lainnya pesan umum; pesan aria-live="polite", hilang setelah 6 detik atau saat klik lagi. Bila daftar gagal dimuat, klik memicu refresh() dan pesan.
  - File diubah: frontend/src/main.jsx, frontend/src/features/anime/AnimeHero.jsx (hati placeholder diganti; Heart dihapus dari import), frontend/src/components/features/anime/EditAnimeModal.jsx (hati dan tooltip placeholder diganti; Heart dihapus dari import)
  - File baru: frontend/src/features/favorites/{FavoritesContext.js, useFavorites.js, FavoritesProvider.jsx, FavoriteButton.jsx}
  - Keputusan baru: PUT hanya mengembalikan { externalId, isFavorite }, jadi setelah PUT sukses provider menambah item sementara (title/imgUrl/type null) lalu selalu memanggil refresh() agar diganti data lengkap; konsumen daftar (D6) jangan menganggap item selalu punya title. Hati terisi memakai text-danger (putih terisi di atas gambar modal). Hati di modal langsung menyimpan lewat API dan tidak terkait tombol Save atau validasi. Favorit di-cache selama sesi (perubahan dari perangkat lain baru terlihat setelah refresh halaman). Tidak ada perubahan backend, API.md, rute, atau library.
  - Berikutnya: D4B (opsional, field tambahan Detail di backend), lalu D6A (backend: aksen profil migrasi 008, favorit dan anime list publik sesuai privasi), D6B, D7, D8. Tinjau di D8: aria-pressed bersama label yang berganti, dan pratinjau /design belum memuat FavoriteButton.
- **2026-12-05** — D6A (Backend profil: aksen, favorit dan anime list publik)
  - Selesai: migrasi 008 (kolom user_profiles.accent VARCHAR(20) NOT NULL DEFAULT 'default', idempotent). Objek Profile bertambah accent ("default" bila belum ada baris profil). PUT /users/profile menerima accent opsional (enum kunci: default, violet, teal, orange, pink, green; tidak dikirim = nilai tersimpan tidak berubah; tidak valid = 400). GET /users/:username/favorites/anime (memakai listFavoriteAnime dari modul favorites) dan GET /users/:username/anime (bentuk baru camelCase tanpa catatan, anim_id, us_id, email), auth opsional. Profil privat: 403 "This profile is private" untuk semua kecuali pemilik; pengguna tidak ada 404. Pembatas laju userLists 60/1 menit per IP, satu instance untuk kedua endpoint. Tes profile-lists, profile-accent, tambahan db.test (migrasi 008), dan daftar kunci di users.test diperbarui.
  - File diubah: backend/src/config/{env,rateLimit}.mjs, backend/.env.example, backend/src/modules/users/{users.model,users.service,users.controller,users.routes,users.validator}.mjs, backend/src/modules/watchlist/{watchlist.model,watchlist.service,index}.mjs, backend/tests/{users,db}.test.mjs, API.md, PRD (daftar endpoint bagian 5)
  - File baru: backend/src/db/migrations/008_add_accent_to_user_profiles.sql, backend/tests/{profile-lists,profile-accent}.test.mjs
  - Keputusan baru: aturan privasi satu fungsi canViewPrivateData di users.service (dipakai stats profil dan kedua endpoint baru); pengikut tidak mendapat akses ke profil privat. Kunci aksen divalidasi di aplikasi (PROFILE_ACCENTS di users.validator.mjs), bukan ENUM database, jadi menambah warna tidak butuh migrasi (tetap perbarui DESIGN.md bagian 5 dan CSS frontend). Anime list publik memakai bentuk baru PublicAnime, terpisah dari objek Anime milik sendiri, dan tidak punya paginasi. Variabel RATE_LIMIT_USER_LISTS_MAX dan \_WINDOW_MIN opsional (default 60 per 1 menit). Tanpa library baru dan tanpa perubahan frontend.
  - Wajib dilakukan sendiri: pnpm migrate (backup dulu) di Windows DAN Linux. Migrasi terbaru kini 008.
  - Berikutnya: D6B (frontend: halaman profil memakai accent via data-accent, edit profil dengan pilihan aksen, favorit dan anime list di profil; tangani 403 profil privat dan 429). Lalu D4B (opsional), D7, D8, F2. Catatan untuk D6B: item favorit dari GET /users/:username/favorites/anime selalu lengkap (title dan imgUrl dari katalog), tidak seperti item sementara di FavoritesProvider.
