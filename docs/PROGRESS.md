# PROGRESS.md — AniSphere (ringkas)

> Baca di awal setiap chat. Berisi kondisi sekarang, keputusan, rencana, dan pengingat penting.
> Struktur kode, database, utang teknis lengkap, dan riwayat penuh ada di `docs/PROGRESS-DETAIL.md` (repo saja; lampirkan ke chat hanya bila tugasnya membutuhkan).
> Dokumen lain: `API.md` (kontrak API), `DESIGN.md` (desain), PRD (target). Ringkas ini dibuat 2026-12-03 dari PROGRESS 2026-12-02.

## 1. Posisi Saat Ini

- **Phase aktif:** Phase 2 selesai. Fase desain: D0 sampai D5D selesai. L1 selesai (kerangka).
- **Sedang dikerjakan:** -
- **Berikutnya:** DF1; lalu D4B (opsional), D6, D7, D8.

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

## 4. Rencana Berikutnya

Selesai: Phase 0 (keamanan, migrasi, test runner, cookie + CSRF, rate limiter), refactor modules/, Phase 2 (profil dan follow), desain D0 sampai D4, T1 (judul romaji), L1 dan L2 (terjemahan), W1 (Total Rewatches), D5A (modal edit baru), D5B (MyList: tabel gabungan), D5C, D5D.

Urutan yang tersisa:

1. D4B (opsional): field tambahan GET /catalog/anime/:id untuk Detail (backend).
2. F1: Favorites (backend user_favorites dan /api/favorites; hati berfungsi di Detail dan modal edit) (migrasi 007).
3. D6: Profil, edit profil, aksen profil (backend migrasi 008), favorites di profil.
4. D7: Login dan Register.
5. D8: poles (kondisi kosong, error, loading, aksesibilitas, konfirmasi perubahan belum disimpan).
6. L3: pesan 500 generik di produksi.
7. Phase 3: posts, comments, likes, upload gambar, avatar dan banner.

## 5. Pengingat dan Utang Penting

- DROP manual `animes_legacy` pada atau setelah 2026-12-16, setelah backup, di luar runner migrasi. Lalu hapus tests/base-legacy-animes.sql, rapikan project_akhir_blk.sql dan migrasi 001/002, dan catat di sini.
- Dua perangkat (Windows dan Linux): setelah `git pull` jalankan `pnpm install` bila perlu dan `pnpm migrate` (backup dulu). Migrasi terbaru: 006 (rewatches). `.env`, `.env.test`, dan isi database per perangkat; wajib ada CORS_ORIGINS, COOKIE_SECURE, COOKIE_SAMESITE.
- Skrip sekali pakai `pnpm catalog:refresh` (T1): jalankan `--dry-run` lalu sungguhan di tiap perangkat (backup dulu). Setelah itu skrip, fungsi refreshCatalog dan getAnimeBatches, serta tesnya boleh dihapus.
- Sebelum produksi: COOKIE_SECURE=true, HTTPS, CORS_ORIGINS produksi, frontend dan backend satu domain induk, NODE_ENV=production, TRUST_PROXY sesuai jumlah proxy, pembatas laju di memori (Redis bila multi-instance), dan L3 (500 generik).
- Detail (D4B): sidebar membaca season, seasonYear, popularity, favourites, source, studios, externalLinks (dan trailer) dari GET /catalog/anime/:id; bila tampil "-" untuk anime yang seharusnya punya data, perluas query AniList di backend dan perbarui API.md. Trailer, Relations, Characters, dan Favorites masih placeholder.
- Frontend belum punya test runner (UI diuji manual). Pratinjau /design belum memuat komponen baru D5A. Menutup modal edit tidak meminta konfirmasi perubahan yang belum disimpan (D8).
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
- Desain: DESIGN.md (D0), fondasi (D1), kerangka (D2), Home (D3A sampai D3D), Detail (D4, D4b, D4c). Terjemahan: T1 (judul romaji), L1 (frontend), L2 (pesan server).
- Watchlist: W1 (Total Rewatches, migrasi 006).

- **2026-12-04** — D5B (MyList: tabel gabungan, filter status, urut, kartu)
  - Selesai: MyList memuat judul "My List" dan jumlah, bagian Currently Watching (AnimeCard tidak berubah), dan satu bagian berisi semua status. Select Status memuat jumlah per status; keadaan (?status, ?sort, ?dir) di URL dengan replace, parameter default dihilangkan. Urut ala file explorer (klik kolom baru = naik, klik lagi = bergantian); skor dan tier kosong selalu di akhir. Di lg ke atas: tabel semantik tanpa kolom Status dan Actions; garis kiri berwarna menandai status; catatan di bawah judul; ikon aksi muncul saat hover atau fokus di atas poster (Plan to Watch: Play "Start watching" yang langsung mengubah status ke watching lewat PUT, dan Pensil; status lain: Pensil). Header "#" mengurutkan berdasarkan status. Di bawah lg: kartu poster bergaya katalog Home (2/3/4 kolom; baris atas skor, tier, rewatches, tipe; bawah "x/y eps" dan teks status; ikon aksi di pojok kanan bawah poster; catatan lewat tombol di kiri judul; tanpa tanggal dan bar progres) dan select "Sort by" dengan tombol arah. Keadaan loading (Skeleton), kosong, dan filter tanpa hasil. formatIsoDate ditambahkan.
  - File diubah: frontend/src/components/features/anime/AnimeList.jsx, frontend/src/pages/MyList.jsx, frontend/src/components/common/icons.jsx (ArrowUp, ArrowDown, Repeat, StickyNote), frontend/src/utils/{formatDate,animeLabels}.js, frontend/src/components/features/anime/{AnimeCard,AnimeList}.jsx
  - File baru: frontend/src/features/watchlist/{MyListControls,MyListTable,MyListCardRow,MyListParts,MyListSkeleton}.jsx, frontend/src/features/watchlist/{useMyListView,sortAnime,statusFilters}.js
  - File dihapus: components/features/anime/{AnimeSection,AnimeTable,AnimeTableRow}.jsx
  - Keputusan baru: AnimeList tetap pemilik data dan aksi; handleStartWatching memakai handleUpdate (PUT penuh tanpa rewatches). Delete tidak ada lagi di tabel dan kartu MyList (hanya lewat modal edit; AnimeCard Currently Watching tetap punya Delete sampai D5C). Aksi tabel hanya tampil saat hover atau fokus (pengecualian disengaja dari aturan "tanpa fungsi hover saja"; keyboard tetap bisa lewat focus-within, status dibaca lewat teks sr-only). Poster putih di atas scrim gelap adalah pengecualian token. Status di tabel hanya lewat warna garis kiri. Kolom Rewatches dan Added ada di tabel. Arah default: added desc, lainnya asc. Status di URL memakai kunci "plan". Tabel dan kartu sama-sama ada di DOM (hidden lg:block / lg:hidden); grid kartu memakai getLayoutClasses("grid"). STATUS_FILTERS dipisah ke statusFilters.js. watchStatus() di animeLabels.js memetakan status watchlist ke label, nada Badge, warna garis, dan warna teks. Tanpa perubahan backend, API.md, rute, atau library. AnimeList: state dan fungsi konfirmasi hapus dari baris/kartu (deleteTarget, handleDelete, ConfirmDialog) dihapus karena tidak ada lagi pemicunya; hapus kini hanya lewat modal edit (deleteAnime dan handleDeleteFromModal tetap).
  - Berikutnya: D5C (Currently Watching diperkaya, 2 kolom di laptop), D5D, F1.
- **2026-12-04** — D5C (Currently Watching diperkaya)
  - Selesai: AnimeCard dibangun ulang berbasis token (tanpa slate/dark:): poster kiri (w-24, sm:w-32; fallback "No image"), judul tautan ke /anime/<external_id> lewat getAnimeTitle({ romaji: anim_title }), baris tipe dan "Added <tanggal>", My Score dan Tier di kanan atas, progres (bar role="progressbar", persen dibulatkan ke bawah, sisa episode, "Total episodes unknown" bila total 0), lencana status, pratinjau catatan 2 baris (teks biasa) atau tautan "Add a note", tombol "+1 episode" dan Edit (tinggi 44px, cincin fokus accent). Tombol Delete dihapus dari kartu (keputusan D5B: hapus lewat modal edit). Grid Currently Watching: 1 kolom di bawah lg, 2 kolom di lg ke atas. Teks kartu berbahasa Inggris.
  - File diubah: frontend/src/components/features/anime/{AnimeCard,AnimeList}.jsx
  - Keputusan baru: formatIsoDate disatukan di utils/formatDate.js (named export; tidak valid mengembalikan "-"); AnimeCard menyembunyikan baris "Added" bila anim_created_at kosong.
  - Berikutnya: D5D (WatchlistProvider, hati placeholder), lalu F1..
- **2026-12-05** — D5D (WatchlistProvider, "In your list" di Detail, hati placeholder)
  - Selesai: WatchlistProvider menyimpan seluruh daftar milik pengguna (GET /anime) satu kali per sesi login. Daftar dikosongkan saat logout dan tanpa request saat anonim. Data terikat user.id agar tidak bocor antar akun. Menyediakan items, loading, error, findByExternalId (Number), add, update, increment, remove, refresh. AnimeList berhenti fetch sendiri dan membaca dari provider (tampilan dan perilaku MyList sama). useAddToList memakai provider.add dan memanggil refresh() saat 409. AnimeHero: bila anime sudah ada di list tampil Badge "In your list: <status>" (nada dari watchStatus) dan tombol "Edit entry" yang membuka EditAnimeModal; bila belum, tombol tambah seperti sebelumnya (nonaktif selama daftar dimuat). Bookmark di Detail diganti hati "Favorite" (placeholder, tanpa request).
  - File diubah: frontend/src/main.jsx, frontend/src/features/watchlist/useAddToList.js, frontend/src/components/features/anime/AnimeList.jsx (hapus fetch, state daftar, deleteAnime, dan blok komentar ConfirmDialog), frontend/src/features/anime/AnimeHero.jsx, frontend/src/components/common/icons.jsx (hapus Bookmark)
  - File baru: frontend/src/features/watchlist/{WatchlistContext.js, WatchlistProvider.jsx, useWatchlist.js}
  - Keputusan baru: mutasi provider melempar Error(message) dengan properti .status (pesan server atau fallback Inggris). Alert +1 episode di MyList dipertahankan (perilaku lama). Daftar di-cache selama sesi; perubahan dari perangkat lain baru terlihat setelah refresh halaman. Bila add selesai saat muat awal belum rampung, provider memanggil refresh() sekali. FeaturedSlide (Home) tidak diubah dan tetap memakai state "In your list" lokal. Tanpa perubahan backend, API.md, rute, atau library.
  - Berikutnya: F1 (Favorites: backend user_favorites dan /api/favorites; hati di AnimeHero dan EditAnimeModal berfungsi), D4B (opsional), lalu D6, D7, D8.
- **2026-12-05** — F1A (Favorit anime: backend)
  - Selesai: migrasi 007 (tabel user_favorite_anime: us_id, anime_id → anime_catalog.id, UNIQUE per user dan anime, FK CASCADE). Modul modules/favorites (controller-service-model, index.mjs mengekspor createFavoritesRoutes, listFavoriteAnime(userId), MAX_FAVORITE_ANIME). Endpoint GET /favorites/anime, PUT dan DELETE /favorites/anime/:externalId (auth + CSRF, idempotent). Maks 10 favorit per user (409 bila penuh). Pembatas laju favorite 60/15 menit per user, satu instance untuk PUT dan DELETE. Tes favorites.test.mjs (termasuk batas dan 11 PUT paralel).
  - File diubah: backend/src/app.mjs, backend/src/config/{rateLimit,env}.mjs, backend/.env.example, backend/tests/support/db.mjs, API.md
  - File baru: backend/src/db/migrations/007_create_user_favorite_anime.sql, backend/src/modules/favorites/{index,favorites.controller,favorites.service,favorites.model,favorites.routes,favorites.validator}.mjs, backend/tests/favorites.test.mjs
  - Keputusan baru: kunci favorit = anime_catalog.id (dari externalId), independen dari user_anime. PUT: cek sudah-favorit (200 tanpa AniList), cek batas awal (409 tanpa AniList), ensureCatalogEntry (fungsi yang sama dengan POST /anime), lalu transaksi dengan SELECT ... FOR UPDATE pada baris users dan hitung ulang. AniList tidak pernah dipanggil di dalam transaksi. Urutan GET: created_at DESC, id DESC. base-schema.sql dan project_akhir_blk.sql tidak diubah (hanya tabel dasar, tabel lain dibuat migrasi). Visibilitas favorit ke pengguna lain mengikuti privasi profil, ditentukan di D6 (endpoint publik belum ada). Migrasi aksen profil D6 menjadi 008. PRD dan DESIGN.md disesuaikan (nama tabel dan path). Favorit karakter (maks 20) tugas terpisah nanti, memakai path /favorites/characters dan modul yang sama.
  - Wajib dilakukan sendiri: pnpm migrate (backup dulu) di Windows dan Linux. Variabel RATE_LIMIT_FAVORITE_MAX dan \_WINDOW_MIN bersifat opsional.
  - Berikutnya: F1B (frontend: hati berfungsi di AnimeHero dan EditAnimeModal lewat GET dan PUT dan DELETE /favorites/anime; muat daftar favorit sekali per sesi seperti WatchlistProvider; tangani 409 dan 429), lalu D4B (opsional), D6 (profil, aksen profil migrasi 008, favorit di profil sesuai privasi), D7, D8.
