# PROGRESS.md — AniSphere (ringkas)

> Baca di awal setiap chat. Berisi kondisi sekarang, keputusan, rencana, dan pengingat penting.
> Struktur kode, database, utang teknis lengkap, dan riwayat penuh ada di `docs/PROGRESS-DETAIL.md` (repo saja; lampirkan ke chat hanya bila tugasnya membutuhkan).
> Dokumen lain: `API.md` (kontrak API), `DESIGN.md` (desain), PRD (target). Ringkas ini diperbarui 2026-12-08.

## 1. Posisi Saat Ini

- **Phase aktif:** Phase 2 selesai. Fase desain: D0 sampai D5D selesai. L1 selesai (kerangka). F1A dan F1B selesai, D6A, D6B-1, D6B-2, D6B-3 selesai, D4B-1.
- **Sedang dikerjakan:** -
- **Berikutnya:** D4B-2 (halaman All characters); lalu F2, D6C, D7, D8, L3, Phase 3.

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
- Karakter di Detail: endpoint terpisah GET /catalog/anime/:id/characters (page, perPage 1-25), 10 item di Detail, pengisi suara Jepang saja, id karakter AniList = kunci F2.

## 4. Rencana Berikutnya

Selesai: Phase 0 (keamanan, migrasi, test runner, cookie + CSRF, rate limiter), refactor modules/, Phase 2 (profil dan follow), desain D0 sampai D4, T1 (judul romaji), L1 dan L2 (terjemahan), W1 (Total Rewatches), D5A (modal edit baru), D5B (MyList: tabel gabungan), D5C, D5D, F1A, F1B, D6A, D6B-1, D6B-2, D6B-3, D4B-1, batas displayName 20.

Urutan yang tersisa:

1. D4B-2: halaman All characters (/anime/:id/characters, berpaginasi). Relations di Detail masih placeholder; jadwalkan sebagai tugas kecil.
2. F2: karakter favorit (maks 20), setelah Characters di Detail punya data.
3. D6C: halaman list publik read-only (GET /users/:username/anime), dan ?limit= di backend untuk "Last anime updates".
4. D7: Login dan Register.
5. D8: poles (kondisi kosong, error, loading, aksesibilitas, konfirmasi perubahan belum disimpan).
6. L3: pesan 500 generik di produksi.
7. Phase 3: posts, comments, likes, upload gambar, avatar dan banner.

## 5. Pengingat dan Utang Penting

- DROP manual `animes_legacy` pada atau setelah 2026-12-16, setelah backup, di luar runner migrasi. Lalu hapus tests/base-legacy-animes.sql, rapikan project_akhir_blk.sql dan migrasi 001/002, dan catat di sini.
- Dua perangkat (Windows dan Linux): setelah `git pull` jalankan `pnpm install` bila perlu dan `pnpm migrate` (backup dulu). Migrasi terbaru: 008. `.env`, `.env.test`, dan isi database per perangkat; wajib ada CORS_ORIGINS, COOKIE_SECURE, COOKIE_SAMESITE.
- Skrip sekali pakai `pnpm catalog:refresh` (T1): jalankan `--dry-run` lalu sungguhan di tiap perangkat (backup dulu). Setelah itu skrip, fungsi refreshCatalog dan getAnimeBatches, serta tesnya boleh dihapus.
- Sebelum produksi: COOKIE_SECURE=true, HTTPS, CORS_ORIGINS produksi, frontend dan backend satu domain induk, NODE_ENV=production, TRUST_PROXY sesuai jumlah proxy, pembatas laju di memori (Redis bila multi-instance), dan L3 (500 generik).
- Detail: sidebar, Characters (10 item), dan Trailer sudah berdata (D4B-1); Relations masih placeholder. Thumbnail trailer hanya muncul saat hover atau fokus, jadi tinjau di ponsel (D8). ComingSoonButton.jsx kemungkinan tidak dipakai lagi; hapus bila git grep -n ComingSoonButton -- frontend/src tidak menemukan pemakai. CharacterFavoriteButton.jsx adalah placeholder dan diganti versi features/favorites/ di F2.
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
- Desain lanjutan: D5A (modal edit baru), D5B (MyList: tabel gabungan, filter, urut, kartu), D5C (Currently Watching diperkaya), D5D (WatchlistProvider, "In your list" di Detail, hati placeholder), D6B-1 (Profil: kerangka, aksen, status, terjemahan, picker aksen).
- Favorit dan profil (backend): F1A (favorit anime, migrasi 007), D6A (aksen profil migrasi 008, favorit dan list publik). Favorit (frontend): F1B (hati berfungsi); Profil: batas displayName 20 (di service, bukan Zod).

- **2026-12-07** — D6B-2 (Profil: statistik dan distribusi skor)
  - Selesai: ProfileStats ditulis ulang: H2 "Statistics" berisi kartu "Anime stats" (bar status bertumpuk dekoratif, legenda berisi jumlah, tiga angka: Total entries, Episodes watched, Mean score) dan kartu "Last anime updates" (placeholder Coming soon, tanpa request). Xl dua kolom, di bawah xl bertumpuk. ScoreDistribution ditulis ulang sebagai H2 "Score distribution": tabel skor 10 sampai 1 (caption sr-only, header baris dan kolom), bar bg-profile-accent, jumlah, persen, lalu Mean score, Total scores, dan catatan skor desimal. Keadaan kosong: bar kosong dengan pesan sesuai isSelf, "No scored anime yet.", tanpa NaN. Semua teks stats berbahasa Inggris.
  - File diubah: frontend/src/pages/Profile.jsx (kirim isSelf ke ProfileStats), frontend/src/utils/animeLabels.js (field fill di WATCH_STATUS), frontend/src/features/profile/{ProfileStats,ScoreDistribution}.jsx (ditulis ulang)
  - File baru: frontend/src/features/profile/{AnimeStatsCard,LastAnimeUpdatesCard}.jsx, frontend/src/utils/formatNumber.js (formatNumber, formatMeanScore)
  - Keputusan baru: lebar segmen bar status = flex proporsional terhadap jumlah empat status (bukan stats.total, karena total bisa memuat status lain di luar empat); angka Total entries tetap stats.total. Panjang bar distribusi = jumlah / jumlah terbesar; persen = round(jumlah / total skor). Total scores dihitung di klien dari jumlah 10 kunci scoreDistribution. Distribusi memakai <table> agar tiap angka punya konteks (skor, Entries, Share). Warna isian status lewat field fill di watchStatus() (bg-accent, bg-success, bg-attention, bg-danger). Tanpa perubahan backend, API.md, rute, atau library. Bila layout xl terasa sempit, ganti xl:grid-cols-2 menjadi 2xl:grid-cols-2 di ProfileStats.
  - Berikutnya: D6B-3 (favorit dan tombol Anime List berfungsi; GET /users/:username/favorites/anime dan /anime, tangani 403 profil privat dan 429). Lalu F2, D4B (opsional), D7, D8. DROP manual animes_legacy pada atau setelah 2026-12-16 setelah backup.
- **2026-12-07** — D6B-3 (Profil: favorit anime, Characters placeholder)
  - Selesai: bagian "Favorites" (H2) di bawah Score distribution, berisi kartu "Anime (n/limit)" dan kartu "Characters" (placeholder Coming soon). Kartu anime: satu tautan per item ke /anime/<externalId>, poster 48x72 (alt kosong, lazy, fallback "No image"), judul lewat getAnimeTitle (maks 2 baris), keterangan "<tipe> · <n> eps" ("? eps" bila total 0 atau kosong); 1 kolom di ponsel, 2 kolom dari sm. State: skeleton setinggi kartu asli, kosong (pemilik: pesan + tautan "Browse anime"; pengunjung: "No favorite anime yet."), error umum, 429 (pesan server), 403 (pesan privat, tanpa Retry), 404 sebagai error umum, semua dengan Retry kecuali 403. Profil privat milik orang lain: bagian tidak dirender dan tidak ada request.
  - File diubah: frontend/src/pages/Profile.jsx, frontend/src/features/profile/{profileApi.js, ProfileStats.jsx}
  - File baru: frontend/src/features/profile/{useProfileFavorites.js, ProfileFavorites.jsx, FavoriteAnimeItem.jsx, ComingSoonListCard.jsx}
  - File dihapus: frontend/src/features/profile/LastAnimeUpdatesCard.jsx (digantikan ComingSoonListCard)
  - Keputusan baru: hook dipanggil di Profile.jsx dengan enabled = profil dimuat dan (isSelf atau tidak privat); request berjalan sekali tiap halaman profil dibuka, jadi pemilik selalu melihat favorit terbaru (tanpa cache bersama, tanpa FavoritesProvider). Kunci hasil = percobaan:userId:username (lebih ketat dari username saja, mengikuti useProfile). Judul "Anime (n/limit)" hanya menampilkan angka setelah data siap, selain itu "Anime". Placeholder "Last anime updates" dan "Characters" memakai satu komponen ComingSoonListCard (headingId wajib unik). Tidak ada perubahan backend, API.md, rute, atau library.
  - Berikutnya: D4B (opsional, field tambahan GET /catalog/anime/:id termasuk Characters; prasyarat F2), lalu F2 (karakter favorit, maks 20), D6C (halaman list publik read-only dan ?limit= untuk "Last anime updates"), D7, D8. Pengingat tetap: DROP manual animes_legacy pada atau setelah 2026-12-16, setelah backup.
- **2026-12-08** — D4B-1 (Detail: sidebar, Characters, Trailer)
  - Selesai: penyebab "-" di sidebar = ANIME_DETAIL_QUERY tidak meminta season, seasonYear, source, studios, popularity, favourites, externalLinks, trailer (format.mjs tidak terlibat); semuanya ditambah, plus coverImage.color (dibaca AnimeHero untuk gradien tapi tidak pernah dikirim). Endpoint baru GET /catalog/anime/:id/characters (page, perPage 1-25, default 10; pengisi suara Jepang dari AniList dengan penyaringan languageV2 di server; cache 5 menit per id:page:perPage). Frontend: useAnimeCharacters (terpisah dari useAnimeDetail), AnimeCharacters dan CharacterCard (skeleton, kosong, error + Retry, termasuk 429), TrailerButton (youtube/dailymotion saja, tab baru, thumbnail muncul saat hover/fokus). Sidebar: Source dirapikan (title case), Popularity dan Favorites lewat formatNumber, "-" hanya bila null. API.md diperbarui (bentuk Media, endpoint characters, perbaikan a/b/c).
  - File diubah: backend/src/integrations/anilist/{anilist.client,anilist.format,index}.mjs, backend/src/modules/anime/{anime.controller,anime.routes,anime.validator}.mjs, frontend/src/features/anime/{AnimeCharacters,AnimeHero,AnimeInfoSidebar}.jsx, frontend/src/pages/AnimeDetail.jsx, frontend/src/utils/animeLabels.js, API.md
  - File baru: backend/tests/catalog-characters.test.mjs, frontend/src/features/anime/{useAnimeCharacters.js,CharacterCard.jsx,TrailerButton.jsx,CharacterFavoriteButton.jsx}
  - Keputusan baru: id karakter AniList dipertahankan apa adanya (kunci F2). Halaman Detail kini memicu 2 request katalog (detail + karakter) dan tetap di bawah batas 60 per menit; tanpa pembatas baru. getAnimeCharacters memakai requestAniList dan pemetaan error yang sama dengan detail (helper toAnimeId dipakai bersama). Hanya pengisi suara Jepang pertama yang ditampilkan di kartu. Trailer tanpa embed; thumbnail hanya https. Kartu karakter belum bisa diklik dan tidak ada tautan "All characters".
  - Utang: ComingSoonButton.jsx tidak dipakai lagi di AnimeHero; cari pemakai lain (grep), jika tidak ada hapus. TrailerButton memakai kelas manual karena Button tidak merender anchor; bisa disatukan lewat linkButtonClasses.js nanti (D8). Characters hanya halaman 1 (10 item). Thumbnail trailer dimuat dari host pihak ketiga (lazy) saat Detail dibuka. Relations masih placeholder; features/anime/CharacterFavoriteButton.jsx adalah placeholder dan akan diganti versi features/favorites/ di F2.
  - Berikutnya: D4B-2 (halaman All characters), F2 (karakter favorit, maks 20), D6C, D7, D8, L3. Pengingat tetap: DROP manual animes_legacy pada atau setelah 2026-12-16, setelah backup.
