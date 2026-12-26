/* core.js — inti frontend PPDB SMK Ayuda Husada: ikon, util, klien API, lapisan data (SWR), router.
 * Pola gas-scale-turbo2: satu klik ≤ 1 perjalanan jaringan, kembali ke menu = 0, tampil dulu lalu segarkan di latar. */
(function () {
  'use strict';
  var CFG = window.CONFIG || {};
  var DEMO = !CFG.GAS_API_URL || /GANTI|XXXX/.test(CFG.GAS_API_URL);
  var P = window.PPDB = { DEMO: DEMO, aksi: {}, halaman: {}, hooks: [] };

  /* ---------- Ikon SVG (satu sumber, tanpa pustaka/CDN) ---------- */
  var IK = {
    menu: 'M4 6h16M4 12h16M4 18h16', x: 'M18 6 6 18M6 6l12 12', panah: 'M5 12h14M13 6l6 6-6 6', panahkiri: 'M19 12H5M11 18l-6-6 6-6', kanan: 'm9 18 6-6-6-6', kiri: 'm15 18-6-6 6-6',
    centang: 'M20 6 9 17l-5-5', telp: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',
    chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', unduh: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    berkas: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8', kalender: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    lokasi: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', cari: 'm21 21-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
    unggah: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12', jam: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    megafon: 'm3 11 18-5v12L3 14zM11.6 16.8a3 3 0 1 1-5.8-1.6', gedung: 'M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01', topi: 'M22 10 12 5 2 10l10 5zM6 12v5c3 3 9 3 12 0v-5',
    hati: 'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z',
    stetoskop: 'M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1M8 15v1a6 6 0 0 0 12 0v-3M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', perisai: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    pena: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', salin: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1', kirim: 'm22 2-7 20-4-9-9-4zM22 2 11 13',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01', peringatan: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
    sematkan: 'M12 17v5M9 10.8V4h6v6.8l2 3.2H7z', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', gambar: 'M3 5h18v14H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 19',
    kilau: 'M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8', klip: 'm21.4 11-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6', tiktok: 'M16 3a5 5 0 0 0 5 5v3a8 8 0 0 1-5-1.6V15a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3V3z',
    facebook: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z', instagram: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.5 6.5h.01',
    plus: 'M12 5v14M5 12h14', bintang: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z'
  };
  var IK_ISI = { main: 'M8 5v14l11-7z', bintang: IK.bintang };
  function ik(n, cls) {
    if (IK_ISI[n]) return '<svg class="ik isi ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IK_ISI[n] + '"/></svg>';
    return '<svg class="ik ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (IK[n] || IK.info) + '"/></svg>';
  }
  var IKON_SEBUT = { stetoskop: 'stetoskop', gedung: 'gedung', topi: 'topi', hati: 'hati', berkas: 'berkas', pena: 'pena', centang: 'centang', perisai: 'perisai', megafon: 'megafon' };
  function ikonDari(nama) { return IKON_SEBUT[nama] || 'kilau'; }

  /* ---------- Util ---------- */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function tgl(s, singkat) {
    var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return String(s || '');
    var b = BULAN[+m[2] - 1] || ''; return (+m[3]) + ' ' + (singkat ? b.slice(0, 3) : b) + ' ' + m[1];
  }
  function paragraf(arr) { return (arr || []).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join(''); }
  /* Foto Google Drive diminta sesuai lebar layar (HP cukup 480–800 px), bukan selalu ukuran penuh */
  function srcset(url) { return /drive\.google\.com\/thumbnail\?/.test(url) && /sz=w\d+/.test(url) ? ' srcset="' + [480, 800, 1200, 1600].map(function (w) { return esc(url.replace(/sz=w\d+/, 'sz=w' + w)) + ' ' + w + 'w'; }).join(', ') + '" sizes="auto, (max-width:700px) 100vw, 640px"' : ''; }
  function foto(url, cls, ikon, alt, gaya) {
    return '<span class="foto ' + (cls || '') + '"' + (gaya ? ' style="' + gaya + '"' : '') + '><span class="ikon">' + ik(ikon || 'gambar') + '</span>' + (url ? '<img src="' + esc(url) + '"' + srcset(url) + ' alt="' + esc(alt || '') + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '') + '</span>';
  }
  /* Foto yang bentuknya jauh berbeda dari bingkainya (mis. potret di bingkai lebar) ditampilkan UTUH dengan latar buram, bukan dipotong. */
  document.addEventListener('load', function (e) {
    var i = e.target; if (!i || i.tagName !== 'IMG' || i.className || !i.naturalWidth) return;
    var w = i.parentElement; if (!w || !w.classList.contains('foto') || w.closest('.testi, .arch, .polaroid, .jelajah')) return;
    var b = w.getBoundingClientRect(); if (!b.height) return;
    var beda = (i.naturalWidth / i.naturalHeight) / (b.width / b.height); if (beda < 1.5 && beda > 0.67) return;
    var l = document.createElement('img'); l.className = 'buram'; l.alt = ''; l.setAttribute('aria-hidden', 'true'); l.referrerPolicy = 'no-referrer'; l.src = i.currentSrc || i.src; w.insertBefore(l, i); w.classList.add('utuh');
  }, true);
  /* Video YouTube: gambar dulu, pemutar baru dimuat saat ditekan (hemat kuota & halaman tetap cepat) */
  function video(v, judul) {
    return '<div class="video' + (v.tegak ? ' tegak' : '') + '"><button type="button" data-act="putar-video" data-id="' + esc(v.yt) + '" data-judul="' + esc(judul || 'Video sekolah') + '" aria-label="Putar video: ' + esc(judul || 'Video sekolah') + '"><img src="https://i.ytimg.com/vi/' + esc(v.yt) + '/hqdefault.jpg" alt="" loading="lazy" decoding="async"><span class="play"><span>' + ik('main') + '</span></span></button></div>' +
      '<a class="buka-yt" href="https://www.youtube.com/' + (v.tegak ? 'shorts/' : 'watch?v=') + esc(v.yt) + '" target="_blank" rel="noopener">Buka di YouTube ' + ik('kanan') + '</a>';
  }
  function awan() { return '<svg class="awan" viewBox="0 0 90 70" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 54a14 14 0 0 1-1-28 20 20 0 0 1 38-4 16 16 0 0 1 8 32z"/><path d="M34 38v.01M54 38v.01M38 46c4 4 10 4 14 0"/></svg>'; }
  function waUrl(teks) { var d = P.d; return d && d.set.wa ? 'https://wa.me/' + d.set.wa + (teks ? '?text=' + encodeURIComponent(teks) : '') : '#'; }
  function toast(pesan, jenis) {
    var w = $('#toast'); if (!w) return;
    var t = document.createElement('div'); t.className = 'toast ' + (jenis || ''); t.setAttribute('role', 'status'); t.innerHTML = ik(jenis === 'bad' ? 'peringatan' : 'centang') + '<span>' + esc(pesan) + '</span>';
    w.appendChild(t); setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(function () { t.remove(); }, 320); }, 3200);
  }
  function salin(teks) {
    function cadangan() { var a = document.createElement('textarea'); a.value = teks; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast('Tersalin', 'ok'); } catch (e) { toast('Tekan Ctrl+C untuk menyalin', 'warn'); } a.remove(); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(teks).then(function () { toast('Tersalin', 'ok'); }, cadangan); else cadangan();
  }
  function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
  P.esc = esc; P.ik = ik; P.ikonDari = ikonDari; P.$ = $; P.$$ = $$; P.debounce = debounce; P.tgl = tgl; P.paragraf = paragraf; P.foto = foto; P.video = video; P.awan = awan; P.waUrl = waUrl; P.toast = toast; P.salin = salin;

  /* ---------- Klien API ---------- */
  function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
  ApiError.prototype = Object.create(Error.prototype);
  var BACA = { 'publik.data': 1, 'ppdb.status': 1, 'cs.tanya': 1 };
  var Muat = { n: 0, mulai: function () { this.n++; var b = $('#muat'); if (b) { b.classList.add('on'); b.style.width = '70%'; } }, selesai: function () { this.n = Math.max(0, this.n - 1); var b = $('#muat'); if (b && !this.n) { b.style.width = '100%'; setTimeout(function () { if (!Muat.n) { b.classList.remove('on'); b.style.width = '0'; } }, 250); } } };
  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  var API = P.API = {
    putus: false,
    panggil: function (action, payload, o) {
      o = o || {};
      if (DEMO) return P.Demo.panggil(action, payload);
      var req = { action: action, payload: payload || {} };
      if (!o.diam) Muat.mulai();
      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai();
        if (res.nq > 0) kuras();
        if (!res.ok) { var er = res.error || {}; throw new ApiError(er.code, er.message, er.fields); }
        return res.data;
      }, function (err) { if (!o.diam) Muat.selesai(); throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.'); });
    },
    _kirim: function (req, o, coba) {
      var self = this, ctrl = window.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000), bolehUlang = !!BACA[req.action];
      return fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons server bukan JSON. Periksa URL /exec dan akses "Anyone".'); } })
        .then(function (res) {
          self.putus = false;
          if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          return res;
        }, function (err) {
          clearTimeout(batas);
          if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          self.putus = true;
          throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa sinyal Anda.');
        });
    },
    hangatkan: function (l) {
      if (DEMO) return;
      try { var k = 'warm_' + l, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + l, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
    }
  };
  /* Ada pesan WhatsApp/email di antrean server: minta dikirim sekarang, tanpa membuat pengguna menunggu */
  var kuras = debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 600);
  P.ApiError = ApiError;

  /* ---------- Lapisan data: SWR (tampil dulu, segarkan di latar) ---------- */
  var KUNCI_LS = 'ppdb_pub_v2', SEGAR = 30000;
  var Data = P.Data = {
    t: 0, h: 0, siap: null,
    dariCache: function () { try { var o = JSON.parse(localStorage.getItem(KUNCI_LS)); if (o && o.d && o.d.set) return o; } catch (e) { } return null; },
    simpan: function (d) { try { localStorage.setItem(KUNCI_LS, JSON.stringify({ t: Date.now(), d: d })); } catch (e) { } },
    /* Mengembalikan Promise yang selesai saat data pertama siap (dari cache = seketika). */
    mulai: function () {
      var self = this, c = this.dariCache();
      if (c) { P.d = c.d; this.h = hashData(c.d); this.t = c.t; this.siap = Promise.resolve(c.d); if (Date.now() - c.t > SEGAR) this.segarkan(true); else this.siap.then(function () { }); return this.siap; }
      this.siap = this.ambil(false); return this.siap;
    },
    ambil: function (diam) {
      var self = this;
      return API.panggil('publik.data', {}, { diam: diam }).then(function (d) { self.terapkan(d); return d; });
    },
    terapkan: function (d) { var h = hashData(d), beda = h !== this.h; P.d = d; this.h = h; this.t = Date.now(); this.simpan(d); return beda; },
    segarkan: function (diam) {
      var self = this; if (this._sedang) return; this._sedang = true;
      API.panggil('publik.data', {}, { diam: true }).then(function (d) { self._sedang = false; if (self.terapkan(d)) { P.isiShell(); Router.segarkanDiam(); } }, function () { self._sedang = false; });
    }
  };

  /* ---------- Router instan ---------- */
  var Router = P.Router = {
    seq: 0, id: '', arg: '',
    daftar: function (id, def) { P.halaman[id] = def; },
    parse: function () { var h = (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].split('/'); return { id: h[0] || 'beranda', arg: decodeURIComponent(h[1] || '') }; },
    mulai: function () {
      window.addEventListener('hashchange', function () { Router.tampil(); });
      document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - Data.t > 120000) Data.segarkan(true); });
      this.tampil();
    },
    tampil: function (opsi) {
      opsi = opsi || {};
      var r = this.parse(), def = P.halaman[r.id] || P.halaman.beranda, seq = ++this.seq, el = $('#isi'), self = this;
      this.id = P.halaman[r.id] ? r.id : 'beranda'; this.arg = r.arg;
      var ctx = { arg: r.arg, id: this.id, seq: seq, basi: function () { return seq !== self.seq; }, diam: !!opsi.diam };
      var y = window.scrollY, kerangka = null;
      function render() {
        if (ctx.basi()) return;
        var html = def.render(ctx); if (ctx.basi()) return;
        el.innerHTML = '<div class="halaman' + (opsi.diam ? ' diam' : '') + '">' + html + '</div>';
        if (def.bind) def.bind(el, ctx);
        document.title = (def.judul ? def.judul(ctx) + ' — ' : '') + ((P.d && P.d.set.nama_sekolah) || 'PPDB SMK Ayuda Husada') + ' PPDB';
        if (opsi.diam) window.scrollTo(0, y);
        else { var tj = ctx.scrollKe && $(ctx.scrollKe); if (tj) setTimeout(function () { tj.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); else window.scrollTo(0, 0); var h1 = $('h1', el); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } }
        P.tutupMenu(); P.tandaiNav(self.id);
      }
      if (P.d) { render(); return; }
      if (!opsi.diam) kerangka = setTimeout(function () { if (!ctx.basi() && !P.d) el.innerHTML = P.kerangka(); }, 90);
      Data.siap.then(function () { clearTimeout(kerangka); render(); }, function (er) { clearTimeout(kerangka); if (!ctx.basi()) el.innerHTML = P.galatMuat(er); });
    },
    /* Jangan menggambar ulang saat video sedang diputar atau pengguna sedang mengetik; data baru dipakai pada pindah halaman berikutnya */
    segarkanDiam: debounce(function () { var d = P.halaman[Router.id], a = document.activeElement; if (d && d.segarkan && !document.querySelector('.lightbox, #isi iframe') && !(a && a.closest('#isi') && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))) Router.tampil({ diam: true }); }, 120)
  };
  P.kerangka = function () { return '<div class="wrap skel-hal" aria-busy="true"><div class="skel h1"></div><div class="skel p" style="width:80%"></div><div class="skel p" style="width:65%"></div><div class="skel blk"></div></div>'; };
  P.galatMuat = function (er) {
    return '<div class="wrap isi-hal"><div class="kartu tengah-kartu"><div class="kosong">' + awan() + '<h2 style="font-size:22px">Halaman belum bisa dimuat</h2><p>' + esc(er && er.message || 'Periksa koneksi internet Anda.') + '</p><button class="btn" data-act="muat-ulang">Coba lagi</button></div></div></div>';
  };
  P.aksi['muat-ulang'] = function () { $('#isi').innerHTML = P.kerangka(); Data.siap = Data.ambil(false); Data.siap.then(function () { P.isiShell(); Router.tampil(); }, function (er) { $('#isi').innerHTML = P.galatMuat(er); }); };

  /* ---------- Cangkang: navbar, drawer, footer, tombol melayang ---------- */
  P.tandaiNav = function (id) {
    var peta = { beranda: 'beranda', profil: 'profil', fasilitas: 'fasilitas', kegiatan: 'kegiatan', pengumuman: 'pengumuman', panduan: 'panduan', video: 'video', status: 'status', daftar: 'daftar', berhasil: 'daftar' };
    $$('[data-nav]').forEach(function (a) { var on = a.getAttribute('data-nav') === peta[id]; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  };
  P.bukaMenu = function () { var d = $('#drawer'); d.classList.add('on'); $('#burger').setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; var f = $('.tutup', d); if (f) f.focus(); };
  P.tutupMenu = function () { var d = $('#drawer'); if (!d || !d.classList.contains('on')) return; d.classList.remove('on'); $('#burger').setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
  P.aksi.menu = function () { P.bukaMenu(); };
  P.aksi['tutup-menu'] = function () { P.tutupMenu(); };
  var MENU = [['beranda', 'Beranda', 'gedung'], ['profil', 'Profil', 'user'], ['fasilitas', 'Fasilitas', 'topi'], ['kegiatan', 'Kegiatan', 'kalender'], ['video', 'Video', 'main'], ['pengumuman', 'Pengumuman', 'megafon'], ['panduan', 'Panduan', 'berkas'], ['status', 'Cek Status', 'cari']];
  /* Logo & ikon situs kustom (diatur di Panel Admin → Pengaturan Situs → Profil Sekolah) */
  P.terapkanLogo = function (s) {
    $$('.brand .logo').forEach(function (e) { if (s.logo) { e.classList.add('kustom'); e.innerHTML = '<img src="' + esc(s.logo) + '" alt="" referrerpolicy="no-referrer">'; } else { e.classList.remove('kustom'); e.innerHTML = ik('stetoskop'); } });
    var ik_ = s.ikon || s.logo; if (ik_) { var f = $('link[rel="icon"]'); if (f) { f.href = ik_; f.removeAttribute('type'); } var a = $('link[rel="apple-touch-icon"]'); if (a) a.href = ik_; }
  };
  P.isiShell = function () {
    var d = P.d; if (!d) return; var s = d.set;
    var adaVideo = !!(s.youtube || (d.video || []).length); $$('[data-nav="video"]').forEach(function (e) { e.hidden = !adaVideo; });
    $$('[data-nama]').forEach(function (e) { e.textContent = s.nama_sekolah; });
    var sos = [['tiktok', 'TikTok'], ['facebook', 'Facebook'], ['instagram', 'Instagram']].filter(function (x) { return s[x[0]]; }).map(function (x) { return '<a href="' + esc(s[x[0]]) + '" target="_blank" rel="noopener noreferrer" aria-label="' + x[1] + '">' + ik(x[0]) + '</a>'; }).join('');
    $$('[data-sosial]').forEach(function (e) { e.innerHTML = sos; });
    var f = $('#footer-isi');
    f.innerHTML = '<div class="wrap"><div class="kolom"><div><a class="brand" href="#/">' + '<span class="logo">' + ik('stetoskop') + '</span><span>' + esc(s.nama_sekolah) + '</span></a><p>' + esc(s.tagline) + '</p><div class="sosial" style="margin-top:14px">' + sos + '</div></div>' +
      '<div><h4>Tentang Sekolah</h4><ul><li><a href="#/profil">Profil & Visi Misi</a></li><li><a href="#/fasilitas">Fasilitas Kampus</a></li><li><a href="#/kegiatan">Kegiatan Siswa</a></li>' + (adaVideo ? '<li><a href="#/video">Video Sekolah</a></li>' : '') + '<li><a href="#/pengumuman">Pengumuman</a></li></ul></div>' +
      '<div><h4>Pusat PPDB</h4><ul><li><a href="#/panduan">Panduan & Jadwal</a></li><li><a href="#/daftar">Formulir Pendaftaran</a></li><li><a href="#/status">Cek Status Seleksi</a></li><li><a href="#/info">Minta Info PPDB lewat WhatsApp</a></li>' + (s.form_unduh ? '<li><a href="' + esc(s.form_unduh) + '" target="_blank" rel="noopener noreferrer">Unduh Formulir PDF</a></li>' : '') + '</ul></div>' +
      '<div><h4>Hubungi Panitia</h4>' + (s.alamat ? '<div class="ikon-baris">' + ik('lokasi') + '<span>' + esc(s.alamat) + '</span></div>' : '') + (s.jam_layanan ? '<div class="ikon-baris">' + ik('jam') + '<span>' + esc(s.jam_layanan) + '</span></div>' : '') +
      (s.telp ? '<div class="ikon-baris">' + ik('telp') + '<a href="tel:' + esc(String(s.telp).replace(/[^\d+]/g, '')) + '">' + esc(s.telp) + '</a></div>' : '') + (s.email ? '<div class="ikon-baris">' + ik('mail') + '<a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></div>' : '') +
      (s.wa ? '<a class="btn kuning kecil" style="margin-top:8px" href="' + waUrl('Halo panitia PPDB ' + s.nama_sekolah) + '" target="_blank" rel="noopener noreferrer">' + ik('chat') + ' WhatsApp CS</a>' : '') + '<div id="pasang-app" hidden style="margin-top:10px"><button class="btn out-putih kecil" data-act="pasang-app">' + ik('unduh') + ' Pasang Aplikasi</button></div></div></div>' +
      '<div class="hak"><span>© ' + new Date().getFullYear() + ' ' + esc(s.nama_sekolah) + '. Seluruh hak cipta dilindungi.</span><span>PPDB Online ' + esc(s.tahun_ajaran) + ' • <a href="admin.html">Panel Admin</a></span></div></div>';
    P.terapkanLogo(s);
    var wa = $('#fab-wa'); if (wa) { if (s.wa) { wa.href = waUrl('Halo panitia PPDB ' + s.nama_sekolah); wa.hidden = false; } else wa.hidden = true; }
    P.hooks.forEach(function (h) { try { h(d); } catch (e) { } });
    if (P._pasang) { var pa = $('#pasang-app'); if (pa) pa.hidden = false; }
  };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); P._pasang = e; var pa = $('#pasang-app'); if (pa) pa.hidden = false; });
  P.aksi['pasang-app'] = function () { if (P._pasang) { P._pasang.prompt(); P._pasang = null; var pa = $('#pasang-app'); if (pa) pa.hidden = true; } };

  /* ---------- Delegasi peristiwa global ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-act]'); if (!el) return;
    var fn = P.aksi[el.getAttribute('data-act')]; if (fn) { if (el.tagName !== 'INPUT') e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { P.tutupMenu(); var lb = $('.lightbox'); if (lb) lb.remove(); }
  });
  document.addEventListener('error', function (e) {
    var t = e.target; if (!t || t.tagName !== 'IMG') return;
    if (t.closest('.foto')) t.remove();
    else { var lg = t.closest('.logo'); if (lg) { lg.classList.remove('kustom'); lg.innerHTML = ik('stetoskop'); } }       // logo kustom gagal dimuat → logo bawaan
  }, true);

  /* ---------- Boot ---------- */
  function boot() {
    $('#drawer-menu').innerHTML = '<button class="tutup" data-act="tutup-menu" aria-label="Tutup menu">' + ik('x') + '</button>' + MENU.map(function (m) { return '<a href="#/' + (m[0] === 'beranda' ? '' : m[0]) + '" data-nav="' + m[0] + '">' + ik(m[2]) + m[1] + '</a>'; }).join('') +
      '<a class="btn blok" style="margin-top:12px" href="#/daftar">Daftar Sekarang</a><div class="sosial" data-sosial style="margin-top:16px"></div>';
    $('#menu-atas').innerHTML = MENU.map(function (m) { return '<a href="#/' + (m[0] === 'beranda' ? '' : m[0]) + '" data-nav="' + m[0] + '">' + m[1] + '</a>'; }).join('');
    $('#drawer .tabir').addEventListener('click', P.tutupMenu);
    $('#burger').addEventListener('click', P.bukaMenu);
    /* HP: tombol melayang menyingkir saat menggulir ke bawah agar tidak menutupi isi, muncul lagi saat menggulir ke atas */
    var yLama = 0; window.addEventListener('scroll', function () { var y = window.scrollY; if (Math.abs(y - yLama) < 12) return; document.body.classList.toggle('gulir-turun', y > yLama && y > 160); yLama = y; }, { passive: true });
    API.hangatkan('publik');
    if (DEMO) { var s = document.createElement('script'); s.src = 'js/demo-data.js'; var s2 = document.createElement('script'); s2.src = 'js/demo.js'; var mulai = function () { Data.mulai(); Data.siap.then(function () { P.isiShell(); }); Router.mulai(); }; s.onload = function () { document.head.appendChild(s2); }; s2.onload = mulai; document.head.appendChild(s); return; }
    Data.mulai(); Data.siap.then(function () { P.isiShell(); }, function () { });
    Router.mulai();
    if ('serviceWorker' in navigator && /^https:|^http:\/\/localhost/.test(location.href) && !CFG.TANPA_SW) navigator.serviceWorker.register('sw.js').catch(function () { });
  }
  P.boot = boot;
  document.addEventListener('DOMContentLoaded', function () { if (window.__tunda) return; boot(); });
})();
