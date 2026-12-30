# Ubahan tangan pada berkas ekspor (`index.js`)

Ulangi setelah ekspor ulang, atau perbaiki di berkas `.fla`.

| Berkas | Ubahan |
|---|---|
| `data/game1/index.js` | Tombol Kembali: `materi5` menjadi `materi17` (halaman sebelumnya) |
| `data/materi6/index.js` | "menunjukan" → "menunjukkan", "detrivor" → "detritivor" (2) |
| `data/materi7/index.js` | "indicator" → "indikator" |
| `data/materi8a/index.js` | "perlakukan" → "perlakuan" |
| `data/materi14/index.js` | "tergradasi" → "terdegradasi", "dimana" → "di mana" |
| `data/materi17/index.js` | "pengikatan oksigen" → "kekurangan oksigen" (arti hipoksia), "tesebut" → "tersebut" |
| `index.js`, `data/menu`, `data/materi1-7`, `materi8a`, `materi14-17` | Jalur musik `/sounds/...` menjadi relatif |

`index.html` disusun ulang oleh `tools/pasang_ui.py`: `lang`, viewport, judul, jalur CreateJS, tag `ui/`, noscript.

## Ditambal saat berjalan oleh `ui/shell.js` (ekspor tidak diubah)

- `onWin` terpanggil dua kali sehingga popup "Selesai" tidak pernah tampil.
- Popup umpan balik saling mematikan bila dua jawaban beruntun.
- Kartu tertinggal dari kursor pada wadah berskala 0,87.
- `game9` memberi skor 1 walau tidak ada jawaban benar.
- `AdobeAn.makeResponsive` diganti agar kanvas pas di bawah bilah navigasi.

## Isi yang perlu diperbaiki pemilik di `.fla` (teks berupa gambar atau bentuk)

Koreksi biologi sudah ditampilkan sebagai catatan di halaman terkait (lihat `koreksi` di `ui/halaman.js`,
beserta sumbernya): `materi4` (bilateral/radial tertukar, Porifera, rongga gastrovaskular), `game1`
(habitat Hirudo), `game2` (parapodia), `game3` (reproduksi lintah), `game14` (cakram pusat), `game15`
(judul kartu ganda), `game16` (letak madreporit), `materi8` (klaim obat tifus).

Belum diberi catatan, hanya dilaporkan: ejaan "Fillum", "Polichaeta", "Ophiotrix", "Ophiurodea",
"Crinodea", "Echninoidea", "Antendon", "Scolopendra gipas", "Osteatritis", "mengembangangankan",
"pernanan", "Annellida", "Arthrophoda", "Cocokan"; butir 2 dan 3 `materi4` berulang; kartu
`Asterias forbesi` di `materi11` berisi teks kerajinan, tidak menjawab soal pemulihan laut.
