# Catatan serah terima: Bangor Bertanding

Untuk Claude (atau developer) yang melanjutkan proyek ini. Baca seluruhnya sebelum mengubah apa pun.

## Ringkas
- Game web kumpulan olahraga dengan karakter 3D bertema menu Burger Bangor (fan game, belum ada izin resmi dari Burger Bangor).
- Link: https://bangor-bertanding.vercel.app — dashboard pemilik: `/admin` (khusus asepsaipullah386@gmail.com).
- Pemilik: Asep Saipullah (asepsaipullah386@gmail.com). Bahasa komunikasi: **Bahasa Indonesia**, instruksi singkat satu langkah demi satu langkah.
- Repo: `asepsaipullah386-prog/bangor-bertanding` (branch `main`). Setiap push ke `main` otomatis deploy ke Vercel.
- Vercel: team `sawahku` (`team_qBPDqkfcofqnPD3c2m0kDTe3`), project `bangor-bertanding` (`prj_RJ8xscoTQvEuUDCZ55jDOpaO7bSv`), paket Hobby (gratis, non-komersial).

## Game yang bisa dimainkan
| File | Game | Catatan |
|---|---|---|
| `badminton.html` | Bangor Bulu Tangkis | Aturan asli: reli poin 21 (maks 30), servis diagonal, 1 game / 2 dari 3 |
| `tt.html` | Bangor Tenis Meja | 11 poin, servis tiap 2 poin, servis memantul di meja sendiri dulu, let |
| `tennis.html` | Bangor Tenis | 15-30-40, deuce, game, set, tie-break, fault/double fault/let |
| `fight.html` | Bangor Fight | 3 ronde, 16 ulti berbeda |
| `crush.html` | Bangor Crush | Match-3 (pakai `js/arcade.js`) |
| `catch/run/snake/stack.html` | — | Dinonaktifkan (redirect ke dashboard). Di dashboard tampil "Segera hadir": Bangor Futsal, Basket, Padel, Run |

`tt.html` dan `tennis.html` awalnya dibuat dari `badminton.html`, jadi struktur kodenya mirip (P = pemain, C = lawan, `S` = bola, `M` = status skor).
Semua 4 game olahraga punya: turnamen 8 peserta + upacara piala, wasit, penonton 3D, joystick, potret/landscape, diving (jarang, ada jeda 14 detik), room online.

## Folder js/
- `chars.js` — 16 karakter 3D prosedural (Three.js 0.160 dari jsDelivr), pose, gerakan khas, **kostum musiman** (`addCostume`, `setCostume`).
- `theme.js` — tema otomatis per hari besar Indonesia (Natal, Tahun Baru, Imlek, Ramadan, Idul Fitri, Idul Adha, 17 Agustus). Tanggal lunar 2028–2029 masih perkiraan.
- `score.js` — profil lokal (`bb_profile_v1`), poin, level, misi, `sync()` ke server, cloud save (`SAVE_KEYS`).
- `common.js` — daftar karakter, suara, **musik latar** (WebAudio, tanpa file), mode grafis (`LOW_GFX`), nama pemain (`bb_name`).
- `room.js` — **room lawan teman** (WebRTC lewat PeerJS cloud gratis + STUN Google). Host menjalankan pertandingan; tamu kirim input dan menerima snapshot 20x/detik. Tamu melihat lapangan dari sisi seberang (racket: diputar 180°, fight: dicerminkan).
- `shop.js` — toko koin (topi, warna raket, jejak bola), `applyLook()` untuk karakter pemain.
- `tutorial.js` — kartu cara main, tampil sekali per game.
- `gear.js` — raket tenis & bet tenis meja 3D.
- `loading.js` — layar loading semua karakter + manifest PWA + service worker.
- `config.js` — `GOOGLE_CLIENT_ID`.

## Server (Vercel Functions, folder api/)
- `login.js` — verifikasi ID token Google (tokeninfo), buat sesi bertanda tangan (HMAC dari `BLOB_READ_WRITE_TOKEN`), kembalikan cloud save.
- `track.js` — terima hasil pertandingan; **poin peringkat dihitung server** (`applyEvent` di `_lib.js`): rumus sama dengan game, ada jeda minimal antar hasil, batas 80 hasil/hari, piala butuh 3 kemenangan baru. Juga menyimpan cloud save.
- `leaderboard.js` — peringkat publik Mingguan & Global (tanpa email).
- `admin.js` — daftar pemain lengkap, khusus email di `ADMINS`.
- `save.js` — ambil cloud save.
- Data: Vercel Blob store `bangor-pemain` (public, path tidak bisa ditebak: hash). File `players/<hash>.json` dan `saves/<hash>.json`.

## Login Google
- Google Cloud project `bangor-bertanding` (akun Google pemilik), OAuth client Web, origin `https://bangor-bertanding.vercel.app`, app sudah **Published**.
- Halaman `privacy.html` dan `terms.html` dipakai di layar persetujuan Google.

## Belum selesai / ide berikutnya
1. Statistik pengunjung: pemilik harus klik **Enable** di tab Analytics Vercel (script `/_vercel/insights/script.js` sudah terpasang).
2. Room online hanya teruji di simulasi (dua tab, server PeerJS lokal). Perlu dicoba di dua HP asli. Di jaringan seluler ketat bisa gagal tanpa TURN (berbayar).
3. Anti-curang: poin dihitung server. Setiap pertandingan butuh tiket dari `/api/start` (durasi minimal per game), skor dicek sesuai aturan asli (`validResult`), skor Crush dibatasi per detik. Hasil tetap dikirim dari HP, jadi tidak 100% kebal.
4. Musik & tutorial belum dipasang di Bangor Crush.
5. Game "Segera hadir": Futsal, Basket, Padel, Run.
6. Foto karakter berkostum: `p/[set/]h-<topi>/<i>.webp` (topi: santa, party, peci, imlek, merahputih). `portraitOf()` di `js/common.js` memilih topi toko untuk karaktermu dan topi tema untuk yang lain. Lawan di room online belum melihat topi toko pemain lain.
7. Izin resmi Burger Bangor sebelum promosi luas/komersial.

## Cara menguji (tanpa HP)
- Playwright + Chromium: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. Ganti URL Three.js CDN ke salinan lokal `node_modules/three` saat menguji offline.
- Room: jalankan server `peer` lokal (`PeerServer({port:9000,path:'/myapp'})`), lalu set `window.BB_PEER_SRC` dan `window.BB_PEER_OPTS={host,port,path,secure:false}` sebelum modul game dimuat. Hook uji: `window.__bb` (game raket), `window.__f` (fight), `window.__room`.
- Simulasi di server lambat; uji sampai beberapa poin saja.

## Kunci localStorage
`bb_profile_v1, bb_name, bb_char, bb_crush_level, bb_shop, bb_tut` (ikut cloud save) · `bb_user, bb_session, bb_admin` (login) · `bb_theme, bb_theme_cache, bb_sound, bb_music, bb_gfx` (pengaturan).

## Alat
- `tools/render_hats.py` membuat foto berkostum. `tools/portrait.html` + `tools/render_portraits.py`: membuat ulang foto karakter (`p/*.webp`, juga versi pegang raket `p/bad|tt|ten`). Jalankan di Playwright, set `window.__eq` = `bad`/`tt`/`ten`/kosong lalu panggil `__shot(i)`.
