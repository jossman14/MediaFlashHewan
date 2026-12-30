/*
 * Lapisan bersama di sekitar kanvas ekspor Adobe Animate.
 * Dimuat setiap index.html sesudah index.js, sehingga ekspor ulang tidak menimpa perbaikan di sini.
 * Pasang ulang tag di index.html dengan: python3 tools/pasang_ui.py
 */
(function () {
  'use strict';

  var JEDA_POPUP = 3000; // lama popup umpan balik di kode ekspor
  var POPUP = { onMatch: 'popUpBenar', salahJawab: 'popUpSalah', onMiss: 'popUpDanger', onWin: 'popUpSelesai' };

  function bungkus(klip, nama, buat) {
    var asli = klip[nama];
    if (typeof asli !== 'function' || asli.sudahDitambal) return;
    klip[nama] = buat(asli);
    klip[nama].sudahDitambal = true;
  }

  // Kode ekspor membalik `visible` dua kali per popup (tampil, lalu 3 detik kemudian sembunyi).
  // Dua jawaban beruntun jadi saling mematikan; di sini yang terbaru selalu tampil 3 detik.
  function tampilkanPopup(klip, kunci) {
    Object.keys(POPUP).forEach(function (n) {
      var lain = klip[POPUP[n]];
      if (lain) { clearTimeout(lain.batasTampil); lain.visible = false; }
    });
    var popup = klip[kunci];
    popup.visible = true;
    popup.batasTampil = setTimeout(function () { popup.visible = false; }, JEDA_POPUP);
  }

  function denganPopup(klip, nama, asli) {
    return function () {
      var pasang = globalThis.setTimeout;
      // Telan hanya pewaktu popup milik ekspor; pewaktu lain (mis. SoundJS) tetap berjalan.
      globalThis.setTimeout = function (f, ms) { return ms === JEDA_POPUP ? 0 : pasang.apply(globalThis, arguments); };
      try { asli.apply(this, arguments); } finally { globalThis.setTimeout = pasang; }
      if (klip[POPUP[nama]]) tampilkanPopup(klip, POPUP[nama]);
    };
  }

  function tambalKlip(klip) {
    ['', '1'].forEach(function (s) {
      var kartu = klip['pieces' + s];
      if (!kartu) return;
      Object.keys(POPUP).forEach(function (nama) {
        bungkus(klip, nama, function (asli) {
          var baru = denganPopup(klip, nama, asli);
          if (nama !== 'onWin') return baru;
          // check() bisa memanggil onWin dua kali berturut-turut (jumlah kartu DAN skor 100).
          var sedang = false;
          return function () {
            if (sedang) return;
            sedang = true;
            setTimeout(function () { sedang = false; }, 0);
            baru.apply(this, arguments);
            // game9: rumus skor*33+1 memberi nilai 1 walau tidak ada jawaban benar.
            var skor = klip['Score' + s];
            if (skor && kartu.skor === 0) skor.text = 0;
          };
        });
      });
      // Kartu di dalam wadah berskala 0,87 tertinggal dari jari/kursor; bagi selisih dengan skala wadah.
      bungkus(klip, 'stageMouseMoveHandler', function () {
        return function (e) {
          var k = kartu.target;
          if (!k) return;
          var panggung = globalThis.stage;
          var skala = k.parent.getConcatenatedMatrix().a / panggung.scaleX || 1;
          k.x = k.originalX + (e.stageX / panggung.scaleX - k.offsetX - k.originalX) / skala;
          k.y = k.originalY + (e.stageY / panggung.scaleY - k.offsetY - k.originalY) / skala;
        };
      });
    });
  }

  function idHalaman(jalur) {
    var m = /\/data\/([^/]+)\/(?:index\.html)?$/.exec(jalur);
    return m ? m[1] : 'index';
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { tambalKlip: tambalKlip, idHalaman: idHalaman };
    return;
  }

  var data = window.HALAMAN;
  var id = idHalaman(location.pathname);
  var info = data.halaman[id] || { judul: document.title, teks: [] };
  var akar = id === 'index' ? '' : '../../';
  var urutan = data.urutan;

  function url(tujuan) {
    return akar + (tujuan === 'index' ? 'index.html' : 'data/' + tujuan + '/index.html');
  }

  function el(tag, atribut, anak) {
    var n = document.createElement(tag);
    Object.keys(atribut || {}).forEach(function (k) { n.setAttribute(k, atribut[k]); });
    [].concat(anak || []).forEach(function (a) { n.append(a); });
    return n;
  }

  function tautan(tujuan, label, kelas) {
    return el('a', { href: url(tujuan), class: 'tombol ' + (kelas || '') }, label);
  }

  function sebelumDanSesudah() {
    if (id === 'index') return [null, ['menu', 'Mulai belajar']];
    if (id === 'menu') return [['index', 'Pembuka'], [urutan[0], 'Mulai cerita']];
    var i = urutan.indexOf(id);
    if (i < 0) return [null, null];
    return [
      i > 0 ? [urutan[i - 1], 'Sebelumnya'] : ['menu', 'Sebelumnya'],
      i < urutan.length - 1 ? [urutan[i + 1], 'Berikutnya'] : null
    ];
  }

  /* ---------- suara ---------- */
  var bisu = false;
  try { bisu = localStorage.getItem('bisu') === '1'; } catch (e) { /* penyimpanan diblokir: tanpa ingatan */ }

  function terapkanSuara(tombol) {
    if (window.createjs && createjs.Sound) createjs.Sound.muted = bisu;
    tombol.textContent = bisu ? 'Hidupkan suara' : 'Matikan suara';
  }

  // Browser menahan audio sampai ada sentuhan atau tombol; SoundJS hanya mengurusnya di layar sentuh.
  function bukaAudio() {
    var konteks = window.createjs && createjs.WebAudioPlugin && createjs.WebAudioPlugin.context;
    if (konteks && konteks.state === 'suspended') konteks.resume();
  }
  document.addEventListener('pointerdown', bukaAudio, true);
  document.addEventListener('keydown', bukaAudio, true);

  /* ---------- skala kanvas: pas pada ruang di bawah bilah, bukan seluruh jendela ---------- */
  if (window.AdobeAn) {
    window.AdobeAn.makeResponsive = function (a, b, c, d, wadah) {
      var kanvas = wadah[0];
      var lebar = kanvas.width;
      var tinggi = kanvas.height;
      function pas() {
        var ruang = document.getElementById('panggung').getBoundingClientRect();
        var s = Math.min(ruang.width / lebar, ruang.height / tinggi);
        if (!s) return;
        var p = window.devicePixelRatio || 1;
        kanvas.width = lebar * p * s;
        kanvas.height = tinggi * p * s;
        wadah.forEach(function (w) {
          w.style.width = lebar * s + 'px';
          w.style.height = tinggi * s + 'px';
        });
        stage.scaleX = stage.scaleY = p * s;
        stage.tickOnUpdate = false;
        stage.update();
        stage.tickOnUpdate = true;
      }
      new ResizeObserver(pas).observe(document.getElementById('panggung'));
      window.addEventListener('resize', pas);
      pas();
    };
  }

  /* ---------- panel teks ---------- */
  function daftar(butir) {
    return el('ul', {}, butir.map(function (t) { return el('li', {}, t); }));
  }

  function buatPanel() {
    var panel = el('dialog', { id: 'teks', 'aria-labelledby': 'judul-teks' });
    var tutup = el('form', { method: 'dialog' }, el('button', { class: 'tombol' }, 'Tutup'));
    var isi = el('div', { class: 'isi' });
    panel.append(el('div', { class: 'kepala-teks' }, [el('h2', { id: 'judul-teks' }, info.judul), tutup]), isi);
    info.teks.forEach(function (t) { isi.append(el('p', {}, t)); });
    if (info.koreksi) {
      isi.append(el('h3', {}, 'Catatan koreksi isi'));
      isi.append(el('ul', { class: 'koreksi' }, info.koreksi.map(function (k) {
        return el('li', {}, [k.teks + ' ', el('a', { href: k.sumber, rel: 'noopener noreferrer', target: '_blank' }, 'Sumber')]);
      })));
    }
    if (info.kunci) {
      isi.append(el('details', {}, [el('summary', {}, 'Tampilkan kunci jawaban'), daftar(info.kunci)]));
    }
    var semua = ['index', 'menu', 'materi1', 'materi2', 'materi3', 'materi4'].concat(urutan);
    isi.append(el('details', {}, [el('summary', {}, 'Semua halaman'), el('ol', {}, semua.map(function (h) {
      var a = el('a', { href: url(h) }, data.halaman[h].judul);
      if (h === id) a.setAttribute('aria-current', 'page');
      return el('li', {}, a);
    }))]));
    return panel;
  }

  /* ---------- kerangka ---------- */
  function pasangKerangka() {
    var body = document.body;
    var wadah = document.getElementById('animation_container');
    var muat = document.getElementById('_preload_div_');
    var kanvas = document.getElementById('canvas');
    if (!wadah || !kanvas) return;
    body.classList.add('berkerangka');

    var panel = buatPanel();
    var tombolTeks = el('button', { type: 'button', class: 'tombol', 'aria-haspopup': 'dialog' }, 'Teks halaman');
    tombolTeks.addEventListener('click', function () { panel.showModal(); });
    var tombolSuara = el('button', { type: 'button', class: 'tombol' });
    tombolSuara.addEventListener('click', function () {
      bisu = !bisu;
      try { localStorage.setItem('bisu', bisu ? '1' : '0'); } catch (e) { /* lihat di atas */ }
      terapkanSuara(tombolSuara);
    });
    terapkanSuara(tombolSuara);

    var arah = sebelumDanSesudah();
    var urut = urutan.indexOf(id);
    var judul = el('h1', {}, info.judul);
    if (urut >= 0) judul.append(el('small', {}, 'Cerita dan permainan ' + (urut + 1) + ' dari ' + urutan.length));
    var bilah = el('header', { id: 'bilah' }, el('nav', { 'aria-label': 'Navigasi halaman' }, [
      arah[0] ? tautan(arah[0][0], arah[0][1], 'mundur') : '',
      id === 'menu' || id === 'index' ? '' : tautan('menu', 'Menu'),
      judul,
      tombolSuara,
      tombolTeks,
      arah[1] ? tautan(arah[1][0], arah[1][1], 'utama') : ''
    ]));

    kanvas.setAttribute('role', 'img');
    kanvas.setAttribute('aria-label', info.judul + '. Layar interaktif; isinya tersedia lewat tombol Teks halaman.');
    var panggung = el('main', { id: 'panggung' }, [wadah, muat]);
    var status = el('p', { class: 'status-muat', role: 'status' }, 'Memuat halaman…');
    muat.append(status);

    var galat = el('div', { id: 'galat', role: 'alert', hidden: '' }, [
      el('p', {}, 'Halaman belum berhasil dimuat. Periksa koneksi internet, lalu muat ulang.'),
      el('button', { type: 'button', class: 'tombol utama' }, 'Muat ulang'),
      tautan(id === 'menu' ? 'index' : 'menu', id === 'menu' ? 'Ke pembuka' : 'Ke menu')
    ]);
    galat.querySelector('button').addEventListener('click', function () { location.reload(); });
    panggung.append(galat);

    var keterangan = el('footer', { id: 'keterangan' });
    if (info.koreksi) {
      var koreksi = el('button', { type: 'button', class: 'tombol koreksi' }, 'Ada catatan koreksi isi untuk halaman ini. Baca.');
      koreksi.addEventListener('click', function () { panel.showModal(); });
      keterangan.append(koreksi);
    }
    keterangan.append(el('p', { class: 'putar' }, 'Putar ponsel ke posisi mendatar supaya tulisan dan kartu lebih besar.'));

    body.prepend(bilah, panggung, keterangan);
    body.append(panel);
  }

  function pantau() {
    var kanvas = document.getElementById('canvas');
    var galat = document.getElementById('galat');
    if (!kanvas || !galat) return;
    function siap() { return kanvas.style.display === 'block'; }
    function cek() { galat.hidden = siap(); }
    window.addEventListener('error', function () { if (!siap()) setTimeout(cek, 3000); });
    setTimeout(cek, 30000);
    var jam = setInterval(function () {
      var root = window.exportRoot;
      if (!siap() || !root) return;
      galat.hidden = true;
      (function telusur(k) {
        tambalKlip(k);
        (k.children || []).forEach(telusur);
      })(root);
    }, 300);
    window.addEventListener('pagehide', function () { clearInterval(jam); }, { once: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    pasangKerangka();
    pantau();
  });
})();
