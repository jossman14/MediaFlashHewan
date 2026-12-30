#!/usr/bin/env python3
"""Periksa tautan, aset, dan navigasi situs statis. Hanya memakai berkas yang dilacak git."""
import json
import posixpath
import re
import subprocess
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
ADA = set(subprocess.run(['git', 'ls-files', '-z', '--cached', '--others', '--exclude-standard'],
                         cwd=AKAR, capture_output=True, text=True, check=True).stdout.split('\0'))
salah = []


def rujuk(dari, halaman_dir, alamat):
    """Alamat di HTML/manifest dihitung dari folder halaman."""
    bersih = alamat.split('?')[0].split('#')[0]
    if not bersih or re.match(r'^(https?:|data:|mailto:)', bersih):
        return
    if bersih.startswith('/'):
        salah.append(f'{dari}: alamat dari akar domain ({alamat}), rusak bila situs di subfolder')
        return
    tujuan = posixpath.normpath(posixpath.join(halaman_dir, bersih))
    if tujuan not in ADA or not (AKAR / tujuan).exists():
        salah.append(f'{dari}: {alamat} tidak ada ({tujuan})')


def main():
    data = json.loads((AKAR / 'ui/halaman.js').read_text(encoding='utf-8')
                      .split('window.HALAMAN = ', 1)[1].rstrip().rstrip(';'))
    folder = sorted(p.parent.name for p in AKAR.glob('data/*/index.html'))
    ident = ['index'] + folder
    if set(ident) != set(data['halaman']):
        salah.append(f"ui/halaman.js tidak cocok dengan folder: {set(ident) ^ set(data['halaman'])}")

    for h in sorted(f for f in ADA if f.endswith('.html') and (AKAR / f).exists()):
        s = (AKAR / h).read_text(encoding='utf-8')
        for a in re.findall(r'<(?:script|img|link|a)\b[^>]*?\b(?:src|href)=["\']?([^"\'\s>]+)', s):
            rujuk(h, posixpath.dirname(h), a)

    target = {}
    for i in ident:
        d = '' if i == 'index' else f'data/{i}'
        js = (AKAR / d / 'index.js').read_text(encoding='utf-8')
        html = (AKAR / d / 'index.html').read_text(encoding='utf-8')
        if 'ui/shell.js' not in html:
            salah.append(f'{d or "."}/index.html: ui/shell.js belum dipasang')
        for a in re.findall(r'''(?:\bsrc["']?\s*:\s*|'src':\s*)["']([^"']+)["']''', js):
            rujuk(f'{d or "."}/index.js', d, a)
        target[i] = set()
        for a in re.findall(r'''location\.replace\(\s*["']([^"']+)["']''', js):
            rujuk(f'{d or "."}/index.js', d, a)
            tujuan = posixpath.normpath(posixpath.join(d, a))
            target[i].add('index' if tujuan == 'index.html' else posixpath.basename(posixpath.dirname(tujuan)))

    urut = data['urutan']
    for n, i in enumerate(urut):
        for arah, m in (('Kembali', n - 1), ('Lanjut', n + 1)):
            if 0 <= m < len(urut) and urut[m] not in target.get(i, set()):
                salah.append(f'{i}: tombol {arah} di kanvas tidak menuju {urut[m]}')

    for s in salah:
        print('GAGAL', s)
    print(f'{len(ident)} halaman diperiksa, {len(salah)} masalah')
    return 1 if salah else 0


if __name__ == '__main__':
    sys.exit(main())
