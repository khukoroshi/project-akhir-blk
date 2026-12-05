# BRIEFING — melanjutkan kerja AniSphere di chat baru

> Unggah atau tempel di awal chat perencanaan baru (bersama PROGRESS.md, API.md, DESIGN.md, dan PRD). Diperbarui 2026-12-05.

## Proyek

AniSphere: pelacak anime dengan komunitas. Frontend React 19 + Vite + Tailwind 4; backend Node + Express 5 + MySQL (modular monolith); satu-satunya API anime adalah AniList. Pemilik masih pemula, bekerja di Windows dan Linux, pnpm, paket Free (hemat token).

## Peran dan cara kerja

- Chat ini adalah PERENCANA. Ia tidak mengubah repo. Untuk tiap tugas ia memberi: (1) persiapan manual (git mv, backup, grep), (2) daftar berkas yang dipilih dari GitHub, (3) prompt siap tempel untuk chat Project (tugas dikerjakan di sana), (4) daftar uji manual, (5) perubahan dokumen.
- Satu chat Project = satu tugas. Setiap tugas berakhir dengan blok serah-terima yang siap ditempel ke PROGRESS.md (tanpa instruksi untuk perencana di dalam entri log).
- Dokumen: PROGRESS.md (ringkas, dibaca tiap chat), API.md (kontrak), DESIGN.md (desain), PRD (target). Detail lama ada di docs/PROGRESS-DETAIL.md (repo saja).
- Pemeriksaan dokumen: bandingkan dengan versi sebelumnya dan lihat hanya bagian yang berubah. Cek juga sisa format (garis bawah yang rusak, instruksi yang tertempel ke dokumen, tanggal usang).
- Pola perubahan kontrak: tambah dulu, pindahkan pemakai, baru hapus. Jika API komponen bersama berubah, migrasi semua pemakainya di tugas yang sama.
- Tugas backend: tes Vitest + Supertest (database \*\_test, tanpa internet), migrasi file bernomor (idempotent, tanpa DROP TABLE, TRUNCATE, DELIMITER), backup sebelum migrasi, jalankan `pnpm migrate` di kedua perangkat setelah `git pull`.
- Prompt ke chat Project selalu meminta: hanya bagian yang diubah, daftar uji manual, blok serah-terima PROGRESS.md siap tempel.

## Aturan produk

- Antarmuka dan pesan API berbahasa Inggris; dokumen kerja berbahasa Indonesia. Judul anime selalu romaji (getAnimeTitle).
- Tema terang, gelap, ikut sistem lewat token warna (DESIGN.md). Ponsel dulu; titik pisah 1024px; tablet mengikuti ponsel.
- Autentikasi: cookie HttpOnly + header X-CSRF-Token. Tanpa Bearer.
- Konten pengguna dirender sebagai teks biasa. HTML dari AniList disanitasi.

## Kondisi (2026-12-05)

Selesai: Phase 0, refactor modules/, Phase 2 (profil, follow), desain D0 sampai D4, T1, L1, L2, W1 (migrasi 006), D5A, D5B, D5C, D5D, F1A (favorit anime backend, migrasi 007), F1B.
Berikutnya: D6A, D6B (migrasi 008 untuk aksen profil), D4B (opsional), D7, D8, L3, lalu Phase 3.
Pengingat: DROP manual `animes_legacy` pada atau setelah 2026-12-16, setelah backup.

## Keputusan MyList (D5B sampai D5D) (selesai)

- Satu tabel gabungan semua status. Select status di kanan atas bagian tabel (All, Watching, Completed, Plan to Watch, Dropped), URL ?status= (all default; plan untuk plan to watch).
- Urut seperti file explorer: klik nama kolom bergantian asc dan desc, aria-sort pada kolom aktif; URL ?sort=...&dir=... (default added, desc). Nilai kosong selalu di akhir. Di bawah lg: select "Sort by" dan tombol arah.
- Judul adalah tautan ke /anime/<external_id>. Kolom Rewatches (anim_rewatches). Aksi Edit dan Delete selalu terlihat. Di bawah lg tabel menjadi daftar kartu baris.
- Currently Watching: kartu diperkaya (persen, sisa episode, tipe, tanggal ditambahkan, tier, pratinjau catatan), 2 kolom di lg (D5C). Anime watching tampil di kartu dan di tabel.
- D5D: WatchlistProvider (daftar milik pengguna di klien) agar Detail menampilkan "In your list"; ikon bookmark di Detail diganti hati (placeholder favorites).
- F1 Favorites (F1A dan F1B selesai): tabel user_favorite_anime (migrasi 007); GET /api/favorites/anime, PUT dan DELETE /api/favorites/anime/:externalId (idempoten); maks 10 per user (409 bila penuh). F1B: hati berfungsi di Detail dan modal edit. Karakter favorit maks 20 (F2, /favorites/characters). Favorit dan list di profil mengikuti privasi profil (D6A).
