# PROGRESS.md — AniSphere (ringkas)

> Baca di awal setiap chat. Berisi kondisi sekarang, keputusan, rencana, dan pengingat penting.
> Struktur kode, database, utang teknis lengkap, dan riwayat penuh ada di `docs/PROGRESS-DETAIL.md` (repo saja; lampirkan ke chat hanya bila tugasnya membutuhkan).
> Dokumen lain: `API.md` (kontrak API), `DESIGN.md` (desain), PRD (target). Ringkas ini dibuat 2026-12-03 dari PROGRESS 2026-12-02.

## 1. Posisi Saat Ini

- **Phase aktif:** Phase 2 selesai. Fase desain: D0 sampai D5D selesai. L1 selesai (kerangka). F1A dan F1B selesai, D6A dan D6B-[1/2] selesai.
- **Sedang dikerjakan:** -
- **Berikutnya:** D6B-3; lalu D4B (opsional), D7, D8.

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

Selesai: Phase 0 (keamanan, migrasi, test runner, cookie + CSRF, rate limiter), refactor modules/, Phase 2 (profil dan follow), desain D0 sampai D4, T1 (judul romaji), L1 dan L2 (terjemahan), W1 (Total Rewatches), D5A (modal edit baru), D5B (MyList: tabel gabungan), D5C, D5D, F1A, F1B, D6A, D6B-1, D6B-2.

Urutan yang tersisa:

1. D6B-3: favorit dan tombol Anime List
2. F2: karakter favorit (maks 20), setelah Characters di Detail punya data.
3. D4B (opsional): field tambahan GET /catalog/anime/:id untuk Detail (backend).
4. D7: Login dan Register.
5. D8: poles (kondisi kosong, error, loading, aksesibilitas, konfirmasi perubahan belum disimpan).
6. L3: pesan 500 generik di produksi.
7. Phase 3: posts, comments, likes, upload gambar, avatar dan banner.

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
- Backend masih menerima displayName 1-100; turunkan ke 20 (users.validator.mjs, API.md, tes), lalu sesuaikan batas di form edit. Cek dulu apakah ada profil yang sudah memakai nama lebih dari 20 karakter.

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
- Desain lanjutan: D5A (modal edit baru), D5B (MyList: tabel gabungan, filter, urut, kartu), D5C (Currently Watching diperkaya), D5D (WatchlistProvider, "In your list" di Detail, hati placeholder), D6A (Backend profil: aksen, favorit dan anime list publik).
- - Favorit: F1A, F1B (frontend).

- **2026-12-07** — D6B-1 (Profil: kerangka, aksen, status, terjemahan, picker aksen)
  - Selesai: ProfileLayout (satu grid CSS: banner, avatar, identitas, detail, konten; tiga tata letak: <640 bertumpuk, sm avatar menjorok di atas banner dengan identitas di kanan, lg dua kolom gaya GitHub dengan sidebar 18rem). Banner placeholder gradien dari aksen profil (dekoratif, gambar di Phase 3). data-accent hanya di akar ProfileLayout. Tombol Anime List: pemilik menaut ke /myList, pengunjung ComingSoonButton. Status halaman: skeleton memakai ProfileLayout yang sama, 404 "User not found" + tautan Home, 429 pesan server, jaringan + Retry, panel "This profile is private" di slot konten. Form edit: ProfileAccentPicker (fieldset + legend "Accent color", radio asli, swatch + nama + cincin + centang), payload PUT memuat accent. Terjemahan Inggris: halaman profil, form edit, profileErrors.js. FollowButton dan ProfileEditForm dipindah ke token dan komponen Button/Input/Textarea.
  - File diubah: frontend/src/pages/Profile.jsx, frontend/src/pages/ProfileEdit.jsx, frontend/src/features/profile/{ProfileStatus.jsx, FollowButton.jsx, ProfileEditForm.jsx, profileErrors.js, profileApi.js}, frontend/src/components/common/Avatar.jsx (ukuran xl)
  - File baru: frontend/src/features/profile/{ProfileLayout, ProfileBanner, ProfileIdentity, ProfileDetails, ProfileAccentPicker}.jsx, frontend/src/features/profile/profileAccents.js
  - File dihapus: frontend/src/features/profile/ProfileHeader.jsx
  - Keputusan baru: sidebar dipecah jadi ProfileIdentity dan ProfileDetails (bukan satu ProfileSidebar) karena di tablet avatar harus berada di antara identitas dan detail. CSS aksen untuk 5 kunci sudah ada sejak D1 (index.css), nilainya sama dengan DESIGN.md bagian 5, jadi tidak ada perubahan CSS. Nilai yang dipakai: violet #8250df/#ab7df8, teal #0f766e/#39c5cf, orange #bc4c00/#f0883e, pink #bf3989/#f778ba, green #1a7f37/#3fb950 (terang/gelap); teks di atasnya putih/#0d1117. Pada D6B-1 aksen profil hanya mewarnai banner dan swatch; tombol dan cincin fokus tetap aksen global. Swatch "Default" memakai bg-accent-emphasis, bukan --profile-accent, agar tidak ikut berubah mengikuti pilihan. Lencana "Private" tampil untuk siapa saja yang melihat profil privat. Textarea bio memakai maxLength (teks tempelan dipotong di 500). Pemilik tidak melihat ProfileStats baru sampai D6B-2; ProfileStats dan ScoreDistribution masih Indonesia dan berwarna mentah (slate/indigo), tidak disentuh. Tidak ada perubahan backend, API.md, rute, atau library.
  - Berikutnya: D6B-2 (ProfileStats dan ScoreDistribution ditulis ulang dengan token + terjemahan, batang memakai bg-profile-accent), lalu D6B-3 (favorit dan tombol Anime List berfungsi; GET /users/:username/favorites/anime dan /anime, tangani 403 privat dan 429). Setelah itu D4B (opsional), F2, D7, D8. Pengingat tetap: DROP manual animes_legacy pada atau setelah 2026-12-16, setelah backup.
  - Revisi 2026-12-07 (setelah tinjau tampilan): ProfileActions baru (Edit profile/Follow + Anime List) menjadi sel grid sendiri: ponsel dua tombol berdampingan di bawah baris avatar + identitas; tablet bertumpuk di kolom kanan kosong; laptop bertumpuk di bawah identitas (Anime List naik dari paling bawah sidebar). Avatar xl: 120px (ponsel), 144px (tablet), 224px (laptop). Identitas di kanan avatar sejak ponsel. ProfileIdentity tidak lagi memuat tombol; ProfileDetails tidak lagi memuat Anime List. Batas display name di form edit 30 karakter (maxLength + validasi klien).
  - Utang: backend masih menerima displayName 1-100. Turunkan ke 20 di users.validator.mjs, perbarui API.md (tabel PUT /users/profile), dan tambah tes.
- **2026-12-07** — Batas displayName 20 karakter
  - Selesai: batas displayName 1-20 diterapkan di users.service.updateOwnProfile. Nilai >20 hanya diterima bila sama persis dengan display_name tersimpan (profil lama), jadi mengganti aksen atau bio tidak gagal. Zod tetap max 100 sebagai pagar kasar. Form edit: batas 20 (bug konstanta ganda diperbaiki), nilai awal dikosongkan bila username >20 (fallback), validasi klien membandingkan dengan savedName. Tes batas (20 lolos, 21 dan 101 ditolak, profil lama lolos saat tidak diubah).
  - File diubah: backend/src/modules/users/{users.validator,users.service}.mjs (validator hanya komentar), backend/tests/users.test.mjs, frontend/src/features/profile/ProfileEditForm.jsx, API.md
  - Keputusan baru: batas 20 hidup di service, bukan Zod, karena bergantung pada nilai tersimpan. Profil lama tidak dimigrasi atau dipotong.
  - Berikutnya: D6B-2, lalu D6B-3. Hapus butir utang "turunkan displayName ke 20" di bagian 5 dan baris "Utang" di log D6B-1. Pengingat tetap: DROP manual animes_legacy pada atau setelah 2026-12-16, setelah backup.
- **2026-12-07** — D6B-2 (Profil: statistik dan distribusi skor)
  - Selesai: ProfileStats ditulis ulang: H2 "Statistics" berisi kartu "Anime stats" (bar status bertumpuk dekoratif, legenda berisi jumlah, tiga angka: Total entries, Episodes watched, Mean score) dan kartu "Last anime updates" (placeholder Coming soon, tanpa request). Xl dua kolom, di bawah xl bertumpuk. ScoreDistribution ditulis ulang sebagai H2 "Score distribution": tabel skor 10 sampai 1 (caption sr-only, header baris dan kolom), bar bg-profile-accent, jumlah, persen, lalu Mean score, Total scores, dan catatan skor desimal. Keadaan kosong: bar kosong dengan pesan sesuai isSelf, "No scored anime yet.", tanpa NaN. Semua teks stats berbahasa Inggris.
  - File diubah: frontend/src/pages/Profile.jsx (kirim isSelf ke ProfileStats), frontend/src/utils/animeLabels.js (field fill di WATCH_STATUS), frontend/src/features/profile/{ProfileStats,ScoreDistribution}.jsx (ditulis ulang)
  - File baru: frontend/src/features/profile/{AnimeStatsCard,LastAnimeUpdatesCard}.jsx, frontend/src/utils/formatNumber.js (formatNumber, formatMeanScore)
  - Keputusan baru: lebar segmen bar status = flex proporsional terhadap jumlah empat status (bukan stats.total, karena total bisa memuat status lain di luar empat); angka Total entries tetap stats.total. Panjang bar distribusi = jumlah / jumlah terbesar; persen = round(jumlah / total skor). Total scores dihitung di klien dari jumlah 10 kunci scoreDistribution. Distribusi memakai <table> agar tiap angka punya konteks (skor, Entries, Share). Warna isian status lewat field fill di watchStatus() (bg-accent, bg-success, bg-attention, bg-danger). Tanpa perubahan backend, API.md, rute, atau library. Bila layout xl terasa sempit, ganti xl:grid-cols-2 menjadi 2xl:grid-cols-2 di ProfileStats.
  - Berikutnya: D6B-3 (favorit dan tombol Anime List berfungsi; GET /users/:username/favorites/anime dan /anime, tangani 403 profil privat dan 429). Lalu F2, D4B (opsional), D7, D8. Utang tetap: backend masih menerima displayName 1-100 (turunkan ke batas form), DROP manual animes_legacy pada atau setelah 2026-12-16 setelah backup.
