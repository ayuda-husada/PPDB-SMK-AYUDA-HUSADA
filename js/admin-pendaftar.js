/* admin-pendaftar.js — dashboard, daftar & detail pendaftar, laporan. Satu panggilan `pendaftar.semua` menggerakkan ketiganya. */
(function () {
  'use strict';
  var A = window.ADM, ik = A.ik, esc = A.esc, $ = A.$, $$ = A.$$, API = A.API, STATUS = A.STATUS, pill = A.pill;
  var PER = 10, KABARI = '<label class="baris-ya" style="margin-bottom:12px"><span class="sw"><input type="checkbox" data-kabari checked><i></i></span>Kabari pendaftar bila status berubah</label>';
  function kabari(w) { var c = $('[data-kabari]', w); return !c || c.checked; }
  function hari(r) { return String(r.tgl).slice(0, 10); }
  function hitung(rows, f) { var o = {}; rows.forEach(function (r) { var k = f(r); o[k] = (o[k] || 0) + 1; }); return o; }
  function stat(label, n, ikon, kls) { return '<div class="card stat"><span class="ic ' + kls + '">' + ik(ikon) + '</span><div><b>' + n + '</b><span class="l">' + label + '</span></div></div>'; }
  function berkasIkon(r) { return r.brk >= 4 ? '<span class="ok-i" title="Berkas lengkap (4/4)">' + ik('centangl') + '</span>' : '<span class="warn-i" title="Berkas belum lengkap (' + r.brk + '/4)">' + ik('peringatan') + '</span>'; }
  function waNomor(hp) { var d = String(hp || '').replace(/\D/g, ''); return d.indexOf('0') === 0 ? '62' + d.slice(1) : d; }

  /* =============================== DASHBOARD =============================== */
  A.rute('dashboard', function (ctx) {
    ctx.judul('Dashboard SPMB', 'dashboard'); if (!A.S.p) ctx.skeleton();
    function gambar(d) {
      var rows = d.rows, tot = rows.length, st = hitung(rows, function (r) { return r.st; });
      var jr = hitung(rows, function (r) { return r.jur; }), jItems = d.jurusan.map(function (n) { return { l: n, v: jr[n] || 0 }; });
      Object.keys(jr).forEach(function (n) { if (d.jurusan.indexOf(n) < 0) jItems.push({ l: n, v: jr[n] }); });
      var perHari = hitung(rows, hari), pts = []; for (var i = 13; i >= 0; i--) { var t = new Date(Date.now() - i * 86400000), k = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); pts.push({ l: t.getDate() + '/' + (t.getMonth() + 1), v: perHari[k] || 0 }); }
      var asal = hitung(rows, function (r) { return String(r.asal).trim().toUpperCase(); }), top = Object.keys(asal).map(function (k) { return { l: k, v: asal[k] }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 5);
      var parts = STATUS.map(function (s) { return { l: s, v: st[s] || 0, c: A.WARNA[s] }; });
      var kartu = stat('Total Pendaftar', tot, 'group', 'c-tot') + STATUS.map(function (s) { return stat(s, st[s] || 0, { Baru: 'info', Terverifikasi: 'centang', Diterima: 'centangl', Cadangan: 'jam', Ditolak: 'silang' }[s], 'c-' + s); }).join('');
      var terbaru = rows.slice(0, 5);
      ctx.isi((d.buka ? '' : '<div class="notif warn">' + ik('peringatan') + '<span>Pendaftaran online sedang <b>ditutup</b>. Buka kembali lewat Pengaturan Situs → Kontak & CS.</span></div>') +
        '<div class="pgrid p5">' + kartu + '</div><div class="pgrid p2" style="margin-top:16px"><div class="card"><h2>Pendaftar per Jurusan</h2>' + A.hbar(jItems) + '</div><div class="card"><h2>Tren Pendaftaran per Hari <small class="muted" style="font-weight:600">14 hari terakhir</small></h2>' + A.garis(pts) + '</div>' +
        '<div class="card"><h2>Komposisi Status Seleksi</h2>' + (tot ? A.donat(parts, tot) : '<div class="kosong-adm">Belum ada pendaftar.</div>') + '</div><div class="card"><h2>Top Asal Sekolah (SMP/MTs)</h2>' + A.hbar(top, '#F59A0B') + '</div></div>' +
        '<div class="kartu-tabel" style="margin-top:16px"><div class="kepala"><h2>Pendaftar Terbaru</h2><a href="#/pendaftar" style="font-weight:800;text-decoration:none">Lihat semua ' + ik('panah') + '</a></div><div class="scroll-x"><table class="tbl adm-t"><thead><tr><th>No. Daftar</th><th>Nama Lengkap</th><th>Jurusan</th><th>Status</th><th></th></tr></thead><tbody>' +
        (terbaru.length ? terbaru.map(function (r) { return '<tr><td class="no" data-l="No. Daftar">' + esc(r.id) + '</td><td data-l="Nama"><b>' + esc(r.nama) + '</b></td><td data-l="Jurusan">' + esc(r.jur) + '</td><td data-l="Status">' + pill(r.st) + '</td><td class="aksi"><a class="btn out kecil" href="#/pendaftar/' + esc(r.id) + '">Lihat</a></td></tr>'; }).join('') : '<tr><td colspan="5"><div class="kosong-adm">' + A.awan() + 'Belum ada pendaftar masuk.</div></td></tr>') + '</tbody></table></div></div>');
    }
    A.dataPendaftar().then(function (d) { if (!ctx.basi()) { gambar(d); A.onSegar = function (n) { if (!ctx.basi()) gambar(n); }; } }, function (e) { ctx.galat(e); });
  });

  /* =============================== DAFTAR PENDAFTAR =============================== */
  var LS = { q: '', jur: '', st: '', hal: 1, pilih: {} };
  function saring(d) {
    var q = LS.q.toLowerCase();
    return d.rows.filter(function (r) { return (!LS.jur || r.jur === LS.jur) && (!LS.st || r.st === LS.st) && (!q || (r.nama + ' ' + r.id + ' ' + r.asal).toLowerCase().indexOf(q) >= 0); });
  }
  function ekspor(rows) { return API.panggil('pendaftar.ekspor', {}).then(function (e) { var ada = {}; rows.forEach(function (r) { ada[r.id] = 1; }); return e.rows.filter(function (r) { return ada[r.id]; }); }); }
  var KOLOM_XL = [['No. Daftar', 'id', 16], ['Tanggal Daftar', 'tanggal', 17], ['Nama Lengkap', 'nama', 26], ['L/P', 'jk', 6], ['Tempat Lahir', 'tempat_lahir', 16], ['Tanggal Lahir', 'tgl_lahir', 13], ['Asal Sekolah', 'asal_sekolah', 24], ['Tahun Lulus', 'tahun_lulus', 11], ['Alamat', 'alamat', 34], ['Orang Tua/Wali', 'nama_ortu', 22], ['Pekerjaan Ortu', 'pekerjaan_ortu', 18], ['No. WhatsApp', 'hp', 15], ['Email', 'email', 24], ['Jurusan 1', 'jurusan1', 26], ['Jurusan 2', 'jurusan2', 22], ['Status', 'status', 14], ['Catatan', 'catatan', 30], ['Jumlah Berkas', 'berkas', 9], ['Folder Drive', 'folder_url', 30]];
  function lembarData(rows) { return { nama: 'Data Pendaftar', beku: 1, lebar: KOLOM_XL.map(function (k) { return k[2]; }), baris: [KOLOM_XL.map(function (k) { return k[0]; })].concat(rows.map(function (r) { return KOLOM_XL.map(function (k) { return k[1] === 'berkas' ? Number(r[k[1]]) : (r[k[1]] == null ? '' : String(r[k[1]])); }); })) }; }
  function tabelCetak(rows) { return '<table><thead><tr><th>No. Daftar</th><th>Nama Lengkap</th><th>Asal Sekolah</th><th>Jurusan</th><th>Berkas</th><th>Status</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + esc(r.id) + '</td><td>' + esc(r.nama) + '</td><td>' + esc(r.asal) + '</td><td>' + esc(r.jur) + '</td><td>' + r.brk + '/4</td><td>' + esc(r.st) + '</td></tr>'; }).join('') + '</tbody></table>'; }
  function tombolEkspor(getRows, namaBerkas) {
    return function (e) {
      var b = e.target.closest('[data-ex]'); if (!b) return; var rows = getRows(); if (!rows.length) return A.toast('Tidak ada data untuk diekspor.', 'bad');
      if (b.getAttribute('data-ex') === 'pdf') { A.cetak('Data Pendaftar SPMB', '<h1>Data Pendaftar SPMB ' + esc(A.S.p.sekolah) + '</h1><p class="s">Tahun ajaran ' + esc(A.S.p.tahun) + ' • ' + rows.length + ' pendaftar • dicetak ' + new Date().toLocaleDateString('id-ID') + '</p>' + tabelCetak(rows)); return; }
      b.disabled = true; ekspor(rows).then(function (full) { A.xlsx(namaBerkas + '.xlsx', [lembarData(full)]); A.toast('File Excel diunduh.'); }, function (er) { A.toast(A.pesanGalat(er), 'bad'); }).then(function () { b.disabled = false; });
    };
  }
  A.rute('pendaftar', function (ctx) {
    if (ctx.a) return detail(ctx);
    ctx.judul('Daftar Pendaftar', 'pendaftar'); if (!A.S.p) ctx.skeleton();
    function gambar(d) {
      var rows = saring(d), maks = Math.max(1, Math.ceil(rows.length / PER)); if (LS.hal > maks) LS.hal = maks;
      var tampil = rows.slice((LS.hal - 1) * PER, LS.hal * PER), nPilih = Object.keys(LS.pilih).length, semuaHal = tampil.length && tampil.every(function (r) { return LS.pilih[r.id]; });
      var hal = ''; for (var i = 1; i <= maks; i++) if (maks <= 7 || Math.abs(i - LS.hal) <= 1 || i === 1 || i === maks) hal += '<button data-h="' + i + '"' + (i === LS.hal ? ' class="on" aria-current="page"' : '') + '>' + i + '</button>'; else if (Math.abs(i - LS.hal) === 2) hal += '<button disabled>…</button>';
      ctx.isi('<div class="kartu-tabel"><div class="kepala"><h2>Data Calon Siswa (<span id="jml">' + rows.length + '</span>)</h2><div class="tombol" id="ekspor"><button class="btn out kecil" data-ex="xlsx">' + ik('tabel') + ' Unduh Excel</button><button class="btn out kecil" data-ex="pdf">' + ik('berkas') + ' Unduh PDF</button></div></div>' +
        '<div style="padding:14px 18px 0"><div class="bar-alat"><input class="inp" id="f-q" type="search" placeholder="Cari nama, nomor, atau asal sekolah…" value="' + esc(LS.q) + '" aria-label="Cari pendaftar"><select class="sel" id="f-j" aria-label="Filter jurusan"><option value="">Semua Jurusan</option>' + d.jurusan.map(function (j) { return '<option' + (LS.jur === j ? ' selected' : '') + '>' + esc(j) + '</option>'; }).join('') + '</select><select class="sel" id="f-s" aria-label="Filter status"><option value="">Semua Status</option>' + STATUS.map(function (s) { return '<option' + (LS.st === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select><button class="btn out kecil" id="f-reset">Reset Filter</button></div>' +
        (nPilih ? '<div class="bulk"><b>' + nPilih + '</b> pendaftar dipilih<span class="grow"></span><button class="btn kecil" data-m="Terverifikasi">Tandai Terverifikasi</button><button class="btn kecil" style="background:var(--ok);border-color:var(--ok)" data-m="Diterima">Setujui Diterima</button><select class="sel" id="m-lain" aria-label="Ubah status lainnya" style="min-height:40px"><option value="">Status lain…</option><option>Baru</option><option>Cadangan</option><option>Ditolak</option></select><button class="btn out kecil" id="m-batal">Batal</button></div>' : '') + '</div>' +
        '<div class="scroll-x"><table class="tbl adm-t"><thead><tr><th style="width:36px"><input type="checkbox" id="pilih-semua" aria-label="Pilih semua di halaman"' + (semuaHal ? ' checked' : '') + '></th><th>No. Daftar</th><th>Nama Lengkap</th><th>Asal Sekolah</th><th>Jurusan</th><th>Berkas</th><th>Status</th><th></th></tr></thead><tbody>' +
        (tampil.length ? tampil.map(function (r) { return '<tr><td><input type="checkbox" data-p="' + esc(r.id) + '"' + (LS.pilih[r.id] ? ' checked' : '') + ' aria-label="Pilih ' + esc(r.nama) + '"></td><td class="no" data-l="No. Daftar">' + esc(r.id) + '</td><td data-l="Nama"><b>' + esc(r.nama) + '</b></td><td data-l="Asal Sekolah">' + esc(r.asal) + '</td><td data-l="Jurusan">' + esc(r.jur) + '</td><td data-l="Berkas">' + berkasIkon(r) + '</td><td data-l="Status">' + pill(r.st) + '</td><td class="aksi"><a class="mini" href="#/pendaftar/' + esc(r.id) + '" aria-label="Lihat ' + esc(r.nama) + '" title="Lihat detail">' + ik('mata') + '</a></td></tr>'; }).join('') : '<tr><td colspan="8"><div class="kosong-adm">' + A.awan() + (d.rows.length ? 'Tidak ada pendaftar yang cocok dengan filter.' : 'Belum ada pendaftar masuk.') + '</div></td></tr>') + '</tbody></table></div>' +
        '<div class="pager"><span>Menampilkan ' + (rows.length ? (LS.hal - 1) * PER + 1 : 0) + '–' + Math.min(rows.length, LS.hal * PER) + ' dari ' + rows.length + ' data</span><nav class="halaman-no" aria-label="Halaman">' + hal + '</nav></div></div>');
      var el = ctx.el;
      $('#f-q').oninput = A.debounce(function (e) { LS.q = e.target.value; LS.hal = 1; var p = e.target.selectionStart; gambar(d); var q = $('#f-q'); q.focus(); try { q.setSelectionRange(p, p); } catch (x) { } }, 200);
      $('#f-j').onchange = function (e) { LS.jur = e.target.value; LS.hal = 1; gambar(d); }; $('#f-s').onchange = function (e) { LS.st = e.target.value; LS.hal = 1; gambar(d); };
      $('#f-reset').onclick = function () { LS.q = LS.jur = LS.st = ''; LS.hal = 1; gambar(d); };
      $('#ekspor').onclick = tombolEkspor(function () { return saring(d); }, 'Data-Pendaftar-SPMB-' + String(d.tahun).replace('/', '-'));
      $('.pager', el).onclick = function (e) { var b = e.target.closest('[data-h]'); if (b) { LS.hal = +b.getAttribute('data-h'); gambar(d); } };
      $('#pilih-semua').onchange = function (e) { tampil.forEach(function (r) { if (e.target.checked) LS.pilih[r.id] = 1; else delete LS.pilih[r.id]; }); gambar(d); };
      $$('[data-p]', el).forEach(function (c) { c.onchange = function () { if (c.checked) LS.pilih[c.getAttribute('data-p')] = 1; else delete LS.pilih[c.getAttribute('data-p')]; gambar(d); }; });
      function massal(st) {
        var ids = Object.keys(LS.pilih); A.konfirmasi('Ubah status ' + ids.length + ' pendaftar?', 'Status akan diubah menjadi "' + st + '" dan langsung terlihat oleh pendaftar di menu Cek Status.', 'Ya, Ubah', '', d.notif ? KABARI : '').then(function (ya) {
          if (!ya) return; API.panggil('pendaftar.massal', { ids: ids, status: st, kabari: kabari(ya) }).then(function (r) { r.rows.forEach(A.ubahBaris); LS.pilih = {}; A.toast(r.rows.length + ' pendaftar diubah menjadi ' + st + '.'); gambar(A.S.p); }, function (er) { A.toast(A.pesanGalat(er), 'bad'); });
        });
      }
      $$('[data-m]', el).forEach(function (b) { b.onclick = function () { massal(b.getAttribute('data-m')); }; });
      var ml = $('#m-lain'); if (ml) ml.onchange = function () { if (ml.value) massal(ml.value); }; var mb = $('#m-batal'); if (mb) mb.onclick = function () { LS.pilih = {}; gambar(d); };
    }
    A.dataPendaftar().then(function (d) { if (!ctx.basi()) { gambar(d); A.onSegar = function (n) { if (!ctx.basi() && !document.activeElement.closest('.bar-alat')) gambar(n); }; } }, ctx.galat);
  });

  /* =============================== DETAIL PENDAFTAR =============================== */
  function detail(ctx) {
    ctx.judul('Detail Pendaftar', 'pendaftar'); ctx.skeleton();
    A.Q('pendaftar.detail', { id: ctx.a }).then(function (d) { if (!ctx.basi()) gambar(d); }, ctx.galat);
    function gambar(d) {
      var wa = waNomor(d.hp), pesanWa = 'Halo ' + d.nama + ', kami panitia SPMB ' + (A.S.p ? A.S.p.sekolah : '') + ' mengenai pendaftaran ' + d.id + '.';
      var jk = d.jk === 'L' ? 'Laki-laki' : d.jk === 'P' ? 'Perempuan' : '-', dl = function (a, b) { return '<dt>' + a + '</dt><dd>' + esc(b || '-') + '</dd>'; };
      var bk = d.berkas.map(function (b) {
        return '<div class="berkas-baris"><span class="ic">' + ik(b.k === 'foto' ? 'gambar' : 'berkas') + '</span><div class="nm"><b>' + esc(b.label) + '</b><small>' + (b.url ? 'Tersimpan di Google Drive' : 'Belum tersimpan') + '</small></div>' + (b.st ? '<span class="chip-st ' + b.st + '">' + (b.st === 'ok' ? 'Terverifikasi' : 'Ditolak') + '</span>' : '') +
          (b.url ? '<div class="tb"><button class="btn out kecil" data-lihat="' + b.k + '">Lihat</button><a class="btn out kecil" href="https://drive.google.com/uc?export=download&id=' + esc(b.fid) + '" target="_blank" rel="noopener noreferrer">Unduh</a><button class="mini ok" data-v="' + b.k + '" data-n="ok" title="Verifikasi berkas" aria-label="Verifikasi ' + esc(b.label) + '">' + ik('centang') + '</button><button class="mini bahaya" data-v="' + b.k + '" data-n="tolak" title="Tolak berkas" aria-label="Tolak ' + esc(b.label) + '">' + ik('x') + '</button></div>' : '') + '</div>';
      }).join('');
      ctx.judul(d.nama, 'pendaftar');
      ctx.isi('<p><a href="#/pendaftar" style="font-weight:800;text-decoration:none">' + ik('panahkiri') + ' Kembali ke daftar</a></p><div class="bar-alat" style="margin-bottom:18px"><div><h2 style="margin:0">' + esc(d.nama) + '</h2><span class="muted" style="font-weight:800;font-variant-numeric:tabular-nums">' + esc(d.id) + '</span> &nbsp; <span id="pill-st">' + pill(d.status) + '</span></div></div>' +
        '<div class="detail-grid"><div><div class="card" style="margin-bottom:16px"><h2>Data Pribadi</h2><dl class="dl">' + dl('Nama Lengkap', d.nama) + dl('Jenis Kelamin', jk) + dl('Tempat, Tgl Lahir', d.tempat_lahir + ', ' + A.tgl(d.tgl_lahir)) + dl('No. HP / WhatsApp', d.hp) + (d.email ? dl('Email', d.email) : '') + dl('Alamat', d.alamat) + dl('Tanggal Mendaftar', A.tglWaktu(d.tanggal)) + '</dl></div>' +
        '<div class="card" style="margin-bottom:16px"><h2>Orang Tua & Sekolah Asal</h2><dl class="dl">' + dl('Nama Orang Tua/Wali', d.nama_ortu) + dl('Pekerjaan', d.pekerjaan_ortu) + dl('Asal Sekolah', d.asal_sekolah + (d.tahun_lulus ? ' (lulus ' + d.tahun_lulus + ')' : '')) + dl('Jurusan Pilihan 1', d.jurusan1) + dl('Jurusan Pilihan 2', d.jurusan2) + '</dl></div>' +
        '<div class="card"><h2>Berkas Persyaratan' + (d.folder_url ? '<a class="btn out kecil" href="' + esc(d.folder_url) + '" target="_blank" rel="noopener noreferrer">' + ik('buka') + ' Folder Drive</a>' : '') + '</h2>' + bk + '<p class="muted" style="font-size:13px;margin:6px 0 0">Berkas bersifat privat. Untuk membukanya, masuk ke Google dengan akun pemilik skrip.</p></div></div>' +
        '<div><div class="card" style="margin-bottom:16px"><h2>Status Seleksi</h2><div class="fld"><label class="l" for="d-st">Ubah Status</label><select class="sel" id="d-st">' + STATUS.map(function (s) { return '<option' + (s === d.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div><div class="fld"><label class="l" for="d-cat">Catatan Admin <span class="muted" style="font-weight:600">(tampil di Cek Status pendaftar)</span></label><textarea class="area" id="d-cat" maxlength="500">' + esc(d.catatan) + '</textarea></div>' +
        (A.S.p && A.S.p.notif ? KABARI : '') + '<button class="btn blok" id="d-simpan">Simpan Status</button><a class="btn out blok" style="margin-top:10px" href="https://wa.me/' + esc(wa) + '?text=' + encodeURIComponent(pesanWa) + '" target="_blank" rel="noopener noreferrer">' + ik('chat') + ' Hubungi via WhatsApp</a></div>' +
        '<div class="card"><h2>Riwayat Status</h2><ol class="garis-waktu" id="riwayat">' + riwayat(d.riwayat) + '</ol></div></div></div>');
      $('#d-simpan').onclick = function () { var b = this; b.disabled = true; API.panggil('pendaftar.status', { id: d.id, status: $('#d-st').value, catatan: $('#d-cat').value, kabari: kabari(ctx.el) }).then(function (n) { A.ubahBaris(n.baris); d = n; $('#pill-st').innerHTML = pill(n.status); $('#riwayat').innerHTML = riwayat(n.riwayat); A.toast('Status pendaftar disimpan.'); }, function (er) { A.toast(A.pesanGalat(er), 'bad'); }).then(function () { b.disabled = false; }); };
      function verif(k, v) { return API.panggil('pendaftar.berkas', { id: d.id, k: k, v: v }).then(function (n) { A.ubahBaris(n.baris); gambar(n); A.toast(v === 'ok' ? 'Berkas ditandai terverifikasi.' : 'Berkas ditandai ditolak.', v === 'ok' ? 'ok' : 'warn'); }, function (er) { A.toast(A.pesanGalat(er), 'bad'); }); }
      $$('[data-v]', ctx.el).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-v'), cur = d.berkas.filter(function (x) { return x.k === k; })[0].st, n = b.getAttribute('data-n'); verif(k, cur === n ? '' : n); }; });
      $$('[data-lihat]', ctx.el).forEach(function (b) { b.onclick = function () {
        var f = d.berkas.filter(function (x) { return x.k === b.getAttribute('data-lihat'); })[0];
        A.modal({ judul: 'Pratinjau: ' + f.label, lebar: true, html: '<iframe class="preview-iframe" src="https://drive.google.com/file/d/' + esc(f.fid) + '/preview" title="Pratinjau ' + esc(f.label) + '" referrerpolicy="no-referrer"></iframe><p class="muted" style="font-size:13px;margin:10px 0 0">Pratinjau kosong? Masuk ke Google dengan akun pemilik skrip, atau <a href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">buka di tab baru</a>.</p>', aksi: [{ teks: 'Tolak Berkas', kls: 'out bahaya', fn: function () { verif(f.k, 'tolak'); } }, { teks: 'Verifikasi Berkas', fn: function () { verif(f.k, 'ok'); } }] });
      }; });
    }
    function riwayat(rw) { return rw.slice().reverse().map(function (r, i) { return '<li class="' + (i === 0 ? 'on' : '') + '"><span class="t">' + (i === 0 ? ik('centang') : '') + '</span><b>' + esc(r.status) + '</b><small>' + esc(r.ket ? r.ket + ' • ' : '') + esc(A.tglWaktu(r.waktu)) + '</small></li>'; }).join(''); }
  }

  /* =============================== LAPORAN =============================== */
  var LP = { g: '', q: '', hal: 1 };
  A.rute('laporan', function (ctx) {
    ctx.judul('Laporan & Rekapitulasi SPMB', 'laporan'); if (!A.S.p) ctx.skeleton();
    function ambil(d) { var g = d.gel[LP.g]; return d.rows.filter(function (r) { var t = hari(r); return !g || (t >= g.mulai && t <= g.selesai); }); }
    function gambar(d) {
      var rows = ambil(d), nama = d.jurusan.slice(); rows.forEach(function (r) { if (nama.indexOf(r.jur) < 0) nama.push(r.jur); });
      var rek = nama.map(function (n) { var o = { n: n, t: 0 }; STATUS.forEach(function (s) { o[s] = 0; }); rows.forEach(function (r) { if (r.jur === n) { o[r.st]++; o.t++; } }); return o; }), tot = { t: rows.length }; STATUS.forEach(function (s) { tot[s] = rows.filter(function (r) { return r.st === s; }).length; });
      var q = LP.q.toLowerCase(), pv = rows.filter(function (r) { return !q || (r.nama + ' ' + r.id + ' ' + r.asal).toLowerCase().indexOf(q) >= 0; }), PV = 8, maks = Math.max(1, Math.ceil(pv.length / PV)); if (LP.hal > maks) LP.hal = maks;
      var pg = pv.slice((LP.hal - 1) * PV, LP.hal * PV);
      ctx.isi('<div class="bar-alat"><div class="grow"><label class="sr" for="l-g">Gelombang</label><select class="sel" id="l-g"><option value="">Semua Gelombang (' + esc(d.tahun) + ')</option>' + d.gel.map(function (g, i) { return '<option value="' + i + '"' + (String(i) === LP.g ? ' selected' : '') + '>' + esc(g.tahap) + ' (' + A.tgl(g.mulai, 1) + ' – ' + A.tgl(g.selesai, 1) + ')</option>'; }).join('') + '</select></div><button class="btn kecil" id="l-terap">Terapkan</button><span class="grow"></span><span id="ekspor-l"><button class="btn out kecil" data-ex="xlsx">' + ik('tabel') + ' Unduh Excel</button> <button class="btn out kecil" data-ex="pdf">' + ik('berkas') + ' Unduh PDF</button></span></div>' +
        '<div class="kartu-tabel"><div class="kepala"><h2>Rekapitulasi per Jurusan</h2><span class="muted">' + rows.length + ' pendaftar</span></div><div class="scroll-x"><table class="tbl adm-t"><thead><tr><th>Jurusan</th>' + STATUS.map(function (s) { return '<th>' + s + '</th>'; }).join('') + '<th>Total</th></tr></thead><tbody>' + rek.map(function (o) { return '<tr><td data-l="Jurusan"><b>' + esc(o.n) + '</b></td>' + STATUS.map(function (s) { return '<td data-l="' + s + '">' + o[s] + '</td>'; }).join('') + '<td data-l="Total"><b>' + o.t + '</b></td></tr>'; }).join('') + '</tbody><tfoot><tr><td data-l="Jurusan">Total Keseluruhan</td>' + STATUS.map(function (s) { return '<td data-l="' + s + '">' + tot[s] + '</td>'; }).join('') + '<td data-l="Total">' + tot.t + '</td></tr></tfoot></table></div></div>' +
        '<div class="kartu-tabel" style="margin-top:16px"><div class="kepala"><h2>Pratinjau Data Pendaftar</h2><input class="inp" id="l-q" type="search" placeholder="Cari nama atau sekolah…" value="' + esc(LP.q) + '" style="max-width:260px" aria-label="Cari di pratinjau"></div><div class="scroll-x"><table class="tbl adm-t"><thead><tr><th>No. Daftar</th><th>Nama Lengkap</th><th>Asal Sekolah</th><th>Jurusan</th><th>Status</th></tr></thead><tbody>' +
        (pg.length ? pg.map(function (r) { return '<tr><td class="no" data-l="No. Daftar">' + esc(r.id) + '</td><td data-l="Nama"><b>' + esc(r.nama) + '</b></td><td data-l="Asal Sekolah">' + esc(r.asal) + '</td><td data-l="Jurusan">' + esc(r.jur) + '</td><td data-l="Status">' + pill(r.st) + '</td></tr>'; }).join('') : '<tr><td colspan="5"><div class="kosong-adm">Tidak ada data.</div></td></tr>') + '</tbody></table></div><div class="pager"><span>' + pv.length + ' data</span><nav class="halaman-no">' + (function () { var h = ''; for (var i = 1; i <= maks; i++) h += '<button data-h="' + i + '"' + (i === LP.hal ? ' class="on"' : '') + '>' + i + '</button>'; return h; })() + '</nav></div></div>');
      $('#l-terap').onclick = function () { LP.g = $('#l-g').value; LP.hal = 1; gambar(d); }; $('#l-g').onchange = function () { LP.g = this.value; LP.hal = 1; gambar(d); };
      $('#l-q').oninput = A.debounce(function (e) { LP.q = e.target.value; LP.hal = 1; var p = e.target.selectionStart; gambar(d); var x = $('#l-q'); x.focus(); try { x.setSelectionRange(p, p); } catch (z) { } }, 200);
      $('.pager', ctx.el).onclick = function (e) { var b = e.target.closest('[data-h]'); if (b) { LP.hal = +b.getAttribute('data-h'); gambar(d); } };
      var judulG = LP.g !== '' ? d.gel[LP.g].tahap : 'Semua Gelombang';
      $('#ekspor-l').onclick = function (e) {
        var b = e.target.closest('[data-ex]'); if (!b) return; if (!rows.length) return A.toast('Tidak ada data untuk diekspor.', 'bad');
        var rekBaris = [['Jurusan'].concat(STATUS, ['Total'])].concat(rek.map(function (o) { return [o.n].concat(STATUS.map(function (s) { return o[s]; }), [o.t]); })).concat([['Total Keseluruhan'].concat(STATUS.map(function (s) { return tot[s]; }), [tot.t])]);
        if (b.getAttribute('data-ex') === 'pdf') { A.cetak('Laporan SPMB', '<h1>Laporan & Rekapitulasi SPMB ' + esc(d.sekolah) + '</h1><p class="s">Tahun ajaran ' + esc(d.tahun) + ' • ' + esc(judulG) + ' • dicetak ' + new Date().toLocaleDateString('id-ID') + '</p><h2>Rekapitulasi per Jurusan</h2><table><thead><tr><th>Jurusan</th>' + STATUS.map(function (s) { return '<th class="n">' + s + '</th>'; }).join('') + '<th class="n">Total</th></tr></thead><tbody>' + rek.map(function (o) { return '<tr><td>' + esc(o.n) + '</td>' + STATUS.map(function (s) { return '<td class="n">' + o[s] + '</td>'; }).join('') + '<td class="n">' + o.t + '</td></tr>'; }).join('') + '</tbody><tfoot><tr><td>Total Keseluruhan</td>' + STATUS.map(function (s) { return '<td class="n">' + tot[s] + '</td>'; }).join('') + '<td class="n">' + tot.t + '</td></tr></tfoot></table><h2>Data Pendaftar</h2>' + tabelCetak(rows)); return; }
        b.disabled = true; ekspor(rows).then(function (full) { A.xlsx('Laporan-SPMB-' + String(d.tahun).replace('/', '-') + '.xlsx', [{ nama: 'Rekapitulasi', beku: 1, lebar: [34, 12, 14, 12, 12, 12, 10], baris: rekBaris }, lembarData(full)]); A.toast('File Excel diunduh.'); }, function (er) { A.toast(A.pesanGalat(er), 'bad'); }).then(function () { b.disabled = false; });
      };
    }
    A.dataPendaftar().then(function (d) {
      if (ctx.basi()) return;
      d.gel = d.jadwal.filter(function (j) { return /gelombang/i.test(j.tahap) && /^\d{4}-\d{2}-\d{2}$/.test(j.mulai) && /^\d{4}-\d{2}-\d{2}$/.test(j.selesai); });
      gambar(d); A.onSegar = null;
    }, ctx.galat);
  });
})();
