/* admin-unggah.js — tombol "Unggah" untuk semua kolom gambar & berkas di Panel Admin.
 * JPG/PNG/BMP/WebP dikecilkan lalu dijadikan WebP di peramban; SVG, GIF, PDF, dan Office tetap format aslinya. Berkas langsung tersimpan di Google Drive. */
(function () {
  'use strict';
  var A = window.ADM, ik = A.ik;
  var TERIMA = { foto: 'image/*', logo: 'image/*,.svg', dok: '.pdf,.doc,.docx,.xls,.xlsx' };
  var MAKS = 8 * 1024 * 1024;
  var DOK = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
  A.sedangUnggah = 0;
  A.tombolUp = function (jenis, banyak, mini, slide) {
    if (mini) return '<button type="button" class="mini" data-up="' + jenis + '" title="Unggah foto dari perangkat" aria-label="Unggah foto dari perangkat">' + ik('unggah') + '</button>';
    var teks = jenis === 'dok' ? 'Unggah File' : banyak ? 'Unggah Foto (bisa banyak)' : 'Unggah Gambar';
    return '<span style="display:inline-block;margin-top:8px"><button type="button" class="btn out kecil" data-up="' + jenis + '"' + (banyak ? ' data-banyak' : '') + (slide ? ' data-slide' : '') + '>' + ik('unggah') + ' ' + teks + '</button></span>';
  };
  function b64(blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = function () { no(new Error('Berkas tidak bisa dibaca.')); }; r.readAsDataURL(blob); }); }
  function kanvasKe(c, jenis, mutu) { return new Promise(function (ok) { c.toBlob(ok, jenis, mutu); }); }
  function gambarKecil(file, maks, mutu) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error('Gambar tidak bisa dibuka. Gunakan JPG, PNG, WebP, atau SVG.')); };
      img.onload = function () {
        var s = Math.min(1, maks / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
        var cx = c.getContext('2d'); cx.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        kanvasKe(c, 'image/webp', mutu).then(function (b) {
          if (b && b.type === 'image/webp') return ok(b);
          var jenis = file.type === 'image/png' ? 'image/png' : 'image/jpeg';                 // peramban lama tanpa WebP
          if (jenis === 'image/jpeg') { cx.globalCompositeOperation = 'destination-over'; cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); }
          kanvasKe(c, jenis, mutu).then(function (x) { x ? ok(x) : no(new Error('Gambar tidak bisa diproses.')); });
        });
      };
      img.src = url;
    });
  }
  function siapkan(file, jenis) {
    var nama = file.name.replace(/\.[^.]+$/, ''), ext = (file.name.split('.').pop() || '').toLowerCase();
    function paket(blob, mime) { if (blob.size > MAKS) return Promise.reject(new Error(file.name + ': terlalu besar (maks. 8 MB).')); return b64(blob).then(function (d) { return { nama: nama, mime: mime, b64: d, asal: file.size, hasil: blob.size }; }); }
    if (jenis === 'dok') return DOK[ext] ? paket(file, DOK[ext]) : Promise.reject(new Error('Gunakan PDF, Word, atau Excel.'));
    if (ext === 'svg' || file.type === 'image/svg+xml') return file.size > 33 * 1024 ? Promise.reject(new Error('SVG maksimal 33 KB. Sederhanakan atau pakai PNG.')) : paket(file, 'image/svg+xml');
    if (file.type === 'image/gif') return paket(file, 'image/gif');
    if (!/^image\//.test(file.type)) return Promise.reject(new Error('Gunakan berkas gambar (JPG, PNG, WebP, SVG).'));
    return gambarKecil(file, jenis === 'logo' ? 512 : 1600, jenis === 'logo' ? 0.92 : 0.82).then(function (b) { return paket(b, b.type); });
  }
  var pilih = document.createElement('input'), tombol = null; pilih.type = 'file'; pilih.hidden = true; pilih.id = 'pilih-unggah';
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(pilih); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-up]'); if (!b) return; e.preventDefault();
    if (A.sedangUnggah) return A.toast('Unggahan lain masih berjalan.', 'bad');
    tombol = b; pilih.accept = TERIMA[b.getAttribute('data-up')] || ''; pilih.multiple = b.hasAttribute('data-banyak'); pilih.value = ''; pilih.click();
  });
  function pasang(b, url) {
    if (b.hasAttribute('data-slide')) { if (A.tambahSlide) A.tambahSlide(url); return; }
    var w = b.closest('.slide-baris, .fld'), f = w && w.querySelector('input.inp, textarea'); if (!f) return;
    f.value = f.tagName === 'TEXTAREA' && f.value.trim() ? f.value.trim() + '\n' + url : url;
    f.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  pilih.addEventListener('change', function () {
    var files = Array.prototype.slice.call(pilih.files || []), b = tombol; if (!files.length || !b) return;
    var jenis = b.getAttribute('data-up'), semula = b.innerHTML, sukses = 0, asal = 0, hasil = 0; A.sedangUnggah = 1; b.disabled = true;
    var antre = files.reduce(function (p, file, i) {
      return p.then(function () {
        b.innerHTML = '<span class="spin" style="border-color:rgba(65,65,201,.3);border-top-color:#4141C9"></span>' + (b.classList.contains('mini') ? '' : ' Mengunggah ' + (i + 1) + '/' + files.length + '…');
        return siapkan(file, jenis).then(function (d) {
          return A.API.panggil('media.unggah', { nama: d.nama, mime: d.mime, b64: d.b64 }, { batasMs: 120000 }).then(function (r) { pasang(b, r.url); sukses++; asal += d.asal; hasil += d.hasil; });
        }).catch(function (er) { A.toast(A.pesanGalat(er), 'bad'); });
      });
    }, Promise.resolve());
    antre.then(function () { A.sedangUnggah = 0; b.disabled = false; b.innerHTML = semula; if (sukses) A.toast(sukses + ' berkas tersimpan di Google Drive (' + kb(asal) + ' → ' + kb(hasil) + '). Klik Simpan agar tampil.'); });
  });
})();
