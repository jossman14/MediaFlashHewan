# Game Sustainability: Annelida, Echinodermata, dan Bioremediasi

Media belajar interaktif (Adobe Animate, ekspor HTML5 Canvas/CreateJS): halaman pembuka, menu,
materi, cerita tumpahan minyak dan bioremediasi, serta 18 permainan. Situs statis tanpa langkah build.

## Menjalankan

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Buka `http://127.0.0.1:8000/`.

## Susunan

- `index.html`, `index.js`: pembuka. `data/menu`, `data/materi*`, `data/game*`: ekspor Animate per halaman.
- `libs/1.0.0/createjs.min.js`: CreateJS 1.0.0 lokal, dipakai semua halaman.
- `ui/`: kerangka di sekitar kanvas (navigasi, suara, teks halaman, layar muat/galat, tambalan permainan).
  `ui/halaman.js` memuat urutan halaman, teks, kunci jawaban, dan catatan koreksi.
- `images/`, `sounds/`, `components/`: aset dan pustaka ekspor. `.fla`, `FIleMentah/`, `.zip`, `.rar`: sumber.

## Setelah ekspor ulang dari Animate

```bash
python3 tools/pasang_ui.py     # pasang lagi ui/ di index.html
python3 tools/periksa.py       # tautan, aset, navigasi
node --test tools/uji_shell.cjs
```

Ubahan tangan pada berkas ekspor tertimpa ekspor ulang; daftarnya di `docs/PERUBAHAN_EKSPOR.md`.
