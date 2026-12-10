# PROGRESS.md — AniSphere (ringkas)

> Baca di awal setiap chat. Berisi kondisi sekarang, keputusan, rencana, dan pengingat penting.
> Struktur kode, database, utang teknis lengkap, dan riwayat penuh ada di `docs/PROGRESS-DETAIL.md` (repo saja; lampirkan ke chat hanya bila tugasnya membutuhkan).
> Dokumen lain: `API.md` (kontrak API), `DESIGN.md` (desain), PRD (target). Ringkas ini diperbarui 2026-12-10.

## 1. Posisi Saat Ini

- **Phase aktif:** Phase 2 selesai. Fase desain: D0 sampai D5D selesai. L1 selesai (kerangka). F1A dan F1B selesai, D6A, D6B-1, D6B-2, D6B-3, D4B-1, D4B-2, D4B-3, F2A, F2B.
- **Sedang dikerjakan:** -
- **Berikutnya:** D6C-1 (BE), D6C (FE), D7, D8, L3, Phase 3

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
- Favorit: anime maks 10 per user (409 bila lewat); Tabel user_favorite_anime, path /favorites/anime. Favorit dan anime list pengguna terlihat orang lain mengikuti profil publik/privat; detail di D6.
- Karakter favorit (F2A): katalog karakter bersama (character_catalog) diisi server dari AniList saat pertama difavoritkan (hanya name.full, name.native, image.large; tanpa penyegaran); tabel user_favorite_characters; maks 20 (409); POST /favorites/characters (body externalId), DELETE /favorites/characters/:externalId, GET /favorites/characters; publik lewat /users/:username/favorites/characters; privasi seperti favorit anime.
- Karakter di Detail: endpoint terpisah GET /catalog/anime/:id/characters (page, perPage 1-25); 10 item di Detail, 24 per halaman di /anime/:id/characters (?page=); kartu menampilkan semua pengisi suara Jepang; id karakter AniList = kunci F2. Kerangka Detail dipakai bersama lewat AnimeDetailFrame.
- Trailer: modal embed youtube-nocookie/dailymotion, tanpa autoplay, tombol sumber di tab baru.
- Karakter favorit (F2B): CharacterFavoritesProvider terpisah dari FavoritesProvider (bentuk data dan batas berbeda); state berubah hanya setelah server sukses (tanpa update optimistis); tamu diarahkan ke /login dengan state.from.

## 4. Rencana Berikutnya

Selesai: Phase 0 (keamanan, migrasi, test runner, cookie + CSRF, rate limiter), refactor modules/, Phase 2 (profil dan follow), desain D0 sampai D4, T1 (judul romaji), L1 dan L2 (terjemahan), W1 (Total Rewatches), D5A (modal edit baru), D5B (MyList: tabel gabungan), D5C, D5D, F1A, F1B, D6A, D6B-1, D6B-2, D6B-3, D4B-1, batas displayName 20, D4B-2, D4B-3, F2A, F2B.

Urutan yang tersisa:

1. D6C-1 (backend kecil): ?limit= pada GET /users/:username/anime dan memastikan datanya cukup.
2. D6C-2 (frontend): kartu "Last anime updates", halaman list publik read-only, dan tombol "Anime list" pengunjung (ganti ComingSoonButton).
3. D7: Login dan Register.
4. D8: poles (kondisi kosong, error, loading, aksesibilitas, konfirmasi perubahan belum disimpan).
5. L3: pesan 500 generik di produksi.
6. Phase 3: posts, comments, likes, upload gambar, avatar dan banner.
7. Relations di Detail (tugas kecil, belum dijadwalkan).

## 5. Pengingat dan Utang Penting

- DROP manual `animes_legacy` pada atau setelah 2026-12-16, setelah backup, di luar runner migrasi. Lalu hapus tests/base-legacy-animes.sql, rapikan project_akhir_blk.sql dan migrasi 001/002, dan catat di sini.
- Dua perangkat (Windows dan Linux): setelah `git pull` jalankan `pnpm install` bila perlu dan `pnpm migrate` (backup dulu). Migrasi terbaru: 009. `.env`, `.env.test`, dan isi database per perangkat; wajib ada CORS_ORIGINS, COOKIE_SECURE, COOKIE_SAMESITE.
- Skrip sekali pakai `pnpm catalog:refresh` (T1): jalankan `--dry-run` lalu sungguhan di tiap perangkat (backup dulu). Setelah itu skrip, fungsi refreshCatalog dan getAnimeBatches, serta tesnya boleh dihapus.
- Sebelum produksi: COOKIE_SECURE=true, HTTPS, CORS_ORIGINS produksi, frontend dan backend satu domain induk, NODE_ENV=production, TRUST_PROXY sesuai jumlah proxy, pembatas laju di memori (Redis bila multi-instance), dan L3 (500 generik); bila memasang CSP, izinkan frame-src https://www.youtube-nocookie.com https://www.dailymotion.com dan img-src untuk host thumbnail trailer (i.ytimg.com).
- Detail: sidebar, Characters (10 item), dan Trailer sudah berdata (D4B-1); Relations masih placeholder.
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
- Desain lanjutan: D5A (modal edit baru), D5B (MyList: tabel gabungan, filter, urut, kartu), D5C (Currently Watching diperkaya), D5D (WatchlistProvider, "In your list" di Detail, hati placeholder), D6B-1 (Profil: kerangka, aksen, status, terjemahan, picker aksen), D6B-2 (Profil: statistik dan distribusi skor), D6B-3 (Profil: favorit anime, Characters placeholder), D4B-1 (Detail: sidebar, Characters, Trailer), D4B-2 (halaman All characters).
- Favorit dan profil (backend): F1A (favorit anime, migrasi 007), D6A (aksen profil migrasi 008, favorit dan list publik). Favorit (frontend): F1B (hati berfungsi); Profil: batas displayName 20 (di service, bukan Zod).

- **2026-12-09** — D4B-3 (modal trailer di Detail)
  - Selesai: tombol Trailer kini membuka Modal bersama berisi iframe embed 16:9 (YouTube via youtube-nocookie.com, Dailymotion via dailymotion.com), tanpa autoplay; iframe hanya dibuat saat modal terbuka. Footer: "Watch on YouTube/Dailymotion" (tab baru) dan teks bantu di bawah video. Fokus kembali ke tombol saat ditutup. Thumbnail hover dipertahankan. Berlaku di Detail dan /anime/:id/characters (lewat AnimeHero). Membalik keputusan D4B-1 "trailer tanpa embed".
  - File diubah: frontend/src/features/anime/{TrailerButton.jsx, AnimeHero.jsx}, docs/DESIGN.md
  - File baru: frontend/src/features/anime/trailerSource.js
  - Keputusan baru: validasi site dan id dipindah ke trailerSource.js (getTrailerSource); TrailerButton menerima site, videoId, thumbnail, title (bukan url dan siteLabel). API Modal tidak diubah. Tanpa atribut sandbox pada iframe (tidak bisa diuji; opsi tercatat di bawah). Tombol sumber memakai LINK_BUTTON_SECONDARY (utang "kelas manual TrailerButton" dari D4B-1 selesai).
  - Utang: getTrailer di utils/animeLabels.js masih mengembalikan url dan siteLabel yang kini tidak dipakai (sederhanakan di D8). Coba sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox" setelah embed terverifikasi. Embed bisa diblokir pemilik video dan tidak terdeteksi (hanya ada teks bantu). Thumbnail hover tetap tidak muncul di ponsel (sentuh langsung membuka modal). Modal di ponsel berupa lembar bawah, bukan layar penuh.
  - Pengingat "Sebelum produksi": index.html dan vite.config.js tidak punya Content-Security-Policy (sudah diperiksa 2026-12-09), jadi embed tidak terblokir saat ini. Jika nanti memasang CSP (header di server produksi, bukan di Vite), izinkan frame-src https://www.youtube-nocookie.com https://www.dailymotion.com dan img-src untuk host thumbnail trailer (AniList mengirim thumbnail dari i.ytimg.com untuk YouTube).
  - Berikutnya: F2 (karakter favorit, maks 20), D6C, D7, D8, L3, tugas kecil Relations di Detail. Pengingat tetap: DROP manual animes_legacy pada atau setelah 2026-12-16, setelah backup.
- **2026-12-09** — F2A (karakter favorit, backend)
  - Selesai: migrasi 009 (character_catalog dan user_favorite_characters). getCharacterById di integrations/anilist (query Character(id), cache 5 menit, 404 jadi "Character not found on AniList", 429/502/504 sama seperti detail anime). ensureCharacterEntry di modules/anime (AniList dipanggil hanya bila karakter belum ada di katalog; tanpa penyegaran). Endpoint GET, POST /favorites/characters dan DELETE /favorites/characters/:externalId (auth + CSRF, idempotent, maks 20, 409 bila penuh, transaksi dengan kunci per user). GET /users/:username/favorites/characters (privasi sama dengan favorit anime). Limiter baru favoriteCharacter (60/15 menit per user, bersama untuk POST dan DELETE). Tes favorite-characters.test.mjs lolos.
  - File diubah: backend/src/integrations/anilist/{anilist.client,anilist.format,index}.mjs, backend/src/modules/anime/index.mjs, backend/src/modules/favorites/{favorites.controller,favorites.routes,favorites.validator,index}.mjs, backend/src/modules/users/{users.service,users.controller,users.routes}.mjs, backend/src/config/{env,rateLimit}.mjs, backend/tests/support/{db,anilist}.mjs, API.md, PRD bagian 5
  - File baru: backend/src/db/migrations/009_create_character_catalog_and_favorite_characters.sql, backend/src/modules/anime/character.catalog.service.mjs, backend/src/modules/favorites/{favorites.characters.model,favorites.characters.service}.mjs, backend/tests/favorite-characters.test.mjs
  - Keputusan baru: POST selalu 200 (baru atau duplikat), respons daftar memakai results dan limit (20) di level atas seperti F1A. Katalog karakter disimpan dengan kunci unik external_id (ID AniList) dan hanya menyimpan name.full, name.native, image.large. Nama: full, lalu native, lalu "Unknown". Metadata katalog tidak pernah disegarkan (di luar lingkup). GET publik berbagi limiter userLists dengan dua endpoint daftar profil lain. Variabel env opsional baru: RATE_LIMIT_FAVORITE_CHARACTER_MAX dan RATE_LIMIT_FAVORITE_CHARACTER_WINDOW_MIN (default 60 per 15 menit). Tes body: externalId teks seperti "5" ditolak (wajib number).
  - Utang: model dan service favorit karakter menduplikasi pola favorit anime (addWithLimit, cek batas); bisa disatukan jadi pembuat generik bila ada jenis favorit ketiga. Baris katalog karakter tidak pernah diperbarui (nama atau gambar lama bisa basi). Karakter hanya bisa difavoritkan lewat ID, belum ada pengecekan bahwa karakter berasal dari anime tertentu.
  - Berikutnya: F2B (hati di kartu karakter, kartu Characters di profil; ganti CharacterFavoriteButton placeholder), D6C, D7, D8, L3, Relations. Pengingat tetap: DROP manual animes_legacy pada atau setelah 2026-12-16, setelah backup.
- **2026-12-10** — F2B (karakter favorit, frontend)
  - Selesai: provider terpisah untuk karakter favorit (dimuat sekali per user.id, kosong saat logout, tanpa request saat anonim, pending per karakter, anti klik ganda). CharacterFavoriteButton kini nyata: aria-pressed, label "Add/Remove <nama> to/from favorites", tamu ke /login dengan state.from, error 409/404/429/502/504/jaringan/403 ditampilkan; sinkron antara Detail dan All characters. Profil: kartu "Characters (n/20)" menggantikan placeholder (skeleton, kosong untuk pemilik dan pengunjung, error dengan Retry kecuali 403, 429 memakai pesan server); profil privat milik orang lain tanpa kartu dan tanpa request.
  - File diubah: frontend/src/main.jsx, frontend/src/features/anime/{CharacterFavoriteButton,CharacterCard,AnimeHero}.jsx, frontend/src/features/profile/{profileApi.js,ProfileFavorites.jsx}, frontend/src/pages/Profile.jsx, docs/DESIGN.md
  - File baru: frontend/src/features/favorites/{CharacterFavoritesContext.js,CharacterFavoritesProvider.jsx,useCharacterFavorites.js}, frontend/src/features/profile/{useProfileCharacterFavorites.js,FavoriteCharacterItem.jsx,FavoriteCharactersCard.jsx}
  - File dihapus: tidak ada. Kode berkomentar di AnimeHero.jsx (import ComingSoonButton dan blok tombol add lama) dibuang.
  - Keputusan baru: FavoritesProvider (anime) tidak diubah; karakter punya provider sendiri (bentuk data dan batas berbeda, error muat terpisah). State berubah hanya setelah server sukses (tanpa update optimistis), jadi gagal = hati tetap seperti semula. Pesan error hati karakter berupa balon position:fixed (kartu overflow-hidden) plus region aria-live. Bookmark: git grep tidak menemukan apa pun (sudah hilang). ComingSoonButton.jsx DIPERTAHANKAN karena dipakai ProfileActions.jsx (tombol "Anime list", sampai D6C).
  - Utang: pola run/pending/inFlight terduplikasi di FavoritesProvider dan CharacterFavoritesProvider (satukan bila ada jenis ketiga). FavoriteSkeleton/FavoriteError (anime) dan CharactersSkeleton/CharactersError duplikat, begitu juga toFavoritesError di dua hook profil (satukan di D8). Profil memuat ulang daftar karakter hanya saat dibuka (tidak ikut berubah bila hati diubah di tab lain). Balon pesan fixed tidak mengikuti scroll (hilang sendiri setelah 6 detik). Karakter tanpa tautan (halaman karakter di luar lingkup). Baris katalog karakter tidak disegarkan (utang F2A).
  - Berikutnya: D6C, D7, D8, L3, Relations. Pengingat tetap: DROP manual animes_legacy pada atau setelah 2026-12-16, setelah backup.
