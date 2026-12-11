# PROGRESS.md — AniSphere (ringkas)

> Baca di awal setiap chat. Berisi kondisi sekarang, keputusan, rencana, dan pengingat penting.
> Struktur kode, database, utang teknis lengkap, dan riwayat penuh ada di `docs/PROGRESS-DETAIL.md` (repo saja; lampirkan ke chat hanya bila tugasnya membutuhkan).
> Dokumen lain: `API.md` (kontrak API), `DESIGN.md` (desain), PRD (target). Ringkas ini diperbarui 2026-12-11.

## 1. Posisi Saat Ini

- **Phase aktif:** Phase 2 selesai. Fase desain: D0 sampai D5D selesai. L1 selesai (kerangka). F1A dan F1B selesai, D6A, D6B-1, D6B-2, D6B-3, D4B-1, D4B-2, D4B-3, F2A, F2B, D6C-1, D6C-2.
- **Sedang dikerjakan:** -
- **Berikutnya:** D6C-3, D7, D8, L3, Phase 3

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
- Favorit: anime maks 10 per user (409 bila lewat). Tabel user_favorite_anime, path /favorites/anime. Favorit dan anime list pengguna terlihat orang lain mengikuti profil publik/privat; detail di D6.
- Karakter favorit (F2A): katalog karakter bersama (character_catalog) diisi server dari AniList saat pertama difavoritkan (hanya name.full, name.native, image.large; tanpa penyegaran); tabel user_favorite_characters; maks 20 (409); POST /favorites/characters (body externalId), DELETE /favorites/characters/:externalId, GET /favorites/characters; publik lewat /users/:username/favorites/characters; privasi seperti favorit anime.
- Karakter di Detail: endpoint terpisah GET /catalog/anime/:id/characters (page, perPage 1-25); 10 item di Detail, 24 per halaman di /anime/:id/characters (?page=); kartu menampilkan semua pengisi suara Jepang; id karakter AniList = kunci F2. Kerangka Detail dipakai bersama lewat AnimeDetailFrame.
- Trailer: modal embed youtube-nocookie/dailymotion, tanpa autoplay, tombol sumber di tab baru.
- Karakter favorit (F2B): CharacterFavoritesProvider terpisah dari FavoritesProvider (bentuk data dan batas berbeda); state berubah hanya setelah server sukses (tanpa update optimistis); tamu diarahkan ke /login dengan state.from.
- GET /users/:username/anime: ?limit= (1-50) mengurutkan terakhir diperbarui dulu dan menambah total; tanpa limit perilaku lama (id DESC, tanpa total). Item selalu memuat updatedAt. Baris lama migrasi 001 punya updatedAt sama sampai diubah.
- Halaman list publik: rute /u/:username/list (read-only, bisa dibuka siapa saja); PublicAnime diadaptasi ke bentuk anim\_\* oleh publicAnimeAdapter agar komponen MyList dipakai ulang; MyList milik pemilik tidak berubah.

## 4. Rencana Berikutnya

Selesai: Phase 0 (keamanan, migrasi, test runner, cookie + CSRF, rate limiter), refactor modules/, Phase 2 (profil dan follow), desain D0 sampai D4, T1 (judul romaji), L1 dan L2 (terjemahan), W1 (Total Rewatches), D5A (modal edit baru), D5B (MyList: tabel gabungan), D5C, D5D, F1A, F1B, D6A, D6B-1, D6B-2, D6B-3, D4B-1, batas displayName 20, D4B-2, D4B-3, F2A, F2B, D6C-1, D6C-2.

Urutan yang tersisa:

1. D6C-3: kartu "Last anime updates" (5 entri, ?limit=5) di profil, ganti ComingSoonListCard, lalu hapus ComingSoonListCard.jsx.
2. D7: Login dan Register.
3. D8: poles (kondisi kosong, error, loading, aksesibilitas, konfirmasi perubahan belum disimpan).
4. L3: pesan 500 generik di produksi.
5. Phase 3: posts, comments, likes, upload gambar, avatar dan banner.
6. Relations di Detail (tugas kecil, belum dijadwalkan).
7. Laci navigasi: sidebar kiri di header lokasinya di bagian bawah list menu yang ada, tampilkan 3 anime terakhir diperbarui lewat ?limit=3 (tugas FE terpisah, belum dijadwalkan)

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
- Desain lanjutan: D5A (modal edit baru), D5B (MyList: tabel gabungan, filter, urut, kartu), D5C (Currently Watching diperkaya), D5D (WatchlistProvider, "In your list" di Detail, hati placeholder), D6B-1 (Profil: kerangka, aksen, status, terjemahan, picker aksen), D6B-2 (Profil: statistik dan distribusi skor), D6B-3 (Profil: favorit anime, Characters placeholder), D4B-1 (Detail: sidebar, Characters, Trailer), D4B-2 (halaman All characters), D4B-3 (modal trailer di Detail), F2B, D6C-1, dan D6C-2..
- Favorit dan profil (backend): F1A (favorit anime, migrasi 007), D6A (aksen profil migrasi 008, favorit dan list publik). Favorit (frontend): F1B (hati berfungsi), F2B (karakter favorit di Detail dan profil); Profil: batas displayName 20 (di service, bukan Zod), F2A (karakter favorit, backend), D6C-1 (?limit= di daftar anime publik), D6C-2 (halaman list publik).

- **2026-12-10** — F2B (karakter favorit, frontend)
  - Selesai: provider terpisah untuk karakter favorit (dimuat sekali per user.id, kosong saat logout, tanpa request saat anonim, pending per karakter, anti klik ganda). CharacterFavoriteButton kini nyata: aria-pressed, label "Add/Remove <nama> to/from favorites", tamu ke /login dengan state.from, error 409/404/429/502/504/jaringan/403 ditampilkan; sinkron antara Detail dan All characters. Profil: kartu "Characters (n/20)" menggantikan placeholder (skeleton, kosong untuk pemilik dan pengunjung, error dengan Retry kecuali 403, 429 memakai pesan server); profil privat milik orang lain tanpa kartu dan tanpa request.
  - File diubah: frontend/src/main.jsx, frontend/src/features/anime/{CharacterFavoriteButton,CharacterCard,AnimeHero}.jsx, frontend/src/features/profile/{profileApi.js,ProfileFavorites.jsx}, frontend/src/pages/Profile.jsx, docs/DESIGN.md
  - File baru: frontend/src/features/favorites/{CharacterFavoritesContext.js,CharacterFavoritesProvider.jsx,useCharacterFavorites.js}, frontend/src/features/profile/{useProfileCharacterFavorites.js,FavoriteCharacterItem.jsx,FavoriteCharactersCard.jsx}
  - File dihapus: tidak ada. Kode berkomentar di AnimeHero.jsx (import ComingSoonButton dan blok tombol add lama) dibuang.
  - Keputusan baru: FavoritesProvider (anime) tidak diubah; karakter punya provider sendiri (bentuk data dan batas berbeda, error muat terpisah). State berubah hanya setelah server sukses (tanpa update optimistis), jadi gagal = hati tetap seperti semula. Pesan error hati karakter berupa balon position:fixed (kartu overflow-hidden) plus region aria-live. Bookmark: git grep tidak menemukan apa pun (sudah hilang). ComingSoonButton.jsx DIPERTAHANKAN karena dipakai ProfileActions.jsx (tombol "Anime list", sampai D6C).
  - Utang: pola run/pending/inFlight terduplikasi di FavoritesProvider dan CharacterFavoritesProvider (satukan bila ada jenis ketiga). FavoriteSkeleton/FavoriteError (anime) dan CharactersSkeleton/CharactersError duplikat, begitu juga toFavoritesError di dua hook profil (satukan di D8). Profil memuat ulang daftar karakter hanya saat dibuka (tidak ikut berubah bila hati diubah di tab lain). Balon pesan fixed tidak mengikuti scroll (hilang sendiri setelah 6 detik). Karakter tanpa tautan (halaman karakter di luar lingkup). Baris katalog karakter tidak disegarkan (utang F2A).
  - Berikutnya: D6C, D7, D8, L3, Relations. Pengingat tetap: DROP manual animes_legacy pada atau setelah 2026-12-16, setelah backup.
- **2026-12-10** — D6C-1 (backend: ?limit= pada daftar anime publik)
  - Selesai: GET /users/:username/anime menerima ?limit= (1-50, 400 "Limit must be a whole number from 1 to 50" untuk 0, 51, negatif, desimal, kosong, teks, atau diulang). Dengan limit: urutan terakhir diperbarui dulu (updated_at DESC, id DESC) dan respons menambah total (jumlah semua entri). Tanpa limit: urutan id DESC dan bentuk respons sama seperti sebelumnya. Semua item menambah updatedAt (ISO 8601). Tanpa migrasi: user_anime.updated_at sudah ada sejak migrasi 001 (ON UPDATE CURRENT_TIMESTAMP).
  - File diubah: backend/src/modules/users/{users.validator,users.routes,users.controller,users.service}.mjs, backend/src/modules/watchlist/{watchlist.service,watchlist.model}.mjs, backend/tests/profile-lists.test.mjs, API.md
  - File baru: -
  - Keputusan baru: urutan "terakhir diperbarui" hanya berlaku saat limit ada, supaya kontrak lama aman; total hanya ada saat limit ada. Query limit tidak strict (parameter asing tetap diabaikan). listAnimeByUser sekarang mengembalikan { data, total }. LIMIT ditulis langsung ke SQL setelah dipastikan bilangan bulat 1-50.
  - Utang: baris lama dari migrasi 001 punya updated_at = waktu migrasi (sama semua), jadi "terakhir diperbarui" untuk data lama jatuh ke urutan id sampai diubah pengguna. Dengan limit ada satu query COUNT tambahan. updated_at berubah hanya bila nilai kolom benar-benar berubah.
  - Berikutnya: D6C-2 (kartu "Last anime updates", halaman list publik read-only, tombol "Anime list" pengunjung; sidebar laci bisa memakai ?limit=3 yang sama, tugas FE terpisah), D7, D8, L3, Relations. Pengingat tetap: DROP manual animes_legacy pada atau setelah 2026-12-16, setelah backup.
- **2026-12-11** — D6C-2 (frontend: halaman list publik dan tombol "Anime list")
  - Selesai: halaman read-only /u/:username/list (rute publik): H1 "<nama>'s anime list", tautan "Back to profile", tab status (role="tablist", panah/Home/End, jumlah per status), urut lewat header (lg ke atas) atau select "Sort by" (di bawah lg), tabel dan kartu poster tanpa kontrol edit/hapus/catatan. State: skeleton, 429 (pesan server) dan error umum dengan Retry, 403 tanpa Retry, kosong "No anime in this list yet.". Profil privat milik orang lain: panel privat tanpa request. Tombol "Anime List" di ProfileActions kini tautan nyata (pemilik ke /myList, lainnya ke halaman publik).
  - File diubah: frontend/src/App.jsx, frontend/src/features/profile/{profileApi.js,ProfileActions.jsx}, frontend/src/features/watchlist/MyListTable.jsx (hanya `export` pada SortHeader), docs/DESIGN.md
  - File baru: frontend/src/pages/ProfileAnimeList.jsx, frontend/src/features/profile/{useProfileAnimeList.js,publicAnimeAdapter.js,PublicListTabs.jsx,PublicListTable.jsx,PublicListCard.jsx}
  - File dihapus: features/anime/ComingSoonButton.jsx
  - Keputusan baru: PublicAnime diadaptasi ke bentuk anim\_\* di lapisan data (publicAnimeAdapter) agar sortAnime, Progress, dan statusFilters dipakai ulang tanpa mengubah MyList; anim_personal_notes selalu null. Judul memakai `title` dari server apa adanya (sudah romaji), bukan getAnimeTitle (yang menerima objek). useMyListView dipakai ulang (?status, ?sort, ?dir, replace). useProfileAnimeList menerima opsi { limit } agar kartu D6C-3 memakai hook yang sama. Tanpa perubahan backend, API.md, atau library.
  - Utang: PublicListTable/PublicListCard menduplikasi sebagian MyListTable/MyListCardRow (tanpa aksi); satukan di D8 bila perlu. Skeleton/error list menduplikasi pola kartu favorit (D8). Halaman memuat seluruh entri tanpa paginasi (sesuai kontrak). Data lama migrasi 001 punya updatedAt sama (bukan bug).
  - Berikutnya: D6C-3 (kartu "Last anime updates": 5 entri lewat useProfileAnimeList(..., { limit: 5 }), tautan "View all" bila total > 5, ganti ComingSoonListCard di ProfileStats, lalu hapus ComingSoonListCard.jsx), D7, D8, L3, Relations. Sidebar laci ?limit=3 tetap tugas FE terpisah. Pengingat tetap: DROP manual animes_legacy pada atau setelah 2026-12-16, setelah backup.
