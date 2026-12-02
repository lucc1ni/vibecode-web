# LinkShort — URL Shortener

Proyek ini terdiri dari:
- Frontend statis (`index.html`, `style.css`, `script.js`) untuk GitHub Pages.
- Backend (`worker/`) untuk Cloudflare Workers.
- Penyimpanan tautan menggunakan Cloudflare Workers KV.

**Penting:** GitHub Pages hanya meng-host file frontend. Agar tautan pendek bisa dibuka oleh orang lain dan tersimpan, backend Cloudflare Worker + KV harus dipasang juga.

## A. Publikasikan frontend di GitHub Pages

1. Buat repository GitHub bernama `url-shortener`.
2. Unggah `index.html`, `style.css`, dan `script.js` ke root repository.
3. Buka Settings → Pages.
4. Pada Build and deployment, pilih Deploy from a branch.
5. Pilih branch `main` dan folder `/ (root)`, lalu Save.
6. Tunggu sampai GitHub Pages memberikan alamat website.

## B. Siapkan backend Cloudflare

1. Buat akun Cloudflare.
2. Buka Workers & Pages, lalu buat Worker baru.
3. Buat namespace KV dengan nama misalnya `LINKS`.
4. Salin ID namespace KV tersebut.
5. Pada Worker, buka Settings → Bindings → Add → KV Namespace.
6. Isi Variable name dengan `LINKS`, lalu pilih namespace yang dibuat.
7. Buka Quick Edit / Edit Code pada Worker, lalu ganti kode Worker dengan isi `worker/index.js`.
8. Deploy Worker.
9. Catat URL Worker, misalnya `https://url-shortener-api.nama-akun.workers.dev`.

Alternatif deploy menggunakan Wrangler CLI tersedia pada dokumentasi Cloudflare. File `worker/wrangler.toml` disediakan sebagai contoh konfigurasi. Ganti `ISI_DENGAN_KV_NAMESPACE_ID` dengan ID namespace KV milikmu sebelum deploy menggunakan Wrangler.

## C. Hubungkan frontend ke backend

1. Buka `script.js`.
2. Cari baris:
   `const API_BASE = "PASTE_URL_CLOUDFLARE_WORKER_KAMU_DI_SINI";`
3. Ganti teks di dalam tanda kutip dengan URL Worker kamu, tanpa garis miring di akhir.
   Contoh: `const API_BASE = "https://url-shortener-api.nama-akun.workers.dev";`
4. Simpan dan unggah perubahan ke GitHub.
5. Buka website GitHub Pages dan coba persingkat URL.

## Catatan keamanan dan batasan

- Jangan memasukkan password, token, atau data rahasia ke URL.
- Backend contoh ini adalah proyek belajar, belum dilengkapi rate limiting, dashboard admin, moderasi penyalahgunaan, atau analitik.
- Endpoint pembuatan tautan bersifat publik. Sebelum digunakan secara luas, tambahkan pembatasan penggunaan dan pemantauan agar tidak disalahgunakan.
- Tautan disimpan di KV sampai dihapus oleh pemilik akun atau kebijakan penyimpanan yang kamu atur.
- Kode pendek acak bukan jaminan bahwa URL aman. Jangan klik tautan dari sumber yang tidak dikenal.
