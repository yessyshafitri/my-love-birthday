# My Love Birthday 💖

Halaman kejutan ulang tahun (mobile). Next.js + TypeScript + Prisma + Supabase + Tailwind.

Panduan ini bisa diikuti **tanpa install apa pun**, cukup lewat browser.

## 1. Supabase (database & penyimpanan foto/video)
1. Buat project di supabase.com, pilih region **Singapore**. Catat password database.
2. Buka **SQL Editor**, tempel seluruh isi `prisma/migrations/0001_init/migration.sql`, klik **Run** (cukup sekali).
3. Kumpulkan 3 nilai:
   - `DATABASE_URL`: tombol **Connect** > **Transaction pooler** (port 6543), ganti `[YOUR-PASSWORD]`.
     Kalau password punya simbol seperti `@` atau `#`, pakai password huruf-angka saja supaya aman.
   - `SUPABASE_URL`: Project URL di Project Settings.
   - `SUPABASE_SERVICE_ROLE_KEY`: **secret key** (atau `service_role`) di Project Settings > API Keys. RAHASIA.

Bucket foto/video (`media`, privat) dibuat otomatis saat upload pertama.

## 2. GitHub
Ekstrak zip, lalu di halaman repo klik **uploading an existing file** dan seret **isi** folder
`my-love-birthday` (bukan foldernya). Klik **Commit changes**.
File berawalan titik (`.gitignore`, `.env.example`) kadang tersembunyi di komputer; aplikasi tetap jalan tanpanya.

**Jangan pernah upload file `.env`.**

## 3. Vercel
1. **Add New > Project**, pilih repo `my-love-birthday`.
2. Isi **Environment Variables**:

| Nama | Isi |
| --- | --- |
| `DATABASE_URL` | dari langkah 1 |
| `SUPABASE_URL` | dari langkah 1 |
| `SUPABASE_SERVICE_ROLE_KEY` | dari langkah 1 |
| `SESSION_SECRET` | ketik acak minimal 32 karakter |
| `ADMIN_USERNAME` | `yei.admin.com` |
| `ADMIN_PASSWORD` | password admin |
| `USER_USERNAME` | `zull.user.com` |
| `USER_PASSWORD` | password pacarmu |

3. Klik **Deploy**. Kalau mengubah environment variable setelahnya, lakukan **Redeploy**.

## Mengisi konten
Login sebagai admin:
- **Ubah Ucapan Singkat**, **Ubah Surat**, **Ubah Kata Kartu**
- **Tambah** di Our Moment (foto maks. 10 MB, video maks. 50 MB), bisa diubah dan dihapus
- **Edit Lagu** di bar bawah

## Di mana mengedit lagu?
- **Paling mudah:** login admin > **Edit Lagu** > pilih file MP3 > Simpan.
- **Lewat kode:** ganti file `public/lagu-ulang-tahun.mp3` (nama harus sama). Ini lagu bawaan
  (melodi Happy Birthday versi kotak musik).

## Mengubah tampilan
- Warna: bagian `@theme` di `src/app/globals.css`
- Emoji partikel: `src/components/particles.tsx`
- Teks bawaan: `src/lib/defaults.ts`
- Ilustrasi amplop, kado, buket: `src/components/art.tsx`

## Menjalankan di laptop (opsional, Node 22+)
```
cp .env.example .env    # lalu isi
npm install
npm run dev
```

## Catatan
- Kalau 5x salah password, login dikunci 15 menit.
- Project Supabase gratis bisa **di-pause** bila lama tidak dipakai. Buka dashboard Supabase sebelum hari H.
- Di sebagian HP (terutama iPhone), musik baru bunyi setelah layar disentuh atau tombol play ditekan,
  dan tombol senyap bisa membisukannya.
