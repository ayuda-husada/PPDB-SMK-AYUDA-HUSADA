/* halaman.js — sembilan halaman portal publik PPDB SMK Ayuda Husada.
 * Seluruh konten dirender dari satu respons `publik.data` (tanpa panggilan jaringan saat pindah menu). */
(function () {
  'use strict';
  var P = window.PPDB, esc = P.esc, ik = P.ik, foto = P.foto, tgl = P.tgl, $ = P.$, $$ = P.$$, R = P.Router;
  var HST = { kegiatan: { bulan: '', cari: '', p: 1 }, pengumuman: { p: 1 }, status: { nomor: '', hp: '', hasil: null, galat: '', memuat: false } };   // state per halaman (kembali ke menu, filter tetap)
  function D() { return P.d; }
  function judulTulis(t) { return esc(t).replace(/\*([^*]+)\*/g, '<span class="tulis">$1</span>'); }
  function tombolDaftar(d, kls) { return d.buka ? '<a class="btn ' + (kls || '') + '" href="#/daftar">Daftar Sekarang ' + ik('panah') + '</a>' : '<a class="btn ' + (kls || '') + '" href="#/panduan">Lihat Panduan ' + ik('panah') + '</a>'; }
  function headerHal(judul, sub, remah) { return '<section class="judul-hal"><div class="wrap"><nav class="remah" aria-label="Remah roti"><a href="#/">Beranda</a>' + ik('kanan') + '<span>' + esc(remah || judul) + '</span></nav><h1>' + esc(judul) + '</h1><p>' + esc(sub) + '</p></div></section>'; }
  function ctaAkhir(d, judul, teks) {
    return '<section class="blok b-kuning"><div class="wrap center"><h2>' + esc(judul) + '</h2><p style="max-width:560px;margin:0 auto 22px;font-size:18px">' + esc(teks) + '</p><div class="tombol" style="justify-content:center">' + tombolDaftar(d) +
      '<a class="btn out" href="#/panduan">Baca Panduan PPDB</a></div></div></section>';
  }
  function kosong(teks) { return '<div class="kosong">' + P.awan() + '<p>' + esc(teks) + '</p></div>'; }
  function halamanNo(total, p, per, act) {
    var n = Math.ceil(total / per); if (n <= 1) return '';
    var h = '<nav class="halaman-no" aria-label="Halaman"><button data-act="' + act + '" data-p="' + (p - 1) + '"' + (p <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">' + ik('kiri') + '</button>';
    for (var i = 1; i <= n; i++) h += '<button data-act="' + act + '" data-p="' + i + '"' + (i === p ? ' class="on" aria-current="page"' : '') + '>' + i + '</button>';
    return h + '<button data-act="' + act + '" data-p="' + (p + 1) + '"' + (p >= n ? ' disabled' : '') + ' aria-label="Berikutnya">' + ik('kanan') + '</button></nav>';
  }
  function pasangGeser(el) {
    $$('[data-geser]', el).forEach(function (g) {
      var rel = $('.rel', g), titik = $$('.titik button', g), n = titik.length; if (n < 2) return;
      var i = 0, tahan = false;
      function ke(k) { i = (k + n) % n; rel.scrollTo({ left: rel.clientWidth * i, behavior: 'smooth' }); }
      rel.addEventListener('scroll', P.debounce(function () { i = Math.round(rel.scrollLeft / rel.clientWidth); titik.forEach(function (b, j) { b.classList.toggle('on', j === i); }); }, 60), { passive: true });
      titik.forEach(function (b, j) { b.addEventListener('click', function () { ke(j); }); });
      ['pointerdown', 'focusin'].forEach(function (ev) { g.addEventListener(ev, function () { tahan = true; }, { passive: true }); });
      var t = setInterval(function () { if (!document.body.contains(g)) return clearInterval(t); if (!tahan && !document.hidden) ke(i + 1); }, 5000);
    });
  }

  /* ---------- Video ---------- */
  function semuaVideo(d) { return (d.set.youtube ? [{ yt: d.set.youtube, tegak: d.set.youtube_tegak, judul: 'Video Profil ' + d.set.nama_sekolah, ringkas: '' }] : []).concat((d.video || []).filter(function (v) { return v.yt !== d.set.youtube; })); }
  function daftarVideo(l) { return '<div class="grid-video' + (l.length === 1 ? ' satu' : '') + '">' + l.map(function (v) { return '<article>' + P.video(v, v.judul) + '<h3>' + esc(v.judul) + '</h3>' + (v.ringkas ? '<p class="muted">' + esc(v.ringkas) + '</p>' : '') + '</article>'; }).join('') + '</div>'; }
  P.aksi['putar-video'] = function (el) {
    // referrerpolicy wajib: tanpa asal situs YouTube menolak memutar (galat 153)
    var w = el.parentElement; w.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(el.getAttribute('data-id')) + '?autoplay=1&playsinline=1&rel=0" title="' + esc(el.getAttribute('data-judul')) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'; $('iframe', w).focus();
  };
  R.daftar('video', {
    segarkan: true, judul: function () { return 'Video Sekolah'; },
    render: function () { var d = D(), l = semuaVideo(d); return headerHal('Video Sekolah', 'Lihat suasana belajar, praktik, dan kegiatan siswa. Ketuk video untuk memutar.', 'Video') + '<section class="isi-hal"><div class="wrap">' + (l.length ? daftarVideo(l) : kosong('Belum ada video.')) + '</div></section>' + ctaAkhir(d, 'Tertarik Bergabung?', 'Daftarkan dirimu sekarang melalui portal PPDB online yang cepat dan mudah.'); }
  });

  /* ---------- Info PPDB lewat WhatsApp (daftar kontak peminat) ---------- */
  var IF = { v: { peran: 'Calon siswa' }, e: {}, kirim: false, ok: false, pesan: '' };
  function formInfo() {
    if (IF.ok) return '<div class="kosong" style="padding:16px"><div class="centang-besar">' + ik('centang') + '</div><h3>Terima kasih!</h3><p>Info jadwal dan pendaftaran akan kami kirim ke WhatsApp Anda. Anda bisa berhenti menerima info kapan saja.</p></div>';
    var v = IF.v, e = IF.e, g = function (k) { return e[k] ? '<div class="pesan" role="alert">' + ik('peringatan') + esc(e[k]) + '</div>' : ''; }, kl = function (k) { return '<div class="fld' + (e[k] ? ' galat' : '') + '">'; };
    return '<form id="form-info" novalidate>' + (IF.pesan ? '<div class="notif bad" role="alert">' + ik('peringatan') + '<span>' + esc(IF.pesan) + '</span></div>' : '') +
      '<div class="fld"><div class="radio-baris">' + ['Calon siswa', 'Orang tua'].map(function (x) { return '<label><input type="radio" name="peran" value="' + x + '"' + (v.peran === x ? ' checked' : '') + '> ' + x + '</label>'; }).join('') + '</div></div>' +
      '<div class="dua">' + kl('nama') + '<label class="l" for="if-nama">Nama<span class="wajib">*</span></label><input class="inp" id="if-nama" name="nama" autocomplete="name" maxlength="80" value="' + esc(v.nama) + '">' + g('nama') + '</div>' + kl('hp') + '<label class="l" for="if-hp">Nomor WhatsApp<span class="wajib">*</span></label><input class="inp" id="if-hp" name="hp" type="tel" inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" value="' + esc(v.hp) + '">' + g('hp') + '</div>' +
      '<div class="fld"><label class="l" for="if-asal">Asal sekolah</label><input class="inp" id="if-asal" name="asal" maxlength="100" value="' + esc(v.asal) + '"></div><div class="fld"><label class="l" for="if-jur">Jurusan yang diminati</label><select class="sel" id="if-jur" name="jurusan"><option value="">Belum tahu</option>' + D().jurusan.map(function (j) { return '<option value="' + esc(j.id) + '"' + (v.jurusan === j.id ? ' selected' : '') + '>' + esc(j.nama) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="sr" aria-hidden="true"><label>Situs<input name="situs" tabindex="-1" autocomplete="off"></label></div>' +
      kl('setuju') + '<label class="cek-baris"><input type="checkbox" name="setuju"' + (v.setuju ? ' checked' : '') + '><span>Saya setuju dihubungi panitia PPDB lewat WhatsApp.</span></label>' + g('setuju') + '</div>' +
      '<button class="btn blok" type="submit"' + (IF.kirim ? ' disabled' : '') + '>' + (IF.kirim ? '<span class="spin"></span> Mengirim…' : ik('kirim') + ' Kirimi Saya Info PPDB') + '</button></form>';
  }
  function bagianInfo() { return '<section class="blok b-putih" id="info-ppdb"><div class="wrap info-dua"><div><h2>Belum Siap Mendaftar?</h2><p style="font-size:18px">Tinggalkan nomor WhatsApp. Kami kabari saat pendaftaran dibuka, jadwal tes, dan info beasiswa.</p></div><div class="kartu-form" id="kotak-info">' + formInfo() + '</div></div></section>'; }
  function gambarInfo(fokus) { var k = $('#kotak-info'); if (!k) return; k.innerHTML = formInfo(); pasangInfo(); if (fokus) { var x = $('.galat input', k); if (x) x.focus(); } }
  function pasangInfo() {
    var f = $('#form-info'); if (!f) return;
    f.addEventListener('input', function (ev) { var t = ev.target; IF.v[t.name] = t.type === 'checkbox' ? t.checked : t.value; });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); if (IF.kirim) return; var v = IF.v, e = {}, hp = String(v.hp || '').replace(/\D/g, '').replace(/^(62|(?=8))/, '0');
      if (String(v.nama || '').trim().length < 3) e.nama = 'Nama wajib diisi.'; if (!/^08\d{8,12}$/.test(hp)) e.hp = 'Nomor WhatsApp minimal 10 digit angka, diawali 08.'; if (!v.setuju) e.setuju = 'Centang persetujuan agar kami boleh mengirim info.';
      IF.e = e; IF.pesan = ''; if (Object.keys(e).length) return gambarInfo(true);
      IF.kirim = true; gambarInfo();
      P.API.panggil('kontak.daftar', { nama: v.nama, hp: hp, asal: v.asal, jurusan: v.jurusan, peran: v.peran, situs: v.situs, setuju: true }).then(function () { IF.ok = true; }, function (er) { IF.e = er.fields || {}; IF.pesan = er.message; }).then(function () { IF.kirim = false; gambarInfo(true); });
    });
  }
  R.daftar('info', { segarkan: false, judul: function () { return 'Info PPDB'; }, render: function () { return headerHal('Info PPDB lewat WhatsApp', 'Isi sekali, kami kabari saat pendaftaran dibuka dan ada jadwal penting.', 'Info PPDB') + '<section class="isi-hal"><div class="wrap"><div class="kartu-form" id="kotak-info">' + formInfo() + '</div></div></section>'; }, bind: pasangInfo });
  R.daftar('berhenti', {
    segarkan: false, judul: function () { return 'Berhenti Menerima Info'; },
    render: function (ctx) { return headerHal('Berhenti Menerima Info', 'Nomor Anda tidak akan menerima pesan siaran PPDB lagi.', 'Berhenti') + '<section class="isi-hal"><div class="wrap"><div class="kartu tengah-kartu" id="kotak-henti"><p>Tekan tombol di bawah untuk memastikan. Info penting tentang pendaftaran yang sudah Anda kirim tetap kami sampaikan.</p><button class="btn" data-act="henti-info" data-t="' + esc(ctx.arg) + '">Ya, berhenti kirim info</button></div></div></section>'; }
  });
  P.aksi['henti-info'] = function (el) { el.disabled = true; P.API.panggil('kontak.berhenti', { t: el.getAttribute('data-t') }).then(function () { $('#kotak-henti').innerHTML = '<div class="centang-besar">' + ik('centang') + '</div><h2 style="font-size:24px">Sudah dihentikan</h2><p>Anda tidak akan menerima pesan siaran lagi.</p><a class="btn out" href="#/">Ke Beranda</a>'; }, function (er) { el.disabled = false; P.toast(er.message, 'bad'); }); };

  /* =============================== 1. BERANDA =============================== */
  function beranda() {
    var d = D(), s = d.set, f = d.fasilitas, kg = d.kegiatan;
    var im = (s.banner ? [s.banner] : []).concat(s.slide); if (!im.length) im = [''];
    var slide = '<div class="geser" data-geser aria-roledescription="carousel" aria-label="Foto sekolah"><div class="rel">' + im.map(function (u, i) { return '<div>' + foto(u, 'rasio-43' + (u ? '' : ' k'), 'topi', 'Foto sekolah ' + (i + 1)) + '</div>'; }).join('') + '</div>' +
      (im.length > 1 ? '<div class="titik">' + im.map(function (_, i) { return '<button class="' + (i ? '' : 'on') + '" aria-label="Foto ' + (i + 1) + '"></button>'; }).join('') + '</div>' : '') + '</div>';
    var angka = (s.stat || []).filter(function (x) { return x[0]; }).map(function (x) { return '<div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('');
    var hero = '<section class="blok b-kuning skal hero"><div class="wrap"><div><span class="lencana' + (d.buka ? '' : ' tutup') + '"><span class="titik"></span>' + esc(d.buka ? s.hero_label : 'Pendaftaran sedang ditutup sementara') + '</span><h1>' + judulTulis(s.hero_judul) + '</h1><p class="sub">' + esc(s.hero_sub) + '</p>' +
      '<div class="tombol">' + tombolDaftar(d) + (semuaVideo(d).length ? '<a class="btn out" href="#/video" data-act="ke-video">' + ik('main') + ' Lihat Video</a>' : '') + '</div>' + (angka ? '<div class="angka">' + angka + '</div>' : '') + '</div>' +
      '<div class="visual"><span class="doodle b">Masa Depan Cerah!</span>' + slide + '</div></div></section>';
    var alasan = '<section class="blok b-indigo" style="padding-top:0"><div class="wrap"><div class="panel-putih"><div class="grid g4k">' + d.keunggulan.map(function (k) { return '<div class="alasan"><div class="bulat">' + ik(P.ikonDari(k.ikon)) + '</div><h3>' + esc(k.judul) + '</h3><p>' + esc(k.deskripsi) + '</p></div>'; }).join('') + '</div></div></div></section>';
    var fp = function (i) { return f[i] ? f[i].foto : ''; };
    var jelajah = [['#/profil/jurusan', 'Jurusan', d.jurusan.length + ' Program Keahlian', fp(0), 'stetoskop'], ['#/kegiatan', 'Kegiatan', 'Ekskul & Prestasi', kg[0] ? kg[0].foto[0] : '', 'kalender'], ['#/fasilitas', 'Fasilitas', 'Lab & Ruang Praktik', fp(1), 'gedung'], ['#/panduan', 'PPDB ' + (s.tahun_ajaran || '').slice(0, 4), 'Panduan & Daftar', '', 'berkas']];
    var jl = '<section class="blok b-indigo" style="padding-top:8px"><div class="wrap"><div class="judul-bagian"><div><h2>Jelajahi ' + esc(s.nama_sekolah) + '</h2><p style="margin:0;opacity:.9">Kenali jurusan, kegiatan seru, fasilitas modern, dan alur pendaftaran.</p></div></div><div class="grid g4k">' +
      jelajah.map(function (j) { return '<a class="jelajah" href="' + j[0] + '">' + foto(j[3], '', j[4], j[1]) + '<span class="isi"><span><b>' + esc(j[1]) + '</b><small>' + esc(j[2]) + '</small></span><span class="go">' + ik('panah') + '</span></span></a>'; }).join('') + '</div>' +
      '<div class="sorotan"><div><h2 style="font-size:clamp(24px,4vw,32px)">' + esc(s.sorotan_judul) + '</h2><ul class="centang-list">' + (s.sorotan || []).map(function (x) { return '<li><span class="c">' + ik('centang') + '</span><span>' + esc(x) + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="polaroid"><div class="p">' + foto(fp(2) || fp(0), 'rasio-1', 'stetoskop', '') + '</div><div class="p">' + foto(fp(3) || fp(1), 'rasio-1 k', 'kilau', '') + '</div><span class="doodle">Praktik Lab Seru!</span></div></div></div></section>';
    var sambut = '<section class="blok b-putih"><div class="wrap sambutan"><div class="arch">' + foto(s.kepsek_foto, 'rasio-1', 'user', s.kepsek_nama) + '</div><div><h2>Sambutan Kepala Sekolah</h2><p class="kutip">“' + esc(s.kepsek_ringkas) + '”</p><p style="margin-bottom:18px"><b>' + esc(s.kepsek_nama) + '</b><br><span class="muted">Kepala ' + esc(s.nama_sekolah) + '</span></p><a class="btn out" href="#/profil">Baca selengkapnya ' + ik('panah') + '</a></div></div></section>';
    var vd = semuaVideo(d), video = vd.length ? '<section class="blok b-surface" id="video"><div class="wrap"><div class="judul-bagian"><h2>Kenali Lebih Dekat Lewat Video</h2>' + (vd.length > 3 ? '<a href="#/video">Semua video ' + ik('panah') + '</a>' : '') + '</div>' + daftarVideo(vd.slice(0, 3)) + '</div></section>' : '';
    var testi = d.testimoni.length ? '<section class="blok b-indigo skal"><div class="wrap"><div class="judul-bagian"><h2>Kata Alumni Kami</h2><div class="panah-kar"><button data-act="kar" data-arah="-1" aria-label="Sebelumnya">' + ik('kiri') + '</button><button data-act="kar" data-arah="1" aria-label="Berikutnya">' + ik('kanan') + '</button></div></div><div class="karusel" id="kar-testi">' +
      d.testimoni.map(function (t) { return '<figure class="testi" style="margin:0"><div class="orang">' + foto(t.foto, '', 'user', t.nama) + '<div><b>' + esc(t.nama) + '</b><small>' + esc(t.angkatan) + (t.profesi ? ' • ' + esc(t.profesi) : '') + '</small></div></div><div class="bintang" aria-label="5 dari 5 bintang">' + ik('bintang') + ik('bintang') + ik('bintang') + ik('bintang') + ik('bintang') + '</div><blockquote style="margin:0">“' + esc(t.isi) + '”</blockquote></figure>'; }).join('') + '</div></div></section>' : '';
    var peng = d.pengumuman.length ? '<section class="blok b-surface"><div class="wrap"><div class="judul-bagian"><h2>Pengumuman Terbaru</h2><a href="#/pengumuman">Lihat semua ' + ik('panah') + '</a></div><div class="grid" style="gap:12px">' +
      d.pengumuman.slice(0, 3).map(function (a) { var m = String(a.tanggal).match(/^(\d{4})-(\d{2})-(\d{2})/); return '<a class="baris-info" href="#/pengumuman"><span class="tgl">' + (m ? '<b>' + (+m[3]) + '</b><small>' + esc(tgl(a.tanggal, true).split(' ')[1] + ' ' + m[1]) + '</small>' : '<b>•</b>') + '</span><span style="flex:1;min-width:0"><b>' + esc(a.judul) + '</b></span>' + ik('panah') + '</a>'; }).join('') + '</div></div></section>' : '';
    var cta = '<section class="blok b-kuning" style="overflow:hidden"><div class="wrap center"><div style="color:var(--primary);width:80px;margin:0 auto 6px">' + P.awan() + '</div><h2>Mulai Pendaftaran Hari Ini</h2><p style="max-width:560px;margin:0 auto 22px;font-size:18px">Cukup 5 menit dari ponsel Anda. Gratis biaya pendaftaran dan bisa langsung cek status kapan saja.</p><div class="tombol" style="justify-content:center">' + tombolDaftar(d) + '<a class="btn out" href="#/panduan">Baca Panduan PPDB</a></div></div></section>';
    return hero + alasan + jl + sambut + video + testi + peng + bagianInfo() + cta;
  }
  P.aksi.kar = function (el) { var k = $('#kar-testi'); if (k) k.scrollBy({ left: (+el.getAttribute('data-arah')) * (k.firstElementChild.clientWidth + 16), behavior: 'smooth' }); };
  R.daftar('beranda', { segarkan: true, judul: function () { return 'Beranda'; }, render: beranda, bind: function (el) { pasangGeser(el); pasangInfo(); } });

  /* =============================== 2. PROFIL =============================== */
  R.daftar('profil', {
    segarkan: true, judul: function () { return 'Profil Sekolah'; },
    render: function (ctx) {
      var d = D(), s = d.set; if (ctx.arg === 'jurusan') ctx.scrollKe = '#jurusan';
      return headerHal('Profil ' + s.nama_sekolah, 'Mengenal visi, misi, dan semangat pendidikan kesehatan yang hangat untuk generasi muda.', 'Profil Sekolah') +
        '<section class="isi-hal"><div class="wrap"><div class="sambutan"><div><div class="arch">' + foto(s.kepsek_foto, 'rasio-1', 'user', s.kepsek_nama) + '</div><p class="center" style="margin-top:14px"><b>' + esc(s.kepsek_nama) + '</b><br><span class="muted">Kepala ' + esc(s.nama_sekolah) + '</span></p></div>' +
        '<div><h2>Sambutan Hangat Kepala Sekolah</h2>' + P.paragraf(s.sambutan) + '</div></div>' +
        '<div class="grid g2" style="margin-top:40px"><div class="kartu" style="background:var(--bg);border-color:var(--bg)"><h2 style="font-size:26px">Visi Sekolah</h2><p class="kutip" style="margin:0">“' + esc(s.visi) + '”</p></div>' +
        '<div class="kartu"><h2 style="font-size:26px">Misi Sekolah</h2><ol style="list-style:none;padding:0;margin:0;display:grid;gap:12px">' + s.misi.map(function (m, i) { return '<li style="display:flex;gap:12px"><span class="tgl" style="min-width:36px;height:36px;padding:0;display:grid;place-items:center;border-radius:50%;background:var(--primary);color:#fff;flex:none">' + (i + 1) + '</span><span>' + esc(m) + '</span></li>'; }).join('') + '</ol></div></div>' +
        '<div id="jurusan" style="margin-top:48px;scroll-margin-top:90px"><h2>Program Keahlian</h2><div class="grid g2">' + d.jurusan.map(function (j) { return '<div class="kartu"><div class="alasan" style="text-align:left;padding:0"><div class="bulat" style="margin:0 0 12px">' + ik('stetoskop') + '</div><h3>' + esc(j.nama) + '</h3><p>' + esc(j.deskripsi) + '</p></div></div>'; }).join('') + '</div></div></div></section>' +
        ctaAkhir(d, 'Tertarik Bergabung Bersama Kami?', 'Daftarkan dirimu sekarang melalui portal PPDB online yang cepat dan mudah.');
    }
  });

  /* =============================== 3. FASILITAS =============================== */
  R.daftar('fasilitas', {
    segarkan: true, judul: function () { return 'Fasilitas'; },
    render: function () {
      var d = D();
      return headerHal('Fasilitas Sekolah', 'Sarana praktik modern untuk menunjang keterampilan siswa. Ketuk kartu untuk memperbesar foto.', 'Fasilitas') +
        '<section class="isi-hal"><div class="wrap"><div class="grid g3">' + d.fasilitas.map(function (f, i) {
          return '<button class="kartu klik pad0" data-act="buka-fasilitas" data-i="' + i + '" style="text-align:left;font:inherit">' + foto(f.foto, 'rasio-1610' + (i % 2 ? ' k' : ''), 'gedung', f.nama) + '<span style="display:block;padding:16px 18px 20px"><b style="font-family:var(--f-head);font-size:18px;display:block;margin-bottom:6px">' + esc(f.nama) + '</b><span class="muted" style="font-size:15px">' + esc(f.deskripsi) + '</span></span></button>';
        }).join('') + '</div>' + (d.fasilitas.length ? '' : kosong('Data fasilitas belum tersedia.')) + '</div></section>' + ctaAkhir(d, 'Lihat Langsung di Kampus Kami', 'Daftar sekarang dan rasakan suasana belajar yang hangat dan modern.');
    }
  });
  P.aksi['buka-fasilitas'] = function (el) {
    var f = D().fasilitas[+el.getAttribute('data-i')]; if (!f) return;
    var lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', f.nama);
    lb.innerHTML = '<div class="kotak"><button class="x" data-act="tutup-lb" aria-label="Tutup">' + ik('x') + '</button>' + foto(f.foto, 'rasio-169', 'gedung', f.nama) + '<div class="teks"><h3>' + esc(f.nama) + '</h3><p>' + esc(f.deskripsi) + '</p></div></div>';
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.remove(); }); document.body.appendChild(lb); $('.x', lb).focus();
  };
  P.aksi['tutup-lb'] = function () { var lb = $('.lightbox'); if (lb) lb.remove(); };

  /* =============================== 4. KEGIATAN =============================== */
  var PER_KG = 6;
  function listKegiatan() {
    var d = D(), h = HST.kegiatan, q = h.cari.toLowerCase();
    var l = d.kegiatan.filter(function (k) { return (!h.bulan || String(k.tanggal).slice(0, 7) === h.bulan) && (!q || (k.judul + ' ' + k.ringkas).toLowerCase().indexOf(q) >= 0); });
    var maks = Math.max(1, Math.ceil(l.length / PER_KG)); if (h.p > maks) h.p = maks;
    var tampil = l.slice((h.p - 1) * PER_KG, h.p * PER_KG);
    return (tampil.length ? '<div class="grid g3">' + tampil.map(function (k) {
      return '<a class="kartu klik pad0" href="#/kegiatan/' + encodeURIComponent(k.id) + '">' + foto(k.foto[0], 'rasio-1610', 'kalender', k.judul) + '<span style="display:block;padding:16px 18px 20px"><span class="tgl-kecil">' + esc(tgl(k.tanggal)) + '</span><b style="font-family:var(--f-head);font-size:18px;display:block;margin:10px 0 6px;line-height:1.3">' + esc(k.judul) + '</b><span class="muted" style="font-size:15px;display:block;margin-bottom:10px">' + esc(k.ringkas) + '</span><span style="font-weight:800;color:var(--primary)">Selengkapnya ' + ik('panah') + '</span></span></a>';
    }).join('') + '</div>' : kosong('Belum ada kegiatan yang cocok dengan pencarian Anda.')) + halamanNo(l.length, h.p, PER_KG, 'kg-hal');
  }
  R.daftar('kegiatan', {
    segarkan: true, judul: function (c) { var k = c.arg && D().kegiatan.filter(function (x) { return x.id === c.arg; })[0]; return k ? k.judul : 'Kegiatan'; },
    render: function (ctx) {
      var d = D(), h = HST.kegiatan;
      if (ctx.arg) {
        var k = d.kegiatan.filter(function (x) { return x.id === ctx.arg; })[0];
        if (!k) return headerHal('Kegiatan tidak ditemukan', 'Kegiatan yang Anda cari mungkin sudah dihapus.', 'Kegiatan') + '<div class="wrap isi-hal"><a class="btn" href="#/kegiatan">' + ik('panahkiri') + ' Kembali ke Kegiatan</a></div>';
        return '<section class="isi-hal"><div class="wrap" style="max-width:820px"><nav class="remah"><a href="#/">Beranda</a>' + ik('kanan') + '<a href="#/kegiatan">Kegiatan</a></nav><span class="tgl-kecil">' + esc(tgl(k.tanggal)) + '</span><h1 style="font-size:clamp(26px,4.4vw,38px);margin:12px 0 18px">' + esc(k.judul) + '</h1>' + foto(k.foto[0], 'rasio-169', 'kalender', k.judul, 'border-radius:var(--r-xl)') + (k.video ? '<div style="margin-top:22px">' + P.video(k.video, k.judul) + '</div>' : '') + '<div style="margin-top:22px;font-size:17px">' + P.paragraf(k.deskripsi.length ? k.deskripsi : [k.ringkas]) + '</div>' +
          (k.foto.length > 1 ? '<h3 style="margin-top:28px">Galeri Foto Kegiatan</h3><div class="galeri">' + k.foto.slice(1).map(function (u) { return foto(u, 'rasio-1', 'gambar', k.judul, 'border-radius:var(--r-md)'); }).join('') + '</div>' : '') +
          '<p style="margin-top:28px"><a class="btn out" href="#/kegiatan">' + ik('panahkiri') + ' Semua kegiatan</a></p></div></section>';
      }
      var bulan = {}; d.kegiatan.forEach(function (k) { bulan[String(k.tanggal).slice(0, 7)] = 1; });
      var opsi = Object.keys(bulan).sort().reverse().map(function (b) { var p = b.split('-'); return '<option value="' + b + '"' + (h.bulan === b ? ' selected' : '') + '>' + P.tgl(b + '-01').replace(/^\d+ /, '') + '</option>'; }).join('');
      return headerHal('Kegiatan Sekolah', 'Dokumentasi aktivitas siswa, lomba kompetensi, bakti sosial, dan ekstrakurikuler.', 'Kegiatan') +
        '<section class="isi-hal"><div class="wrap"><div class="saring"><div class="ikon-inp">' + ik('cari') + '<input class="inp" id="kg-cari" type="search" placeholder="Cari kegiatan…" value="' + esc(h.cari) + '" aria-label="Cari kegiatan"></div><select class="sel" id="kg-bulan" aria-label="Pilih bulan"><option value="">Semua bulan</option>' + opsi + '</select></div><div id="kg-isi">' + listKegiatan() + '</div></div></section>';
    },
    bind: function (el, ctx) {
      if (ctx.arg) return; var isi = function () { $('#kg-isi').innerHTML = listKegiatan(); };
      $('#kg-cari').addEventListener('input', P.debounce(function (e) { HST.kegiatan.cari = e.target.value; HST.kegiatan.p = 1; isi(); }, 160));
      $('#kg-bulan').addEventListener('change', function (e) { HST.kegiatan.bulan = e.target.value; HST.kegiatan.p = 1; isi(); });
    }
  });
  P.aksi['kg-hal'] = function (el) { HST.kegiatan.p = +el.getAttribute('data-p'); $('#kg-isi').innerHTML = listKegiatan(); window.scrollTo({ top: $('#kg-isi').offsetTop - 120, behavior: 'smooth' }); };

  /* =============================== 5. PENGUMUMAN =============================== */
  var PER_PG = 6;
  function isiPengumuman() {
    var d = D(), h = HST.pengumuman, l = d.pengumuman, sem = h.p === 1 ? l.filter(function (a) { return a.sematkan; })[0] : null, sisa = l.filter(function (a) { return a !== sem; });
    var maks = Math.max(1, Math.ceil(sisa.length / PER_PG)); if (h.p > maks) h.p = maks;
    var item = function (a) { return '<article class="kartu" style="display:flex;gap:14px;align-items:flex-start"><span class="tgl">' + (function () { var m = String(a.tanggal).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? '<b>' + (+m[3]) + '</b><small>' + esc(tgl(a.tanggal, true).split(' ')[1] + ' ' + m[1]) + '</small>' : '<b>•</b>'; })() + '</span><div style="flex:1;min-width:0"><h3 style="font-size:18px;margin-bottom:6px">' + esc(a.judul) + '</h3><p class="muted" style="margin:0 0 8px">' + esc(a.isi) + '</p>' + (a.lampiran ? '<a class="chip" href="' + esc(a.lampiran) + '" target="_blank" rel="noopener noreferrer">' + ik('klip') + ' Lampiran</a>' : '') + (a.video ? '<div class="video-isi">' + P.video(a.video, a.judul) + '</div>' : '') + '</div></article>'; };
    return (sem ? '<article class="sematkan" style="margin-bottom:16px"><span class="chip" style="background:#fff">' + ik('sematkan') + ' Disematkan • ' + esc(tgl(sem.tanggal)) + '</span><h2 style="font-size:24px;margin:12px 0 8px">' + esc(sem.judul) + '</h2><p style="margin:0 0 10px">' + esc(sem.isi) + '</p>' + (sem.lampiran ? '<a class="chip" style="background:#fff" href="' + esc(sem.lampiran) + '" target="_blank" rel="noopener noreferrer">' + ik('klip') + ' Lampiran</a>' : '') + (sem.video ? '<div class="video-isi">' + P.video(sem.video, sem.judul) + '</div>' : '') + '</article>' : '') +
      '<div class="grid" style="gap:14px">' + sisa.slice((h.p - 1) * PER_PG, h.p * PER_PG).map(item).join('') + '</div>' + (l.length ? '' : kosong('Belum ada pengumuman.')) + halamanNo(sisa.length, h.p, PER_PG, 'pg-hal');
  }
  R.daftar('pengumuman', {
    segarkan: true, judul: function () { return 'Pengumuman'; },
    render: function () {
      return headerHal('Pengumuman Resmi', 'Informasi terbaru seputar jadwal seleksi, daftar ulang, dan kebijakan PPDB ' + D().set.tahun_ajaran + '.', 'Pengumuman') +
        '<section class="isi-hal"><div class="wrap duakolom"><div id="pg-isi">' + isiPengumuman() + '</div><aside class="samping"><div class="samping-indigo"><h3>Cek Status Pendaftaran</h3><p>Sudah mengirim formulir? Pantau hasil verifikasi berkas dan status seleksi Anda di sini.</p><a class="btn kuning blok" href="#/status">Cek Status Sekarang</a></div></aside></div></section>';
    }
  });
  P.aksi['pg-hal'] = function (el) { HST.pengumuman.p = +el.getAttribute('data-p'); $('#pg-isi').innerHTML = isiPengumuman(); window.scrollTo({ top: 120, behavior: 'smooth' }); };

  /* =============================== 6. PANDUAN =============================== */
  function jadwalSel(v) { return /^\d{4}-\d{2}-\d{2}$/.test(v) ? esc(tgl(v)) : esc(v); }
  R.daftar('panduan', {
    segarkan: true, judul: function () { return 'Panduan PPDB'; },
    render: function () {
      var d = D(), s = d.set;
      var langkah = '<div class="langkah">' + d.panduan.map(function (p, i) { return '<div class="kartu"><span class="no">' + (i + 1) + '</span><h3>' + esc(p.judul) + '</h3><p>' + esc(p.isi) + '</p></div>'; }).join('') + '</div>';
      var unduh = '<div class="unduh"><div class="ik-besar">' + ik('berkas') + '</div><div><h3>Butuh Formulir Cetak?</h3><p>Unduh formulir pendaftaran versi PDF jika ingin mengisi secara manual dan menyerahkan langsung ke sekolah.</p></div>' +
        (s.form_unduh ? '<a class="btn" href="' + esc(s.form_unduh) + '" target="_blank" rel="noopener noreferrer">' + ik('unduh') + ' Unduh Formulir</a>' : (s.wa ? '<a class="btn out" href="' + P.waUrl('Halo panitia, saya ingin meminta formulir PPDB cetak') + '" target="_blank" rel="noopener noreferrer">' + ik('chat') + ' Minta via WhatsApp</a>' : '')) + '</div>';
      var jad = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tahap</th><th>Tanggal Mulai</th><th>Tanggal Selesai</th><th>Keterangan</th></tr></thead><tbody>' + d.jadwal.map(function (j) { return '<tr><td data-l="Tahap"><b>' + esc(j.tahap) + '</b></td><td data-l="Mulai">' + jadwalSel(j.mulai) + '</td><td data-l="Selesai">' + jadwalSel(j.selesai) + '</td><td data-l="Keterangan">' + esc(j.keterangan) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      return headerHal('Panduan Pendaftaran PPDB', 'Ikuti ' + d.panduan.length + ' langkah mudah di bawah ini untuk menjadi bagian dari keluarga besar ' + s.nama_sekolah + '.', 'Panduan PPDB') +
        '<section class="isi-hal"><div class="wrap"><h2 style="margin-top:8px">Alur Pendaftaran Online</h2><p class="tulis" style="font-size:24px;margin:0 0 22px;display:block">Mulai dari sini! ↓</p>' + langkah +
        '<div class="grid g2" style="margin-top:44px;align-items:start"><div class="kartu"><h2 style="font-size:24px">Berkas Persyaratan</h2><ul class="centang-list" style="margin-top:12px">' + d.persyaratan.map(function (t) { return '<li><span class="c">' + ik('centang') + '</span><span>' + esc(t) + '</span></li>'; }).join('') + '</ul><p class="muted" style="margin:14px 0 0;font-size:14px">Format JPG, PNG, atau PDF, maksimal 2 MB per berkas.</p></div>' + unduh + '</div>' +
        '<h2 style="margin-top:48px">Jadwal PPDB ' + esc(s.tahun_ajaran) + '</h2>' + jad +
        '<h2 style="margin-top:48px">Pertanyaan Sering Diajukan (FAQ)</h2>' + d.faq.map(function (f) { return '<details class="tanya"><summary>' + esc(f.tanya) + '</summary><p>' + esc(f.jawab) + '</p></details>'; }).join('') +
        '<div class="samping-indigo center" style="margin-top:44px"><h3>Butuh Bantuan Panitia?</h3><p>Tim Customer Service kami siap membantu calon siswa dan orang tua. ' + esc(s.jam_layanan) + '.</p><div class="tombol" style="justify-content:center">' +
        (s.wa ? '<a class="btn kuning" href="' + P.waUrl('Halo panitia PPDB') + '" target="_blank" rel="noopener noreferrer">' + ik('chat') + ' Chat WhatsApp CS</a>' : '') + (s.telp ? '<a class="btn out-putih" href="tel:' + esc(String(s.telp).replace(/[^\d+]/g, '')) + '">' + ik('telp') + ' ' + esc(s.telp) + '</a>' : '') + '</div></div></div></section>' +
        '<div style="position:sticky;bottom:0;z-index:50;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0));background:linear-gradient(to top,#fff 70%,transparent)" class="sticky-daftar">' + tombolDaftar(d, 'blok') + '</div>';
    }
  });

  /* =============================== 7. FORMULIR PENDAFTARAN =============================== */
  var LANGKAH = ['Data Diri', 'Orang Tua', 'Jurusan', 'Berkas', 'Kirim'];
  var BERKAS = [['foto', 'Pas Foto 3x4'], ['akta', 'Akta Kelahiran'], ['kk', 'Kartu Keluarga (KK)'], ['ijazah', 'Ijazah / SKL / Rapor']];
  var MAKS_BYTE = 2 * 1024 * 1024;
  var F = { step: 1, v: { jk: '', jurusan2: '', pekerjaan_ortu: '' }, f: {}, e: {}, kirim: false, pesan: null, dimuat: false };
  function muatDraft() { if (F.dimuat) return; F.dimuat = true; try { var o = JSON.parse(sessionStorage.getItem('ppdb_draft') || 'null'); if (o) { F.v = Object.assign(F.v, o.v); F.step = Math.min(o.step || 1, 4); } } catch (e) { } }
  var simpanDraft = P.debounce(function () { try { sessionStorage.setItem('ppdb_draft', JSON.stringify({ v: F.v, step: F.step })); } catch (e) { } }, 400);
  function fld(nama, label, isi, o) { o = o || {}; var e = F.e[nama]; return '<div class="fld' + (e ? ' galat' : '') + '" data-f="' + nama + '"><label class="l" for="f-' + nama + '">' + esc(label) + (o.wajib === false ? ' <span class="muted" style="font-weight:600">(opsional)</span>' : '<span class="wajib" aria-hidden="true">*</span>') + '</label>' + isi + (o.bantu ? '<small class="bantu">' + esc(o.bantu) + '</small>' : '') + (e ? '<div class="pesan" role="alert">' + ik('peringatan') + esc(e) + '</div>' : '') + '</div>'; }
  function inp(nama, tipe, o) { o = o || {}; return '<input class="inp" id="f-' + nama + '" name="' + nama + '" type="' + (tipe || 'text') + '" value="' + esc(F.v[nama] || '') + '" autocomplete="' + (o.ac || 'off') + '"' + (o.inputmode ? ' inputmode="' + o.inputmode + '"' : '') + (o.maks ? ' maxlength="' + o.maks + '"' : '') + (o.min ? ' min="' + o.min + '"' : '') + (o.max ? ' max="' + o.max + '"' : '') + ' aria-invalid="' + (F.e[nama] ? 'true' : 'false') + '">'; }
  function langkahForm() {
    var d = D(), v = F.v, th = new Date().getFullYear(), h;
    if (F.step === 1) {
      var thn = ''; for (var y = th + 1; y >= th - 2; y--) thn += '<option value="' + y + '"' + (String(v.tahun_lulus) === String(y) ? ' selected' : '') + '>' + y + '</option>';
      h = fld('nama', 'Nama Lengkap', inp('nama', 'text', { ac: 'name', maks: 100 }), { bantu: 'Sesuai akta kelahiran.' }) +
        fld('jk', 'Jenis Kelamin', '<div class="radio-baris" role="radiogroup"><label><input type="radio" name="jk" value="L"' + (v.jk === 'L' ? ' checked' : '') + '> Laki-laki</label><label><input type="radio" name="jk" value="P"' + (v.jk === 'P' ? ' checked' : '') + '> Perempuan</label></div>') +
        '<div class="dua">' + fld('tempat_lahir', 'Tempat Lahir', inp('tempat_lahir', 'text', { maks: 60 })) + fld('tgl_lahir', 'Tanggal Lahir', inp('tgl_lahir', 'date', { min: (th - 25) + '-01-01', max: (th - 10) + '-12-31' })) + '</div>' +
        '<div class="dua">' + fld('asal_sekolah', 'Asal Sekolah (SMP/MTs)', inp('asal_sekolah', 'text', { maks: 100 })) + fld('tahun_lulus', 'Tahun Lulus', '<select class="sel" id="f-tahun_lulus" name="tahun_lulus"><option value="">Pilih tahun</option>' + thn + '</select>') + '</div>' +
        fld('alamat', 'Alamat Lengkap', '<textarea class="area" id="f-alamat" name="alamat" maxlength="200" autocomplete="street-address">' + esc(v.alamat || '') + '</textarea>');
    } else if (F.step === 2) {
      h = fld('nama_ortu', 'Nama Orang Tua / Wali', inp('nama_ortu', 'text', { maks: 100 })) + fld('pekerjaan_ortu', 'Pekerjaan Orang Tua / Wali', inp('pekerjaan_ortu', 'text', { maks: 80 }), { wajib: false }) +
        fld('hp', 'No. HP / WhatsApp Aktif', inp('hp', 'tel', { ac: 'tel', inputmode: 'tel', maks: 16 }), { bantu: 'Minimal 10 digit angka. Dipakai untuk mengecek status dan menerima info PPDB dari panitia.' }) +
        fld('email', 'Email', inp('email', 'email', { ac: 'email', inputmode: 'email', maks: 120 }), { wajib: false, bantu: 'Bila diisi, kabar status juga dikirim ke email ini.' });
    } else if (F.step === 3) {
      h = fld('jurusan1', 'Pilihan Jurusan Utama', '<div class="grid" style="gap:10px" role="radiogroup">' + d.jurusan.map(function (j) { return '<label class="kartu" style="display:flex;gap:12px;cursor:pointer;padding:14px;' + (v.jurusan1 === j.id ? 'border-color:var(--primary);background:var(--surface);box-shadow:0 0 0 3px rgba(65,65,201,.15)' : '') + '"><input type="radio" name="jurusan1" value="' + esc(j.id) + '"' + (v.jurusan1 === j.id ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:var(--primary);margin-top:3px"><span><b>' + esc(j.nama) + '</b><br><span class="muted" style="font-size:14px">' + esc(j.deskripsi) + '</span></span></label>'; }).join('') + '</div>') +
        fld('jurusan2', 'Pilihan Jurusan Kedua', '<select class="sel" id="f-jurusan2" name="jurusan2"><option value="">Tidak ada</option>' + d.jurusan.filter(function (j) { return j.id !== v.jurusan1; }).map(function (j) { return '<option value="' + esc(j.id) + '"' + (v.jurusan2 === j.id ? ' selected' : '') + '>' + esc(j.nama) + '</option>'; }).join('') + '</select>', { wajib: false });
    } else if (F.step === 4) {
      h = '<p class="muted" style="margin-top:0">Foto atau pindai berkas dengan jelas. Format JPG, PNG, atau PDF, maksimal 2 MB per berkas. Foto akan dikecilkan otomatis agar cepat terkirim.</p>' + BERKAS.map(function (b) {
        var f = F.f[b[0]], sudah = !!f;
        return fld('berkas_' + b[0], b[1], '<label class="upl' + (sudah ? ' sudah' : '') + '" for="f-berkas_' + b[0] + '"><span class="ik-u">' + ik(sudah ? 'centang' : 'unggah') + '</span><span style="flex:1;min-width:0"><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block">' + (sudah ? esc(f.nama) : 'Pilih berkas') + '</b><small>' + (sudah ? 'Siap dikirim (' + (f.ukuran / 1024 < 1000 ? Math.round(f.ukuran / 1024) + ' KB' : (f.ukuran / 1048576).toFixed(1) + ' MB') + ')' : 'JPG, PNG, atau PDF') + '</small></span>' + (sudah ? '<button type="button" class="hapus" data-act="hapus-berkas" data-k="' + b[0] + '" aria-label="Hapus berkas">' + ik('x') + '</button>' : '') + '<input id="f-berkas_' + b[0] + '" data-berkas="' + b[0] + '" type="file" accept="image/jpeg,image/png,application/pdf,image/*"></label>');
      }).join('');
    } else {
      var jr = function (id) { var j = d.jurusan.filter(function (x) { return x.id === id; })[0]; return j ? j.nama : '-'; };
      var baris = function (a, b, l) { return '<div class="r"><span>' + a + '</span><b>' + esc(b || '-') + '</b></div>'; };
      h = '<h3 style="margin-top:0">Periksa Data Anda</h3><div class="ringkas">' + baris('Nama', v.nama) + baris('Jenis kelamin', v.jk === 'L' ? 'Laki-laki' : v.jk === 'P' ? 'Perempuan' : '') + baris('Tempat, tgl lahir', (v.tempat_lahir || '') + ', ' + tgl(v.tgl_lahir)) + baris('Asal sekolah', v.asal_sekolah + ' (' + v.tahun_lulus + ')') + baris('Alamat', v.alamat) + baris('Orang tua / wali', v.nama_ortu) + baris('No. WhatsApp', v.hp) + (v.email ? baris('Email', v.email) : '') + baris('Jurusan utama', jr(v.jurusan1)) + (v.jurusan2 ? baris('Jurusan kedua', jr(v.jurusan2)) : '') + baris('Berkas', BERKAS.filter(function (b) { return F.f[b[0]]; }).length + ' dari 4 terunggah') + '</div><p style="margin:0 0 6px"><button type="button" class="btn out kecil" data-act="form-ke" data-s="1">' + ik('pena') + ' Ubah data</button></p>' +
        '<div class="fld' + (F.e.setuju ? ' galat' : '') + '"><label class="cek-baris"><input type="checkbox" id="f-setuju" name="setuju"' + (v.setuju ? ' checked' : '') + '><span>Saya menyatakan seluruh data dan berkas yang diisi adalah benar.</span></label>' + (F.e.setuju ? '<div class="pesan" role="alert">' + ik('peringatan') + esc(F.e.setuju) + '</div>' : '') + '</div>';
    }
    return h;
  }
  function formHtml() {
    var d = D();
    if (!d.buka) return headerHal('Formulir Pendaftaran Online', 'Pendaftaran online sedang ditutup.', 'Daftar') + '<section class="isi-hal"><div class="wrap"><div class="kartu tengah-kartu"><div class="kosong">' + P.awan() + '<h2 style="font-size:24px">Pendaftaran sedang ditutup</h2><p>Silakan baca jadwal PPDB atau hubungi panitia untuk informasi gelombang berikutnya.</p><div class="tombol" style="justify-content:center"><a class="btn" href="#/info">Kabari Saya Saat Dibuka</a><a class="btn out" href="#/panduan">Lihat Jadwal</a>' + (d.set.wa ? '<a class="btn out" target="_blank" rel="noopener noreferrer" href="' + P.waUrl('Halo panitia PPDB') + '">Hubungi CS</a>' : '') + '</div></div></div></div></section>';
    var st = '<ol class="stepper" style="list-style:none;padding:0" aria-label="Langkah pendaftaran">' + LANGKAH.map(function (l, i) { var n = i + 1; return '<li class="s ' + (n < F.step ? 'ok' : n === F.step ? 'on' : '') + '"' + (n === F.step ? ' aria-current="step"' : '') + '><span class="n">' + (n < F.step ? ik('centang') : n) + '</span><span>' + l + '</span></li>'; }).join('') + '</ol>';
    return headerHal('Formulir Pendaftaran Online', 'Lengkapi data di bawah ini dengan benar. Kolom bertanda * wajib diisi.', 'Daftar') + '<section class="isi-hal"><div class="wrap">' + st + '<div class="kartu-form"><div id="form-pesan">' + (F.pesan ? F.pesan : '') + '</div><form id="form-pendaftaran" novalidate><h2 style="font-size:24px;margin-bottom:18px">' + (['Data Calon Siswa', 'Data Orang Tua / Wali', 'Pilihan Jurusan', 'Unggah Berkas Persyaratan', 'Ringkasan & Konfirmasi'][F.step - 1]) + '</h2><div id="form-isi">' + langkahForm() + '</div>' +
      '<div class="aksi-form">' + (F.step > 1 ? '<button type="button" class="btn out" data-act="form-mundur">' + ik('panahkiri') + ' Kembali</button>' : '<a class="btn out" href="#/panduan">Panduan</a>') + (F.step < 5 ? '<button type="button" class="btn" data-act="form-maju">Lanjut ' + ik('panah') + '</button>' : '<button type="button" class="btn" data-act="form-kirim"' + (F.kirim ? ' disabled' : '') + '>' + (F.kirim ? '<span class="spin"></span> Mengirim…' : ik('kirim') + ' Kirim Pendaftaran') + '</button>') + '</div></form></div></div></section>';
  }
  function rerender(fokus) { var h = $('#isi .halaman'); if (!h) return; var y = window.scrollY; h.innerHTML = formHtml(); pasangForm(); window.scrollTo(0, y); if (fokus) { var e = $('.fld.galat .inp, .fld.galat .sel, .fld.galat .area, .fld.galat input'); if (e) { e.focus(); e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } } }
  function cekLangkah(n) {
    var e = {}, v = F.v, th = new Date().getFullYear(), ada = function (k, min) { return String(v[k] || '').trim().length >= (min || 1); };
    if (n === 1) {
      if (!ada('nama', 3)) e.nama = 'Nama lengkap wajib diisi.'; if (!v.jk) e.jk = 'Pilih jenis kelamin.'; if (!ada('tempat_lahir', 2)) e.tempat_lahir = 'Tempat lahir wajib diisi.';
      var t = String(v.tgl_lahir || ''), y = +t.slice(0, 4); if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) e.tgl_lahir = 'Tanggal lahir wajib diisi.'; else if (y < th - 25 || y > th - 10) e.tgl_lahir = 'Periksa kembali tanggal lahir.';
      if (!ada('asal_sekolah', 3)) e.asal_sekolah = 'Asal sekolah wajib diisi.'; if (!v.tahun_lulus) e.tahun_lulus = 'Pilih tahun lulus.'; if (!ada('alamat', 5)) e.alamat = 'Alamat wajib diisi.';
    } else if (n === 2) {
      if (!ada('nama_ortu', 3)) e.nama_ortu = 'Nama orang tua/wali wajib diisi.';
      var hp = String(v.hp || '').replace(/\D/g, ''); if (hp.indexOf('62') === 0) hp = '0' + hp.slice(2); else if (hp.charAt(0) === '8') hp = '0' + hp; if (!/^08\d{8,12}$/.test(hp)) e.hp = 'Nomor WhatsApp minimal 10 digit angka, diawali 08.';
      if (v.email && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v.email.trim())) e.email = 'Alamat email tidak valid (boleh dikosongkan).';
    } else if (n === 3) { if (!v.jurusan1) e.jurusan1 = 'Pilih satu jurusan.'; }
    else if (n === 4) { BERKAS.forEach(function (b) { if (!F.f[b[0]]) e['berkas_' + b[0]] = 'Unggah berkas ini.'; }); }
    else if (n === 5 && !v.setuju) e.setuju = 'Centang pernyataan data benar.';
    return e;
  }
  function kompres(file) {
    return new Promise(function (ok, gagal) {
      function baca(blob, nama, mime) { var r = new FileReader(); r.onload = function () { var b64 = String(r.result).split(',')[1] || ''; ok({ nama: nama, mime: mime, b64: b64, ukuran: blob.size }); }; r.onerror = function () { gagal('Berkas tidak bisa dibaca.'); }; r.readAsDataURL(blob); }
      if (file.type === 'application/pdf') { if (file.size > MAKS_BYTE) return gagal('PDF terlalu besar (maks. 2 MB).'); return baca(file, file.name, 'application/pdf'); }
      if (!/^image\//.test(file.type)) return gagal('Gunakan berkas JPG, PNG, atau PDF.');
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var m = 1500, s = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        var cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        (function coba(q, jenis) { c.toBlob(function (b) { if (!b) return gagal('Gambar tidak bisa diproses.'); if (jenis === 'image/webp' && b.type !== 'image/webp') return coba(q, 'image/jpeg'); if (b.size > MAKS_BYTE && q > 0.4) return coba(q - 0.15, jenis); if (b.size > MAKS_BYTE) return gagal('Gambar terlalu besar (maks. 2 MB).'); baca(b, file.name.replace(/\.\w+$/, '') + (jenis === 'image/webp' ? '.webp' : '.jpg'), jenis); }, jenis, q); })(0.82, 'image/webp');
      };
      img.onerror = function () { URL.revokeObjectURL(url); gagal('Gambar tidak bisa dibuka. Coba berkas lain.'); }; img.src = url;
    });
  }
  function pasangForm() {
    var f = $('#form-pendaftaran'); if (!f) return;
    f.addEventListener('submit', function (e) { e.preventDefault(); P.aksi[F.step < 5 ? 'form-maju' : 'form-kirim'](); });
    f.addEventListener('input', function (e) { var t = e.target, n = t.name; if (!n || t.type === 'file') return; F.v[n] = t.type === 'checkbox' ? t.checked : t.value; if (F.e[n]) { delete F.e[n]; var w = t.closest('.fld'); if (w) { w.classList.remove('galat'); var p = $('.pesan', w); if (p) p.remove(); } } simpanDraft(); });
    f.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'jurusan1' || t.name === 'jk') { F.v[t.name] = t.value; delete F.e[t.name]; if (t.name === 'jurusan1' && F.v.jurusan2 === t.value) F.v.jurusan2 = ''; simpanDraft(); rerender(); return; }
      if (t.name === 'setuju') { F.v.setuju = t.checked; delete F.e.setuju; return; }
      if (t.getAttribute && t.getAttribute('data-berkas')) {
        var k = t.getAttribute('data-berkas'), file = t.files && t.files[0]; if (!file) return;
        kompres(file).then(function (r) { F.f[k] = r; delete F.e['berkas_' + k]; rerender(); }, function (m) { F.e['berkas_' + k] = String(m); rerender(); });
      }
    });
  }
  function langkahDariGalat(fields) { var peta = { 1: ['nama', 'jk', 'tempat_lahir', 'tgl_lahir', 'asal_sekolah', 'tahun_lulus', 'alamat'], 2: ['nama_ortu', 'hp', 'email'], 3: ['jurusan1'], 4: ['berkas_foto', 'berkas_akta', 'berkas_kk', 'berkas_ijazah'], 5: ['setuju'] }; for (var s = 1; s <= 5; s++) if (peta[s].some(function (k) { return fields[k]; })) return s; return 5; }
  function pesanForm(jenis, teks) { return '<div class="notif ' + jenis + '" role="alert">' + ik(jenis === 'bad' ? 'peringatan' : 'info') + '<span>' + esc(teks) + '</span></div>'; }
  P.aksi['form-maju'] = function () { var e = cekLangkah(F.step); F.pesan = null; if (Object.keys(e).length) { F.e = e; rerender(true); return; } F.e = {}; F.step++; simpanDraft(); rerender(); window.scrollTo({ top: 0 }); };
  P.aksi['form-mundur'] = function () { F.e = {}; F.pesan = null; F.step = Math.max(1, F.step - 1); simpanDraft(); rerender(); window.scrollTo({ top: 0 }); };
  P.aksi['form-ke'] = function (el) { F.e = {}; F.step = +el.getAttribute('data-s') || 1; rerender(); window.scrollTo({ top: 0 }); };
  P.aksi['hapus-berkas'] = function (el, ev) { ev.stopPropagation(); delete F.f[el.getAttribute('data-k')]; rerender(); };
  P.aksi['form-kirim'] = function () {
    if (F.kirim) return;
    var all = {}; for (var n = 1; n <= 5; n++) Object.assign(all, (function (n) { var save = F.e; var r = cekLangkah(n); return r; })(n));
    if (Object.keys(all).length) { F.e = all; F.step = langkahDariGalat(all); F.pesan = pesanForm('bad', 'Masih ada isian yang belum lengkap. Periksa kolom yang ditandai.'); rerender(true); return; }
    F.kirim = true; F.pesan = null; rerender();
    var payload = Object.assign({}, F.v, { setuju: true, berkas: {} }); BERKAS.forEach(function (b) { payload.berkas[b[0]] = { nama: F.f[b[0]].nama, mime: F.f[b[0]].mime, b64: F.f[b[0]].b64 }; });
    P.API.panggil('ppdb.daftar', payload, { batasMs: 120000 }).then(function (res) {
      try { sessionStorage.setItem('ppdb_hasil', JSON.stringify(res)); sessionStorage.removeItem('ppdb_draft'); } catch (e) { }
      F = { step: 1, v: { jk: '', jurusan2: '', pekerjaan_ortu: '' }, f: {}, e: {}, kirim: false, pesan: null, dimuat: true }; location.hash = '#/berhasil';
    }, function (er) {
      F.kirim = false;
      if (er.code === 'VALIDATION' && er.fields) { F.e = er.fields; F.step = langkahDariGalat(er.fields); F.pesan = pesanForm('bad', er.message); }
      else if (er.code === 'JARINGAN') F.pesan = pesanForm('warn', er.message + ' Data dan berkas Anda masih tersimpan di formulir ini, silakan tekan Kirim lagi.');
      else F.pesan = pesanForm('bad', er.message);
      rerender(true); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };
  R.daftar('daftar', { segarkan: false, judul: function () { return 'Formulir Pendaftaran'; }, render: function () { muatDraft(); return formHtml(); }, bind: function () { pasangForm(); } });

  /* =============================== 8. BERHASIL =============================== */
  R.daftar('berhasil', {
    segarkan: false, judul: function () { return 'Pendaftaran Berhasil'; },
    render: function () {
      var h = null; try { h = JSON.parse(sessionStorage.getItem('ppdb_hasil') || 'null'); } catch (e) { }
      var d = D();
      if (!h) return '<section class="isi-hal"><div class="wrap"><div class="kartu tengah-kartu"><div class="kosong">' + P.awan() + '<h2 style="font-size:24px">Belum ada pendaftaran baru</h2><p>Halaman ini muncul setelah Anda mengirim formulir. Sudah pernah mendaftar? Cek status Anda.</p><div class="tombol" style="justify-content:center"><a class="btn" href="#/status">Cek Status</a><a class="btn out" href="#/daftar">Isi Formulir</a></div></div></div></div></section>';
      return '<section class="blok b-kuning" style="min-height:70vh"><div class="wrap"><div class="kartu tengah-kartu" style="padding:32px 22px;box-shadow:var(--sh2)"><div class="centang-besar">' + ik('centang') + '</div><h1 style="font-size:clamp(26px,6vw,34px)">' + (h.ulang ? 'Pendaftaran Anda Sudah Tercatat' : 'Pendaftaran Berhasil Dikirim!') + '</h1>' +
        '<p>Halo <b>' + esc(h.nama) + '</b>, simpan nomor pendaftaran Anda. Nomor ini diperlukan untuk mengecek status seleksi.</p><div class="kotak-nomor"><b id="no-daftar">' + esc(h.nomor) + '</b><button class="btn out kecil" data-act="salin-nomor">' + ik('salin') + ' Salin</button></div>' +
        (h.berkasGagal ? '<div class="notif warn" style="text-align:left">' + ik('peringatan') + '<span>' + h.berkasGagal + ' berkas belum berhasil tersimpan. Panitia akan menghubungi Anda, atau kirim ulang berkas lewat WhatsApp CS.</span></div>' : '') +
        '<div class="notif info" style="text-align:left">' + ik('info') + '<span>Berkas Anda akan diperiksa panitia dalam 1x24 jam kerja. Pantau status di menu Cek Status memakai nomor pendaftaran dan nomor WhatsApp yang Anda isi.</span></div>' +
        '<div class="tombol" style="justify-content:center"><a class="btn" href="#/status/' + encodeURIComponent(h.nomor) + '">Cek Status</a><a class="btn out" href="#/">Kembali ke Beranda</a>' + (d.set.wa ? '<a class="btn kuning" target="_blank" rel="noopener noreferrer" href="' + P.waUrl('Halo panitia, saya sudah mendaftar PPDB dengan nomor ' + h.nomor) + '">' + ik('chat') + ' Chat WhatsApp CS</a>' : '') + '</div></div></div></section>';
    }
  });
  P.aksi['salin-nomor'] = function () { P.salin($('#no-daftar').textContent); };

  /* =============================== 9. CEK STATUS =============================== */
  function hasilStatus(h) {
    var st = HST.status;
    if (st.galat) return '<div class="kartu tengah-kartu" style="margin-top:18px"><div class="kosong">' + P.awan() + '<h3>' + (st.galatKode === 'NOT_FOUND' ? 'Data Pendaftaran Tidak Ditemukan' : 'Tidak dapat menampilkan status') + '</h3><p>' + esc(st.galat) + '</p><div class="tombol" style="justify-content:center">' + (D().set.wa ? '<a class="btn out" target="_blank" rel="noopener noreferrer" href="' + P.waUrl('Halo panitia, saya kesulitan mengecek status PPDB') + '">Hubungi CS</a>' : '') + '</div></div></div>';
    if (!h) return '';
    var rw = h.riwayat && h.riwayat.length ? h.riwayat : [{ status: h.status, waktu: h.tanggal, ket: '' }];
    return '<div class="kartu" style="margin-top:18px;padding:24px"><p class="muted" style="margin:0 0 4px;font-weight:800;font-variant-numeric:tabular-nums">' + esc(h.nomor) + '</p><h2 style="font-size:26px;margin-bottom:4px">' + esc(h.nama) + '</h2><p class="muted" style="margin-bottom:14px">Jurusan: ' + esc(h.jurusan) + ' • Didaftarkan ' + esc(tgl(h.tanggal)) + '</p><span class="pill ' + esc(h.status) + '">' + esc(h.status) + '</span>' +
      (h.catatan ? '<div class="catatan"><b>Catatan Panitia:</b><br>' + esc(h.catatan) + '</div>' : '') + '<ol class="garis-waktu">' + rw.map(function (r, i) { var akhir = i === rw.length - 1; return '<li class="' + (akhir ? 'on' : '') + '"><span class="t">' + (akhir ? ik('centang') : '') + '</span><b>' + esc(r.status) + '</b><small>' + esc(r.ket ? r.ket + ' • ' : '') + esc(String(r.waktu).replace('-', ' ').slice(0, 16)) + '</small></li>'; }).join('') + '</ol></div>';
  }
  R.daftar('status', {
    segarkan: false, judul: function () { return 'Cek Status'; },
    render: function (ctx) {
      var st = HST.status; if (ctx.arg && !st.nomor) st.nomor = ctx.arg;
      return headerHal('Cek Status Pendaftaran', 'Masukkan nomor pendaftaran dan nomor WhatsApp Anda untuk melihat perkembangan verifikasi.', 'Cek Status') +
        '<section class="isi-hal"><div class="wrap" style="max-width:640px"><form class="kartu-form" id="form-status" novalidate><div class="fld"><label class="l" for="s-nomor">Nomor Pendaftaran</label><input class="inp" id="s-nomor" placeholder="PPDB-2027-0001" autocomplete="off" autocapitalize="characters" value="' + esc(st.nomor) + '"></div>' +
        '<div class="fld"><label class="l" for="s-hp">Nomor WhatsApp</label><input class="inp" id="s-hp" type="tel" inputmode="tel" placeholder="08xxxxxxxxxx" autocomplete="tel" value="' + esc(st.hp) + '"><small class="bantu">Nomor yang Anda isi saat mendaftar.</small></div><button class="btn blok" id="s-btn" type="submit">' + ik('cari') + ' Cek Status Sekarang</button></form><div id="s-hasil" aria-live="polite">' + hasilStatus(st.hasil) + '</div></div></section>';
    },
    bind: function () {
      var f = $('#form-status'), btn = $('#s-btn');
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var st = HST.status; st.nomor = $('#s-nomor').value.trim().toUpperCase(); st.hp = $('#s-hp').value.trim(); st.galat = ''; st.hasil = null;
        if (!st.nomor || !st.hp) { st.galat = 'Isi nomor pendaftaran dan nomor WhatsApp Anda.'; st.galatKode = 'VALIDATION'; $('#s-hasil').innerHTML = hasilStatus(null); return; }
        btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Memeriksa…';
        P.API.panggil('ppdb.status', { nomor: st.nomor, hp: st.hp }).then(function (h) { st.hasil = h; }, function (er) { st.galat = er.message; st.galatKode = er.code; }).then(function () {
          btn.disabled = false; btn.innerHTML = ik('cari') + ' Cek Status Sekarang'; var o = $('#s-hasil'); if (o) { o.innerHTML = hasilStatus(st.hasil); o.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
        });
      });
    }
  });
})();
