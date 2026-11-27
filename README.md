# Audi Japan v3.0 · Cloudflare Pages + Workers + D1

Aplikasi belajar bahasa Jepang pemula dalam bahasa Indonesia. Versi ini mempertahankan materi dan bank Listening Practice v3.0, serta mengganti backend Node.js/filesystem dengan Cloudflare Pages Functions dan D1.

## Fitur yang dipertahankan
- Hiragana dan Katakana: karakter dasar, dakuten, handakuten, yōon.
- Kosakata sehari-hari, kanji pemula, dan tata bahasa dasar.
- Listening Practice N5.1–N5.4, pilihan level manual, mode adaptive, kategori soal, audio Japanese Text-to-Speech.
- XP, level, unit selesai, catatan sulit, statistik listening per level, dan riwayat kata.
- API tetap memakai `/api/login`, `/api/progress`, dan `/api/health` agar frontend tidak perlu mengubah alur aplikasi.

## Deploy Cloudflare

### 1. Buat database D1
Di Cloudflare Dashboard: **Workers & Pages → D1 SQL Database → Create database**. Beri nama `audi-japan-db`.

Catat `database_id` yang diberikan Cloudflare.

### 2. Jalankan migrasi skema
Di halaman D1, buka Console dan jalankan isi file `migrations/0001_create_profiles.sql`.

Alternatif dengan Wrangler CLI:

```bash
npx wrangler d1 execute audi-japan-db --remote --file=./migrations/0001_create_profiles.sql
```

### 3. Hubungkan D1 ke Pages project
Buka **Workers & Pages → audi-japan → Settings → Functions → D1 database bindings**.

Tambahkan binding:
- Variable name: `DB`
- D1 database: `audi-japan-db`

Nama binding harus persis `DB`.

### 4. Atur konfigurasi Wrangler
Di `wrangler.toml`, ganti `GANTI_DENGAN_DATABASE_ID` dengan ID database D1 milikmu. Jangan mengubah `binding = "DB"`.

Jika deploy lewat Dashboard, pastikan folder `functions/` ikut terunggah bersama `index.html`, `app.js`, dan `style.css`. Pages Functions akan otomatis membuat endpoint API.

### 5. Deploy
Untuk Git integration, push seluruh isi folder ini ke repository yang terhubung ke Cloudflare Pages. Untuk Wrangler CLI:

```bash
npx wrangler pages deploy . --project-name audi-japan
```

Setelah deploy, buka:

```text
https://DOMAIN-KAMU/api/health
```

Respons sukses harus mirip:

```json
{"ok":true,"app":"Audi Japan","storage":"D1"}
```

Jika muncul error binding D1, periksa langkah 3 dan deploy ulang.

## Memindahkan progres lama dari progress.json

ZIP sumber v3.0 yang diberikan tidak berisi file `progress.json`. Jika kamu masih punya backup-nya, jangan hapus atau timpa file itu.

1. Simpan `progress.json` di folder project ini.
2. Jalankan:

```bash
node scripts/convert-progress.mjs progress.json migrations/import-progress.sql
```

3. Import hasilnya ke D1:

```bash
npx wrangler d1 execute audi-japan-db --remote --file=./migrations/import-progress.sql
```

Script mempertahankan data profil, XP, unit selesai, catatan sulit, dan seluruh objek listening yang ada. Import memakai username sebagai kunci; jika username yang sama sudah ada, datanya akan diperbarui oleh backup yang diimpor. Buat salinan database/backup sebelum melakukan import ulang.

## Catatan penting
- Login saat ini masih username-only seperti versi sebelumnya. Ini bukan autentikasi aman: orang lain yang mengetahui username dapat membuka progresnya. Jangan gunakan data pribadi atau sensitif sebagai username.
- D1 harus dibuat dan di-bind di akun Cloudflare milikmu. Paket ZIP ini menyiapkan kode dan migrasi, tetapi tidak bisa membuat database atau mengubah deployment Cloudflare tanpa akses akunmu.
- Audio listening menggunakan Web Speech API browser (`speechSynthesis`) dan suara Jepang yang tersedia di perangkat.
