# Ringkasan keamanan

Cakupan: situs statis tanpa server, login, formulir, atau data masukan pengguna. Metode: tinjauan manual
atas HTML, navigasi, sumber skrip, dan konfigurasi; gitleaks (berkas kerja dan commit baru) tidak menemukan
rahasia; semgrep (`p/javascript`, `p/github-actions`) pada `ui/`, `tools/`, dan alur CI 0 temuan.
osv-scanner tidak relevan karena tidak ada berkas dependensi.

## Temuan

| Tingkat | Temuan | Status |
|---|---|---|
| Critical/High | Tidak ada yang ditemukan dalam tinjauan manual | - |
| Low | jQuery 3.4.1 (CVE-2020-11022/11023) di `components/`; hanya memasang gambar lokal, tidak ada masukan pihak luar | Terbuka |
| Low | `coba.html` dan `coba/` memuat skrip CDN tanpa SRI | Dihapus |
| Low | Header keamanan belum ada | `nosniff` dan `Referrer-Policy` di `.htaccess` (tidak berlaku di hosting non-Apache) |
| Info | `preconnect` ke Google Fonts yang tidak dipakai | Dihapus |

Sesudah perubahan: semua halaman diuji tanpa permintaan ke domain lain. `ui/shell.js` menyusun DOM dengan
teks biasa (tanpa `innerHTML`); `localStorage` hanya menyimpan pilihan bisu.

## Hak cipta (perlu keputusan pemilik)

- Sebagian diagram tampak berasal dari buku atau situs (salah satunya bertanda hak cipta McGraw-Hill, ada
  pindaian halaman buku dan sampul terbitan LIPI), beserta foto hewan, logo universitas, dan musik
  (`sounds/`, `assets/`) tanpa keterangan sumber atau lisensi.
