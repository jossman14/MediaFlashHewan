#!/usr/bin/env python3
"""Pasang ulang lapisan bersama (ui/) pada setiap index.html. Aman dijalankan berkali-kali.

Jalankan setelah mengekspor ulang dari Adobe Animate:  python3 tools/pasang_ui.py
"""
import json
import re
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
SITUS = 'Game Sustainability: Annelida dan Echinodermata'
VERSI = '1'  # naikkan bila ui/ berubah, karena .htaccess menyimpan JS/CSS selama sebulan


def data_halaman():
    teks = (AKAR / 'ui/halaman.js').read_text(encoding='utf-8')
    return json.loads(teks.split('window.HALAMAN = ', 1)[1].rstrip().rstrip(';'))


def pasang(berkas, ident, info):
    awal = '' if ident == 'index' else '../../'
    s = berkas.read_text(encoding='utf-8')
    s = re.sub(r'<html[^>]*>', '<html lang="id">', s, count=1)
    if 'name="viewport"' not in s:
        s = s.replace('<meta charset="UTF-8">',
                      '<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">', 1)
    judul = SITUS if ident == 'index' else f"{info['judul']} | {SITUS}"
    s = re.sub(r'<title>.*?</title>', lambda m: f'<title>{judul}</title>', s, count=1)
    # pustaka CreateJS: satu salinan bersama yang benar-benar ada di repo
    s = re.sub(r'src="[^"]*createjs\.min\.js"', f'src="{awal}libs/1.0.0/createjs.min.js"', s)
    s = s.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n', '')
    s = s.replace('<img src=images/_preloader.gif', '<img alt="" src=images/_preloader.gif')

    s = re.sub(r'\n<!-- ui -->.*?<!-- /ui -->', '', s, flags=re.S)
    tunda = ' defer' if ident == 'index' else ''
    blok = ('\n<!-- ui -->\n'
            f'<link rel="stylesheet" href="{awal}ui/shell.css?v={VERSI}">\n'
            f'<script src="{awal}ui/halaman.js?v={VERSI}"{tunda}></script>\n'
            f'<script src="{awal}ui/shell.js?v={VERSI}"{tunda}></script>\n'
            '<!-- /ui -->')
    s, n = re.subn(r'<script src="index\.js[^"]*"[^>]*></script>', lambda m: m.group(0) + blok, s, count=1)
    if n != 1:
        raise SystemExit(f'{berkas}: tag index.js tidak ditemukan')
    if '<noscript>' not in s:
        s = re.sub(r'<body[^>]*>', lambda m: m.group(0) +
                   '\n<noscript><p>Media ini memerlukan JavaScript. Aktifkan JavaScript lalu muat ulang.</p></noscript>',
                   s, count=1)
    berkas.write_text(s, encoding='utf-8')


def main():
    data = data_halaman()['halaman']
    for ident, info in data.items():
        berkas = AKAR / ('index.html' if ident == 'index' else f'data/{ident}/index.html')
        pasang(berkas, ident, info)
    print(f'ui terpasang di {len(data)} halaman')


if __name__ == '__main__':
    main()
