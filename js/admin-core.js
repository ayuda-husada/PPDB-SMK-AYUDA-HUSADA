/* admin-core.js — inti panel admin PPDB SMK Ayuda Husada: ikon, API bertoken, login, cangkang, router, grafik, ekspor Excel/PDF. */
(function () {
  'use strict';
  var CFG = window.CONFIG || {}, DEMO = !CFG.GAS_API_URL || /GANTI|XXXX/.test(CFG.GAS_API_URL);
  var ADM = window.ADM = { rutes: {}, S: { p: null, tp: 0, meta: null }, user: null };

  /* ---------- Ikon ---------- */
  var IK = {
    dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z', group: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
    megafon: 'm3 11 18-5v12L3 14zM11.6 16.8a3 3 0 1 1-5.8-1.6', kalender: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    kutip: 'M3 21c3 0 7-1 7-8V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4M15 21c3 0 7-1 7-8V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4',
    gedung: 'M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01', berkas: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8',
    setelan: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    grafik: 'M18 20V10M12 20V4M6 20v-6', keluar: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', mata: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    matatutup: 'M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22',
    sampah: 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6', pena: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    silang: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 9l-6 6M9 9l6 6', centangl: 'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4 12 14l-3-3', centang: 'M20 6 9 17l-5-5', x: 'M18 6 6 18M6 6l12 12',
    unggah: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12', plus: 'M12 5v14M5 12h14', link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7', tabel: 'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18',
    buka: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3', lock: 'M5 11h14v10H5zM7 11V7a5 5 0 0 1 10 0v4', menu: 'M4 6h16M4 12h16M4 18h16',
    panahkiri: 'M19 12H5M11 18l-6-6 6-6', panah: 'M5 12h14M13 6l6 6-6 6', kanan: 'm9 18 6-6-6-6', kiri: 'm15 18-6-6 6-6', cari: 'm21 21-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
    chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', unduh: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3', peringatan: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01', stetoskop: 'M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1M8 15v1a6 6 0 0 0 12 0v-3M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    gambar: 'M3 5h18v14H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 19', atas: 'm18 15-6-6-6 6', bawah: 'm6 9 6 6 6-6', jam: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    kirim: 'm22 2-7 20-4-9-9-4zM22 2 11 13', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', kunci: 'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4', refresh: 'M23 4v6h-6M1 20v-6h6M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15'
  };
  function ik(n, c) { return '<svg class="ik ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (IK[n] || IK.info) + '"/></svg>'; }
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function tgl(s, kecil) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return String(s || ''); var b = BLN[+m[2] - 1] || ''; return (+m[3]) + ' ' + (kecil ? b.slice(0, 3) : b) + ' ' + m[1]; }
  function tglWaktu(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/); return m ? (+m[3]) + ' ' + BLN[+m[2] - 1] + ' ' + m[1] + ', ' + m[4] + '.' + m[5] + ' WIB' : tgl(s); }
  function awan() { return '<svg class="awan" viewBox="0 0 90 70" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 54a14 14 0 0 1-1-28 20 20 0 0 1 38-4 16 16 0 0 1 8 32z"/><path d="M34 38v.01M54 38v.01M38 46c4 4 10 4 14 0"/></svg>'; }
  function foto(url, ikon) { return '<span class="foto thumb"><span class="ikon">' + ik(ikon || 'gambar') + '</span>' + (url ? '<img src="' + esc(url) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '') + '</span>'; }
  function thumbDrive(u) { u = String(u || '').trim(); if (/^icons\/[\w.\-]+$/i.test(u) || /^data:image\/svg\+xml;base64,[A-Za-z0-9+\/=]+$/.test(u)) return u; var m = u.match(/drive\.google\.com\/file\/d\/([\w-]{20,})/) || u.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*id=([\w-]{20,})/); return m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w400' : (/^https?:\/\//i.test(u) ? u : ''); }
  document.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG' && t.closest('.foto')) t.remove(); }, true);
  var STATUS = ['Baru', 'Terverifikasi', 'Diterima', 'Cadangan', 'Ditolak'];
  function pill(s) { return '<span class="pill ' + esc(s) + '">' + esc(s) + '</span>'; }
  Object.assign(ADM, { ik: ik, esc: esc, $: $, $$: $$, debounce: debounce, tgl: tgl, tglWaktu: tglWaktu, awan: awan, foto: foto, thumbDrive: thumbDrive, STATUS: STATUS, pill: pill, DEMO: DEMO });

  function toast(pesan, jenis) {
    var w = $('#toast'), t = document.createElement('div'); t.className = 'toast ' + (jenis || 'ok'); t.setAttribute('role', jenis === 'bad' ? 'alert' : 'status'); t.innerHTML = ik(jenis === 'bad' ? 'peringatan' : 'centangl') + '<span>' + esc(pesan) + '</span>'; w.appendChild(t);
    setTimeout(function () { t.style.cssText = 'opacity:0;transition:opacity .3s'; setTimeout(function () { t.remove(); }, 320); }, jenis === 'bad' ? 5200 : 3000);
  }
  function modal(o) {
    var w = document.createElement('div'); w.className = 'modal-w'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.innerHTML = '<div class="modal-k' + (o.lebar ? ' lebar' : '') + '">' + (o.judul ? '<header><h3>' + esc(o.judul) + '</h3><button class="mini" data-x aria-label="Tutup">' + ik('x') + '</button></header>' : '') + '<div class="isi">' + (o.html || '') + '</div>' + (o.aksi ? '<footer>' + o.aksi.map(function (a, i) { return '<button class="btn ' + (a.kls || '') + '" data-i="' + i + '">' + esc(a.teks) + '</button>'; }).join('') + '</footer>' : '') + '</div>';
    function tutup() { w.remove(); document.removeEventListener('keydown', esc_); }
    function esc_(e) { if (e.key === 'Escape') tutup(); }
    w.addEventListener('click', function (e) { if (e.target === w || e.target.closest('[data-x]')) return tutup(); var b = e.target.closest('[data-i]'); if (b && o.aksi[+b.getAttribute('data-i')].fn) { var r = o.aksi[+b.getAttribute('data-i')].fn(w, tutup); if (r !== false) tutup(); } else if (b) tutup(); });
    document.addEventListener('keydown', esc_); $('#modal').appendChild(w); var f = $('input,select,textarea,button.btn', w); if (f) f.focus(); return { el: w, tutup: tutup };
  }
  function konfirmasi(judul, pesan, tombol, kls) {
    return new Promise(function (ok) { modal({ html: '<div class="center"><div class="ikon-bahaya">' + ik('peringatan') + '</div><h3>' + esc(judul) + '</h3><p class="muted">' + esc(pesan) + '</p></div>', aksi: [{ teks: 'Batal', kls: 'out', fn: function () { ok(false); } }, { teks: tombol || 'Hapus', kls: kls === undefined ? 'bahaya' : kls, fn: function () { ok(true); } }] }); });
  }
  Object.assign(ADM, { toast: toast, modal: modal, konfirmasi: konfirmasi });

  /* ---------- API bertoken ---------- */
  var BACA = { 'pendaftar.semua': 1, 'pendaftar.ekspor': 1, 'pendaftar.detail': 1, 'konten.meta': 1, 'konten.list': 1, 'pengaturan.get': 1, 'ai.status': 1, 'user.list': 1, 'auth.saya': 1 };
  function GalatApi(code, message, fields) { this.code = code; this.message = message; this.fields = fields || null; }
  GalatApi.prototype = Object.create(Error.prototype);
  var Muat = { n: 0, mulai: function () { this.n++; var b = $('#muat'); b.classList.add('on'); b.style.width = '70%'; }, selesai: function () { this.n = Math.max(0, this.n - 1); if (!this.n) { var b = $('#muat'); b.style.width = '100%'; setTimeout(function () { if (!Muat.n) { b.classList.remove('on'); b.style.width = '0'; } }, 250); } } };
  var API = ADM.API = {
    token: '',
    panggil: function (action, payload, o) {
      o = o || {}; if (DEMO) return Promise.reject(new GalatApi('DEMO', 'Mode demo: isi GAS_API_URL di js/config.js dengan URL /exec backend Anda.'));
      if (!o.diam) Muat.mulai();
      return this._kirim({ action: action, payload: payload || {}, token: this.token }, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai();
        if (!res.ok) { var er = res.error || {}; if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') ADM.paksaKeluar('Sesi berakhir. Silakan masuk kembali.'); throw new GalatApi(er.code, er.message, er.fields); }
        return res.data;
      }, function (err) { if (!o.diam) Muat.selesai(); throw err instanceof GalatApi ? err : new GalatApi('JARINGAN', (err && err.message) || 'Koneksi gagal.'); });
    },
    _kirim: function (req, o, coba) {
      var self = this, c = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, o.batasMs || 45000), ulang = !!BACA[req.action];
      return fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c ? c.signal : undefined })
        .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (x) { try { return JSON.parse(x); } catch (e) { throw new Error('Respons server bukan JSON. Periksa URL /exec dan akses "Anyone".'); } })
        .then(function (res) { if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return new Promise(function (ok) { setTimeout(ok, 700 * (coba + 1)); }).then(function () { return self._kirim(req, o, coba + 1); }); return res; },
          function (err) { clearTimeout(t); if (ulang && coba < 2) return new Promise(function (ok) { setTimeout(ok, 600 * (coba + 1)); }).then(function () { return self._kirim(req, o, coba + 1); }); throw new GalatApi('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa sinyal Anda.'); });
    }
  };
  ADM.GalatApi = GalatApi;
  ADM.pesanGalat = function (e) { return (e && e.message) || 'Terjadi kesalahan.'; };

  /* ---------- Data pendaftar bersama (satu panggilan untuk dashboard, daftar, laporan) ---------- */
  ADM.dataPendaftar = function (paksa) {
    var S = ADM.S; if (!paksa && S.p && Date.now() - S.tp < 45000) return Promise.resolve(S.p);
    if (!S.sedang) S.sedang = API.panggil('pendaftar.semua', {}, { diam: !!S.p }).then(function (d) { S.p = d; S.tp = Date.now(); S.sedang = null; ADM.perbaruiLencana(); return d; }, function (e) { S.sedang = null; throw e; });
    if (S.p && !paksa) { S.sedang.then(function (n) { if (ADM.onSegar) ADM.onSegar(n); }, function () { }); return Promise.resolve(S.p); }   // tampil data lama dulu, segarkan di latar
    return S.sedang;
  };
  ADM.ubahBaris = function (b) { var p = ADM.S.p; if (!p || !b) return; for (var i = 0; i < p.rows.length; i++) if (p.rows[i].id === b.id) { p.rows[i] = b; break; } ADM.perbaruiLencana(); };
  ADM.perbaruiLencana = function () { var e = $('#lenc-baru'), p = ADM.S.p; if (e && p) { var n = p.rows.filter(function (r) { return r.st === 'Baru'; }).length; e.textContent = n; e.hidden = !n; } };
  ADM.meta = function () { var S = ADM.S; if (S.meta) return Promise.resolve(S.meta); return API.panggil('konten.meta', {}, { diam: true }).then(function (m) { S.meta = m; return m; }); };

  /* ---------- Login ---------- */
  function tampilLogin(pesan) {
    $('#app').hidden = true; var l = $('#login'); l.hidden = false;
    l.innerHTML = '<form class="kartu-login" id="f-login" novalidate><span class="doodle">Halo, Panitia!</span><div class="logo-b' + (ADM.logoUrl ? ' kustom' : '') + '">' + logoIsi() + '</div><h1>Panel Admin PPDB</h1><p class="muted" style="margin-bottom:20px">SMK Ayuda Husada</p>' +
      (DEMO ? '<div class="notif warn" style="text-align:left">' + ik('peringatan') + '<span>Backend belum dihubungkan. Isi <b>GAS_API_URL</b> pada <code>js/config.js</code> terlebih dahulu.</span></div>' : '') +
      '<div class="notif bad" id="l-galat" role="alert" style="text-align:left"' + (pesan ? '' : ' hidden') + '>' + ik('peringatan') + '<span>' + esc(pesan || '') + '</span></div>' +
      '<div class="fld"><label class="l" for="l-u">Username</label><input class="inp" id="l-u" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>' +
      '<div class="fld"><label class="l" for="l-p">Kata Sandi</label><div class="pw-w"><input class="inp" id="l-p" type="password" autocomplete="current-password" required><button type="button" id="l-mata" aria-label="Tampilkan kata sandi">' + ik('mata') + '</button></div></div>' +
      '<button class="btn blok" id="l-btn" type="submit">Masuk</button><p style="margin:18px 0 0"><a href="index.html" style="font-weight:800;text-decoration:none">' + ik('panahkiri') + ' Kembali ke Website</a></p></form>';
    $('#l-mata').onclick = function () { var p = $('#l-p'), t = p.type === 'password'; p.type = t ? 'text' : 'password'; this.innerHTML = ik(t ? 'matatutup' : 'mata'); };
    $('#f-login').onsubmit = function (e) {
      e.preventDefault(); var u = $('#l-u').value.trim(), p = $('#l-p').value, g = $('#l-galat'), b = $('#l-btn');
      if (!u || !p) { g.hidden = false; g.lastChild.textContent = 'Isi username dan kata sandi.'; return; }
      g.hidden = true; b.disabled = true; b.innerHTML = '<span class="spin"></span> Memeriksa…';
      API.panggil('auth.login', { username: u, password: p }).then(function (d) {
        API.token = d.token; ADM.user = d.user; try { sessionStorage.setItem('adm_tok', d.token); sessionStorage.setItem('adm_user', JSON.stringify(d.user)); } catch (x) { }
        $('#l-p').value = ''; masuk(true);
      }, function (er) { b.disabled = false; b.textContent = 'Masuk'; g.hidden = false; g.lastChild.textContent = er.message; $('#l-p').value = ''; $('#l-p').focus(); });
    };
    setTimeout(function () { var u = $('#l-u'); if (u) u.focus(); }, 50);
  }
  /* logo & ikon kustom: dibaca dari cache situs publik (satu asal), diperbarui saat pengaturan dimuat/disimpan */
  ADM.logoUrl = ''; ADM.ikonUrl = '';
  try { var cp = JSON.parse(localStorage.getItem('ppdb_pub_v1') || 'null'); if (cp && cp.d && cp.d.set) { ADM.logoUrl = thumbDrive(cp.d.set.logo) || ''; ADM.ikonUrl = thumbDrive(cp.d.set.ikon) || ''; } } catch (e) { }
  function logoIsi() { return ADM.logoUrl ? '<img src="' + esc(ADM.logoUrl) + '" alt="" referrerpolicy="no-referrer">' : ik('stetoskop'); }
  ADM.setLogo = function (logo, ikon) {
    ADM.logoUrl = thumbDrive(logo) || ''; ADM.ikonUrl = thumbDrive(ikon) || '';
    $$('.logo-b,.side .merek .logo').forEach(function (e) { e.classList.toggle('kustom', !!ADM.logoUrl); e.innerHTML = logoIsi(); });
    var f = ADM.ikonUrl || ADM.logoUrl; if (f) { var l = $('link[rel="icon"]'); if (l) { l.href = f; l.removeAttribute('type'); } }
  };
  document.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG') { var lg = t.closest('.logo-b,.logo'); if (lg) { lg.classList.remove('kustom'); lg.innerHTML = ik('stetoskop'); } } }, true);
  ADM.paksaKeluar = function (pesan) { API.token = ''; ADM.user = null; ADM.S = { p: null, tp: 0, meta: null }; try { sessionStorage.removeItem('adm_tok'); sessionStorage.removeItem('adm_user'); } catch (e) { } tampilLogin(pesan); };
  ADM.keluar = function () { API.panggil('auth.keluar', {}, { diam: true }).then(function () { }, function () { }); ADM.paksaKeluar(''); };

  /* ---------- Cangkang & router ---------- */
  var MENU = [['dashboard', 'Dashboard', 'dashboard', '#/'], ['pendaftar', 'Pendaftar', 'group', '#/pendaftar'], ['pengumuman', 'Pengumuman', 'megafon', '#/konten/pengumuman'], ['kegiatan', 'Kegiatan', 'kalender', '#/konten/kegiatan'], ['testimoni', 'Testimoni', 'kutip', '#/konten/testimoni'], ['fasilitas', 'Fasilitas', 'gedung', '#/konten/fasilitas'], ['jadwal', 'Jadwal & Panduan', 'berkas', '#/konten/jadwal'], ['pengaturan', 'Pengaturan Situs', 'setelan', '#/pengaturan'], ['laporan', 'Laporan', 'grafik', '#/laporan']];
  function bangunCangkang() {
    $('#side').innerHTML = '<a class="merek" href="#/"><span class="logo' + (ADM.logoUrl ? ' kustom' : '') + '">' + logoIsi() + '</span><span><b>Ayuda Husada</b><small>Admin PPDB</small></span></a><nav>' + MENU.map(function (m) { return '<a class="nv" href="' + m[3] + '" data-m="' + m[0] + '">' + ik(m[2]) + '<span>' + m[1] + '</span>' + (m[0] === 'pendaftar' ? '<span class="lenc" id="lenc-baru" hidden></span>' : '') + '</a>'; }).join('') + '</nav><div class="keluar"><button class="nv" id="btn-keluar">' + ik('keluar') + '<span>Keluar</span></button></div>';
    var u = ADM.user || { nama: 'Admin', role: 'admin' };
    $('#profil').innerHTML = '<span class="av">' + esc((u.nama || 'A').trim().charAt(0).toUpperCase()) + '</span><span class="nm"><b>' + esc(u.nama) + '</b><small>' + (u.role === 'superadmin' ? 'Super Admin' : 'Admin Panitia') + '</small></span>';
    $('#burger').innerHTML = ik('menu'); $('.lihat-web').insertAdjacentHTML('afterbegin', ik('buka'));
    $('#btn-keluar').onclick = function () { ADM.keluar(); };
    $('#burger').onclick = function () { $('#side').classList.add('on'); $('#tabir').style.display = 'block'; };
    $('#tabir').onclick = tutupMenu;
  }
  function tutupMenu() { $('#side').classList.remove('on'); $('#tabir').style.display = ''; }
  var Rt = ADM.Router = {
    seq: 0, parse: function () { var h = (location.hash || '#/').replace(/^#\/?/, '').split('/'); return { id: h[0] || 'dashboard', a: decodeURIComponent(h[1] || ''), b: decodeURIComponent(h[2] || '') }; },
    tampil: function () {
      if (!API.token) return; var r = this.parse(), h = ADM.rutes[r.id] || ADM.rutes.dashboard, seq = ++this.seq, el = $('#isi');
      var ctx = { a: r.a, b: r.b, seq: seq, basi: function () { return seq !== Rt.seq; }, el: el, isi: function (html) { if (!ctx.basi()) { el.innerHTML = html; } return !ctx.basi(); }, judul: function (t, menu) { $('#judul-hal').textContent = t; document.title = t + ' — Admin PPDB'; $$('#side a.nv').forEach(function (a) { var on = a.getAttribute('data-m') === (menu || r.id); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }, skeleton: function () { el.innerHTML = '<div class="skel" style="height:36px;width:40%;margin-bottom:16px"></div><div class="pgrid p5"><div class="skel" style="height:84px"></div><div class="skel" style="height:84px"></div><div class="skel" style="height:84px"></div></div><div class="skel" style="height:260px;margin-top:16px"></div>'; }, galat: function (e) { ctx.isi('<div class="card kosong-adm">' + awan() + '<h2 style="justify-content:center">Data belum bisa dimuat</h2><p>' + esc(ADM.pesanGalat(e)) + '</p><button class="btn" id="coba-lagi">Coba lagi</button></div>'); var b = $('#coba-lagi'); if (b) b.onclick = function () { Rt.tampil(); }; } };
      ADM.onSegar = null; tutupMenu(); window.scrollTo(0, 0); h(ctx);
    }
  };
  ADM.rute = function (id, fn) { ADM.rutes[id] = fn; };
  function masuk(baru) {
    $('#login').hidden = true; $('#app').hidden = false; bangunCangkang(); if (!ADM._hc) { ADM._hc = 1; window.addEventListener('hashchange', function () { Rt.tampil(); }); }
    if (baru) location.hash = '#/'; Rt.tampil(); ADM.dataPendaftar().then(function () { }, function () { });
  }
  ADM.mulai = function () {
    var t = null, u = null; try { t = sessionStorage.getItem('adm_tok'); u = JSON.parse(sessionStorage.getItem('adm_user') || 'null'); } catch (e) { }
    if (t && u && !DEMO) { API.token = t; ADM.user = u; masuk(false); } else tampilLogin('');
  };
  document.addEventListener('DOMContentLoaded', function () { ADM.mulai(); });

  /* ---------- Grafik ringan (tanpa pustaka) ---------- */
  var WARNA = { Baru: '#94A3B8', Terverifikasi: '#3B82F6', Diterima: '#22C55E', Cadangan: '#F59E0B', Ditolak: '#EF4444' };
  ADM.WARNA = WARNA;
  ADM.hbar = function (items, warna) {
    if (!items.length) return '<div class="kosong-adm">Belum ada data.</div>'; var mx = Math.max.apply(null, items.map(function (x) { return x.v; })) || 1;
    return '<div class="hbar">' + items.map(function (x) { return '<div class="r"><span class="n" title="' + esc(x.l) + '">' + esc(x.l) + '</span><span class="tr"><i style="width:' + Math.max(2, Math.round(x.v / mx * 100)) + '%;background:' + (warna || 'var(--primary)') + '"></i></span><b>' + x.v + '</b></div>'; }).join('') + '</div>';
  };
  ADM.garis = function (pts) {
    var W = 520, H = 190, L = 30, B = 28, T = 12, R = 10, n = pts.length, mx = Math.max(3, Math.max.apply(null, pts.map(function (p) { return p.v; })));
    var X = function (i) { return L + (W - L - R) * (n < 2 ? .5 : i / (n - 1)); }, Y = function (v) { return T + (H - T - B) * (1 - v / mx); };
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join(' '), area = d + ' L' + X(n - 1).toFixed(1) + ' ' + (H - B) + ' L' + X(0).toFixed(1) + ' ' + (H - B) + 'Z';
    var grid = [0, .5, 1].map(function (f) { var y = T + (H - T - B) * (1 - f); return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="#E4E4F4"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#6B6BA0">' + Math.round(mx * f) + '</text>'; }).join('');
    var lab = pts.map(function (p, i) { return (n <= 8 || i % 2 === 0) ? '<text x="' + X(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#6B6BA0">' + esc(p.l) + '</text>' : ''; }).join('');
    return '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik tren pendaftaran per hari">' + grid + '<path d="' + area + '" fill="rgba(65,65,201,.12)"/><path d="' + d + '" fill="none" stroke="#4141C9" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' + pts.map(function (p, i) { return '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="4" fill="#fff" stroke="#4141C9" stroke-width="2.5"><title>' + esc(p.l) + ': ' + p.v + '</title></circle>'; }).join('') + lab + '</svg>';
  };
  ADM.donat = function (parts, total) {
    var r = 52, c = 2 * Math.PI * r, off = 0, ada = parts.filter(function (p) { return p.v > 0; });
    var seg = ada.map(function (p) { var len = p.v / total * c, s = '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="' + p.c + '" stroke-width="22" stroke-dasharray="' + len.toFixed(2) + ' ' + (c - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"><title>' + esc(p.l) + ': ' + p.v + '</title></circle>'; off += len; return s; }).join('');
    return '<div class="donut-w"><svg viewBox="0 0 140 140" width="170" height="170" role="img" aria-label="Komposisi status seleksi"><circle cx="70" cy="70" r="' + r + '" fill="none" stroke="#EEEEFA" stroke-width="22"/>' + seg + '<text x="70" y="68" text-anchor="middle" font-size="26" font-weight="700" font-family="Poppins,sans-serif" fill="#23236B">' + total + '</text><text x="70" y="86" text-anchor="middle" font-size="11" fill="#6B6BA0">pendaftar</text></svg><div class="legenda">' + parts.map(function (p) { return '<div><i style="background:' + p.c + '"></i>' + esc(p.l) + ' <b>' + p.v + '</b> <span class="muted">(' + (total ? Math.round(p.v / total * 100) : 0) + '%)</span></div>'; }).join('') + '</div></div>';
  };

  /* ---------- Ekspor: Excel (.xlsx tanpa pustaka) & PDF (cetak) ---------- */
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipSimpan(files) {
    var enc = new TextEncoder(), parts = [], cd = [], off = 0;
    function u16(n) { return [n & 255, (n >> 8) & 255]; } function u32(n) { return [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255]; }
    files.forEach(function (f) {
      var nm = enc.encode(f.n), d = enc.encode(f.d), crc = crc32(d), h = [0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(d.length), u32(d.length), u16(nm.length), u16(0));
      parts.push(new Uint8Array(h), nm, d); cd.push([0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(d.length), u32(d.length), u16(nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off)), nm); off += h.length + nm.length + d.length;
    });
    var cdLen = 0, cdParts = []; cd.forEach(function (x) { var a = x instanceof Uint8Array ? x : new Uint8Array(x); cdParts.push(a); cdLen += a.length; });
    var end = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0].concat(u16(files.length), u16(files.length), u32(cdLen), u32(off), u16(0)));
    return new Blob(parts.concat(cdParts, [end]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function xl(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''); }
  function kol(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  ADM.xlsx = function (nama, sheets) {
    var files = [{ n: '[Content_Types].xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { n: '_rels/.rels', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { n: 'xl/workbook.xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + sheets.map(function (s, i) { return '<sheet name="' + xl(s.nama.slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>' },
      { n: 'xl/_rels/workbook.xml.rels', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { n: 'xl/styles.xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF4141C9"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/></cellXfs></styleSheet>' }];
    sheets.forEach(function (s, si) {
      var lebar = (s.lebar || []).map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('');
      files.push({ n: 'xl/worksheets/sheet' + (si + 1) + '.xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">' + (s.beku ? '<pane ySplit="' + s.beku + '" topLeftCell="A' + (s.beku + 1) + '" activePane="bottomLeft" state="frozen"/>' : '') + '</sheetView></sheetViews>' + (lebar ? '<cols>' + lebar + '</cols>' : '') + '<sheetData>' + s.baris.map(function (r, ri) { return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) { var ref = kol(ci) + (ri + 1), st = ri < (s.beku || 0) ? ' s="1"' : ''; return typeof v === 'number' ? '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>' : '<c r="' + ref + '" t="inlineStr"' + st + '><is><t xml:space="preserve">' + xl(v == null ? '' : v) + '</t></is></c>'; }).join('') + '</row>'; }).join('') + '</sheetData></worksheet>' });
    });
    var blob = zipSimpan(files), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  };
  ADM.cetak = function (judul, html) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
    var d = f.contentWindow.document; d.open(); d.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>' + esc(judul) + '</title><style>@page{size:A4 landscape;margin:12mm}body{font:12px/1.45 Arial,sans-serif;color:#23236B}h1{font-size:18px;margin:0 0 4px}p.s{margin:0 0 12px;color:#555}h2{font-size:14px;margin:16px 0 6px}table{width:100%;border-collapse:collapse;margin-bottom:8px}th{background:#4141C9;color:#fff;text-align:left;padding:5px 7px;font-size:11px}td{padding:4px 7px;border-bottom:1px solid #ddd}tr:nth-child(even) td{background:#F6F6FF}tfoot td{font-weight:700;background:#E8E8FA}td.n,th.n{text-align:right}</style></head><body>' + html + '</body></html>'); d.close();
    setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('Pencetakan diblokir peramban.', 'bad'); } setTimeout(function () { f.remove(); }, 2000); }, 250);
  };
})();
