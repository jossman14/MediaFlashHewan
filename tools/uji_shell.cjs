// Tes regresi tambalan permainan di ui/shell.js:  node --test tools/uji_shell.cjs
const test = require('node:test');
const assert = require('node:assert');
const { tambalKlip, idHalaman } = require('../ui/shell.js');

function klipContoh() {
  const k = { menang: 0, popUpBenar: { visible: false }, popUpSelesai: { visible: false } };
  k.pieces = { skor: 0 };
  k.Score = { text: 1 };
  k.onMatch = () => { k.popUpBenar.visible = !k.popUpBenar.visible; };
  k.onWin = () => { k.menang++; k.popUpSelesai.visible = !k.popUpSelesai.visible; };
  return k;
}

test('onWin ganda hanya dihitung sekali, popup selesai tetap tampil, skor nol tetap nol', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const k = klipContoh();
  tambalKlip(k);
  k.onWin(); k.onWin();
  assert.strictEqual(k.menang, 1);
  assert.strictEqual(k.popUpSelesai.visible, true);
  assert.strictEqual(k.Score.text, 0);
});

test('dua jawaban beruntun tidak saling mematikan popup', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const k = klipContoh();
  tambalKlip(k);
  k.onMatch(); k.onMatch();
  assert.strictEqual(k.popUpBenar.visible, true);
  t.mock.timers.tick(3000);
  assert.strictEqual(k.popUpBenar.visible, false);
});

test('id halaman dari jalur, juga di subfolder', () => {
  assert.strictEqual(idHalaman('/data/game1/index.html'), 'game1');
  assert.strictEqual(idHalaman('/sub/data/menu/'), 'menu');
  assert.strictEqual(idHalaman('/sub/index.html'), 'index');
});
