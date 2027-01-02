/* admin-konten.js — kelola konten (CRUD berbasis skema dari server), pengaturan situs, asisten AI, pengguna admin. */
(function () {
  'use strict';
  var A = window.ADM, ik = A.ik, esc = A.esc, $ = A.$, $$ = A.$$, API = A.API;
  function daftarKonten(tab, segar) { return A.Q('konten.list', { tab: tab }, { segar: segar && function (r) { segar(r.rows); } }).then(function (r) { return r.rows; }); }
  function dgnDaftar(tab) { return { sesudah: [['konten.list', { tab: tab }]] }; }      // simpan + daftar terbaru dalam satu panggilan
  var GRUP_KONTEN = ['pengumuman', 'kegiatan', 'video', 'testimoni', 'fasilitas'], GRUP_JADWAL = ['jadwal', 'panduan', 'persyaratan', 'faq', 'jurusan', 'keunggulan', 'pengetahuan'];
  function menuDari(tab) { return GRUP_JADWAL.indexOf(tab) >= 0 ? 'jadwal' : tab; }
  function tabBar(grup, aktif, meta) { return '<div class="tab-bar" role="tablist">' + grup.map(function (t) { return '<a href="#/konten/' + t + '" role="tab" class="' + (t === aktif ? 'on' : '') + '"' + (t === aktif ? ' aria-selected="true"' : '') + '>' + esc(meta[t].label) + '</a>'; }).join('') + '</div>'; }
  function nilaiSel(c, v) { if (c.t === 'tanggal') return v ? A.tgl(v) : ''; if (c.t === 'ya') return ''; return v; }

  /* =============================== DAFTAR KONTEN =============================== */
  A.rute('konten', function (ctx) {
    var tab = ctx.a || 'pengumuman';
    var rangka = setTimeout(function () { if (!ctx.basi()) ctx.skeleton(); }, 90);
    A.meta().then(function (meta) {
      if (ctx.basi()) return clearTimeout(rangka); if (meta[tab] && !ctx.b) ctx.judul(GRUP_JADWAL.indexOf(tab) >= 0 ? 'Jadwal & Panduan' : 'Kelola Konten Website', menuDari(tab)); else clearTimeout(rangka); if (!meta[tab]) { ctx.judul('Kelola Konten'); return ctx.isi('<div class="card kosong-adm">Jenis konten tidak dikenal.</div>'); }
      if (ctx.b) return form(ctx, meta, tab);
      var d = meta[tab], grup = GRUP_JADWAL.indexOf(tab) >= 0 ? GRUP_JADWAL : GRUP_KONTEN;
      ctx.judul(GRUP_JADWAL.indexOf(tab) >= 0 ? 'Jadwal & Panduan' : 'Kelola Konten Website', menuDari(tab));
      function gambar(rows) {
        var kolom = d.daftar.map(function (k) { return d.kolom.filter(function (c) { return c.k === k; })[0]; }), sw = d.kolom.filter(function (c) { return c.k === 'tampil' || c.k === 'aktif'; })[0];
        ctx.isi(tabBar(grup, tab, meta) + '<div class="kartu-tabel"><div class="kepala"><h2>' + esc(d.label) + ' <span class="muted" style="font-weight:600">(' + rows.length + ')</span></h2><a class="btn kecil" href="#/konten/' + tab + '/baru">' + ik('plus') + ' Tambah Baru</a></div>' +
          '<div class="scroll-x"><table class="tbl adm-t"><thead><tr>' + (d.foto ? '<th>Foto</th>' : '') + kolom.map(function (c) { return '<th>' + esc(c.l.replace(/ \(.*$/, '')) + '</th>'; }).join('') + (sw ? '<th>' + (sw.k === 'aktif' ? 'Aktif' : 'Tampil') + '</th>' : '') + '<th></th></tr></thead><tbody>' +
          (rows.length ? rows.map(function (r) {
            return '<tr>' + (d.foto ? '<td>' + A.foto(A.thumbDrive(String(r[d.foto]).split('\n')[0])) + '</td>' : '') + kolom.map(function (c, i) { return '<td data-l="' + esc(c.l.replace(/ \(.*$/, '')) + '">' + (i === 0 ? '<b>' + esc(nilaiSel(c, r[c.k])) + '</b>' : esc(nilaiSel(c, r[c.k]))) + '</td>'; }).join('') +
              (sw ? '<td data-l="Tampil"><label class="sw"><input type="checkbox" data-t="' + esc(r.id) + '"' + (r[sw.k] !== 'Tidak' ? ' checked' : '') + ' aria-label="Tampilkan ' + esc(r[d.daftar[0]]) + '"><i></i></label> <span class="muted" style="font-size:13px">' + (r[sw.k] !== 'Tidak' ? (sw.k === 'aktif' ? 'Aktif' : 'Tampil') : (sw.k === 'aktif' ? 'Nonaktif' : 'Disembunyikan')) + '</span></td>' : '') +
              '<td class="aksi"><a class="mini" href="#/konten/' + tab + '/' + esc(r.id) + '" aria-label="Ubah" title="Ubah">' + ik('pena') + '</a> <button class="mini bahaya" data-h="' + esc(r.id) + '" aria-label="Hapus" title="Hapus">' + ik('sampah') + '</button></td></tr>';
          }).join('') : '<tr><td colspan="9"><div class="kosong-adm">' + A.awan() + '<h3>Belum ada data</h3><p>Tambahkan data pertama agar tampil di halaman publik.</p><a class="btn kecil" href="#/konten/' + tab + '/baru">' + ik('plus') + ' Tambah Baru</a></div></td></tr>') + '</tbody></table></div></div>');
        $$('[data-t]', ctx.el).forEach(function (c) { c.onchange = function () {
          var r = rows.filter(function (x) { return x.id === c.getAttribute('data-t'); })[0], data = Object.assign({}, r); data[sw.k] = c.checked ? 'Ya' : 'Tidak';
          API.panggil('konten.simpan', { tab: tab, data: data }, dgnDaftar(tab)).then(function (n) { Object.assign(r, n); A.toast(c.checked ? 'Ditampilkan di website.' : 'Disembunyikan dari website.'); gambar(rows); }, function (e) { c.checked = !c.checked; A.toast(A.pesanGalat(e), 'bad'); });
        }; });
        $$('[data-h]', ctx.el).forEach(function (b) { b.onclick = function () {
          var id = b.getAttribute('data-h'); A.konfirmasi('Hapus Konten Ini?', 'Data yang dihapus tidak dapat dikembalikan dan akan langsung hilang dari website publik.').then(function (ya) {
            if (ya) API.panggil('konten.hapus', { tab: tab, id: id }, dgnDaftar(tab)).then(function () { A.toast('Konten dihapus.'); gambar(rows.filter(function (x) { return x.id !== id; })); }, function (e) { A.toast(A.pesanGalat(e), 'bad'); });
          });
        }; });
      }
      daftarKonten(tab, function (rows) { if (!ctx.basi() && !document.querySelector('.modal-w')) gambar(rows); }).then(function (rows) { clearTimeout(rangka); if (!ctx.basi()) gambar(rows); }, function (e) { clearTimeout(rangka); ctx.galat(e); });
    }, function (e) { clearTimeout(rangka); ctx.galat(e); });
  });

  /* =============================== FORM KONTEN =============================== */
  function form(ctx, meta, tab) {
    var d = meta[tab], baru = ctx.b === 'baru';
    ctx.judul((baru ? 'Tambah ' : 'Ubah ') + d.label, menuDari(tab));
    function ambil() { return baru ? Promise.resolve(null) : daftarKonten(tab).then(function (rows) { var r = rows.filter(function (x) { return x.id === ctx.b; })[0]; if (!r) throw new A.GalatApi('NOT_FOUND', 'Data tidak ditemukan (mungkin sudah dihapus).'); return r; }); }
    ambil().then(function (row) {
      if (ctx.basi()) return; var v = row || {}, e = {};
      function medan(c) {
        var val = v[c.k] != null && v[c.k] !== '' ? v[c.k] : (baru ? (c.def || '') : ''), id = 'k-' + c.k, wajib = c.w ? '<span class="wajib" aria-hidden="true">*</span>' : '', lbl = '<label class="l" for="' + id + '">' + esc(c.l) + wajib + '</label>', bantu = c.bantu ? '<small class="bantu">' + esc(c.bantu) + '</small>' : '', isi;
        if (c.t === 'ya') return '<div class="fld"><label class="baris-ya"><span class="sw"><input type="checkbox" id="' + id + '" data-k="' + c.k + '"' + (val !== 'Tidak' ? ' checked' : '') + '><i></i></span>' + esc(c.l) + '</label></div>';
        if (c.t === 'isi') isi = '<textarea class="area" id="' + id + '" data-k="' + c.k + '" maxlength="' + (c.max || 3000) + '" rows="' + (c.max > 1000 ? 9 : 5) + '">' + esc(val) + '</textarea>';
        else if (c.t === 'fotos') isi = '<textarea class="area" id="' + id + '" data-k="' + c.k + '" rows="4" placeholder="https://…">' + esc(val) + '</textarea>' + A.tombolUp('foto', true) + '<div class="prev-foto" data-prev="' + c.k + '"></div>';
        else if (c.t === 'yt') isi = '<textarea class="area" id="' + id + '" data-k="' + c.k + '" rows="2" style="min-height:64px" placeholder="https://www.youtube.com/watch?v=… atau kode &lt;iframe&gt;">' + esc(val) + '</textarea><div class="prev-foto" data-prev-yt="' + c.k + '"></div><small class="bantu">Di YouTube tekan Bagikan, lalu salin tautannya atau kode Sematkan.</small>';
        else if (c.t === 'pilih') isi = '<select class="sel" id="' + id + '" data-k="' + c.k + '">' + c.opsi.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
        else isi = '<input class="inp" id="' + id + '" data-k="' + c.k + '" type="' + ({ tanggal: 'date', angka: 'number', url: 'url', foto: 'url' }[c.t] || 'text') + '" value="' + esc(val) + '"' + (c.max ? ' maxlength="' + c.max + '"' : '') + (c.t === 'foto' || c.t === 'url' ? ' placeholder="https://…" inputmode="url"' : '') + '>' + (c.t === 'foto' ? A.tombolUp('foto') + '<div class="prev-foto" data-prev="' + c.k + '"></div>' : c.t === 'url' ? A.tombolUp('dok') : '');
        return '<div class="fld" data-w="' + c.k + '">' + lbl + isi + bantu + '</div>';
      }
      var utama = d.kolom.filter(function (c) { return c.t !== 'ya' && c.t !== 'foto' && c.t !== 'fotos' && c.t !== 'yt'; }), media = d.kolom.filter(function (c) { return c.t === 'foto' || c.t === 'fotos' || c.t === 'yt'; }), pub = d.kolom.filter(function (c) { return c.t === 'ya'; });
      ctx.isi('<p><a href="#/konten/' + tab + '" style="font-weight:800;text-decoration:none">' + ik('panahkiri') + ' Kembali ke ' + esc(d.label) + '</a></p><div class="form-adm"><form id="f-konten" novalidate><div class="card"><h2>Informasi Utama</h2>' + utama.map(medan).join('') + '</div>' + (media.length ? '<div class="card"><h2>Foto & Video</h2>' + media.map(medan).join('') + (media.some(function (c) { return c.t !== 'yt'; }) ? '<small class="muted">Pastikan tautan Google Drive diatur ke "Siapa saja yang memiliki link".</small>' : '') + '</div>' : '') + (pub.length ? '<div class="card"><h2>Publikasi</h2>' + pub.map(medan).join('') + '</div>' : '') +
        '<div class="bar-simpan"><a class="btn out" href="#/konten/' + tab + '">Batal</a><button class="btn" id="b-simpan" type="submit">Simpan Konten</button></div></form></div>');
      function pratinjau() { $$('[data-prev]', ctx.el).forEach(function (p) { var i = $('[data-k="' + p.getAttribute('data-prev') + '"]', ctx.el), us = String(i.value).split('\n').map(function (x) { return A.thumbDrive(x); }).filter(Boolean).slice(0, 6); p.innerHTML = us.map(function (u) { return '<span class="foto"><span class="ikon">' + ik('gambar') + '</span><img src="' + esc(u) + '" alt="" referrerpolicy="no-referrer"></span>'; }).join(''); }); }
      $$('[data-prev-yt]', ctx.el).forEach(function (p) { var i = $('[data-k="' + p.getAttribute('data-prev-yt') + '"]', ctx.el), f = function () { p.innerHTML = A.pratinjauYt(i.value); }; f(); i.addEventListener('input', A.debounce(f, 300)); });
      pratinjau(); $$('[data-prev]', ctx.el).forEach(function (p) { $('[data-k="' + p.getAttribute('data-prev') + '"]', ctx.el).addEventListener('input', A.debounce(pratinjau, 400)); });
      $('#f-konten').onsubmit = function (ev) {
        ev.preventDefault(); if (A.sedangUnggah) return A.toast('Tunggu unggahan selesai dulu.', 'bad'); var data = baru ? {} : { id: v.id }, b = $('#b-simpan'); $$('[data-k]', ctx.el).forEach(function (i) { data[i.getAttribute('data-k')] = i.type === 'checkbox' ? (i.checked ? 'Ya' : 'Tidak') : i.value; });
        $$('.fld.galat', ctx.el).forEach(function (f) { f.classList.remove('galat'); var p = $('.pesan', f); if (p) p.remove(); }); b.disabled = true; b.innerHTML = '<span class="spin"></span> Menyimpan…';
        API.panggil('konten.simpan', { tab: tab, data: data }, dgnDaftar(tab)).then(function () { A.toast('Konten berhasil disimpan.'); location.hash = '#/konten/' + tab; }, function (er) {
          b.disabled = false; b.textContent = 'Simpan Konten';
          if (er.fields) { var pertama = null; Object.keys(er.fields).forEach(function (k) { var w = $('[data-w="' + k + '"]', ctx.el); if (w) { w.classList.add('galat'); w.insertAdjacentHTML('beforeend', '<div class="pesan" role="alert">' + ik('peringatan') + esc(er.fields[k]) + '</div>'); pertama = pertama || w; } }); if (pertama) { pertama.scrollIntoView({ block: 'center', behavior: 'smooth' }); var i = $('input,textarea,select', pertama); if (i) i.focus(); } }
          A.toast(er.message, 'bad');
        });
      };
    }, ctx.galat);
  }

  /* =============================== PENGATURAN SITUS =============================== */
  var TABS = [['profil', 'Profil Sekolah'], ['beranda', 'Beranda & Angka'], ['slide', 'Banner & Slide'], ['sosial', 'Video & Sosial Media'], ['kontak', 'Kontak & CS'], ['ai', 'Asisten AI'], ['user', 'Pengguna Admin']];
  var DEF = {
    profil: [['nama_sekolah', 'Nama Sekolah', 'teks'], ['logo', 'Logo Sekolah', 'foto', 'Tautan gambar (PNG transparan paling baik) atau nama berkas di folder icons, mis. icons/logo.png. Kosongkan untuk memakai logo bawaan.'], ['ikon', 'Ikon Situs (Favicon)', 'foto', 'Gambar persegi untuk tab peramban dan layar utama HP, mis. icons/ikon.png. Kosong = memakai logo.'], ['tahun_ajaran', 'Tahun Ajaran SPMB', 'teks', 'Format 2027/2028. Tahun pertama dipakai pada nomor pendaftaran.'], ['tagline', 'Kalimat Singkat di Footer', 'area2'], ['visi', 'Visi Sekolah', 'area'], ['misi', 'Misi Sekolah', 'area', 'Satu butir misi per baris.'], ['kepsek_nama', 'Nama Kepala Sekolah', 'teks'], ['kepsek_foto', 'Tautan Foto Kepala Sekolah', 'foto'], ['kepsek_ringkas', 'Kutipan Singkat di Beranda', 'area2'], ['kepsek_sambutan', 'Sambutan Lengkap Kepala Sekolah', 'area8', 'Pisahkan paragraf dengan satu baris kosong.']],
    beranda: [['hero_label', 'Label di Atas Judul', 'teks'], ['hero_judul', 'Judul Beranda', 'teks', 'Kata di antara tanda * tampil bertulisan tangan, mis. Masa Depan *Cerah* Dimulai di Sini.'], ['hero_sub', 'Kalimat di Bawah Judul', 'area2'], ['sorotan_judul', 'Judul Blok Kuning', 'teks'], ['sorotan', 'Poin Blok Kuning', 'area', 'Satu poin per baris.'], ['stat_siswa', 'Angka: Siswa Aktif', 'teks'], ['stat_alumni', 'Angka: Alumni', 'teks'], ['stat_jurusan', 'Angka: Jurusan', 'teks'], ['stat_akreditasi', 'Angka: Akreditasi', 'teks']],
    sosial: [['youtube', 'Video Profil YouTube (tautan atau kode embed)', 'yt', 'Tampil paling atas di beranda dan halaman Video. Video lain ditambahkan lewat menu Video.'], ['tiktok', 'Tautan TikTok', 'url'], ['facebook', 'Tautan Facebook', 'url'], ['instagram', 'Tautan Instagram', 'url']],
    kontak: [['wa', 'Nomor WhatsApp CS', 'teks', 'Boleh ditulis 0812… atau +62 812… (disimpan dalam format 62…).'], ['telp', 'Nomor Telepon Sekolah', 'teks'], ['email', 'Email Panitia', 'teks'], ['alamat', 'Alamat Sekolah', 'area2'], ['jam_layanan', 'Jam Layanan Panitia', 'teks'], ['form_unduh', 'Tautan Formulir SPMB (PDF)', 'url'], ['ppdb_buka', 'Pendaftaran online dibuka', 'ya'], ['cs_ai_aktif', 'Asisten AI aktif menjawab chat pengunjung', 'ya'], ['cs_nama', 'Nama Asisten CS', 'teks']]
  };
  var PS = null; A.lupakan.push(function () { PS = null; });
  function ambilPS(segar) { return A.Q('pengaturan.get', {}, { paksa: segar }).then(function (r) { PS = {}; r.items.forEach(function (i) { PS[i.id] = i.nilai; }); A.setLogo(PS.logo, PS.ikon); return PS; }); }
  function medanPS(f, v) {
    var k = f[0], id = 'ps-' + k, lbl = '<label class="l" for="' + id + '">' + esc(f[1]) + '</label>', bantu = f[3] ? '<small class="bantu">' + esc(f[3]) + '</small>' : '';
    if (f[2] === 'ya') return '<div class="fld"><label class="baris-ya"><span class="sw"><input type="checkbox" id="' + id + '" data-ps="' + k + '"' + (v === 'Ya' ? ' checked' : '') + '><i></i></span>' + esc(f[1]) + '</label></div>';
    var rows = { area: 5, area2: 3, area8: 9 }[f[2]];
    return '<div class="fld" data-w="' + k + '">' + lbl + (rows ? '<textarea class="area" id="' + id + '" data-ps="' + k + '" rows="' + rows + '">' + esc(v) + '</textarea>' : '<input class="inp" id="' + id + '" data-ps="' + k + '" value="' + esc(v) + '"' + (f[2] === 'url' || f[2] === 'foto' ? ' type="url" placeholder="https://…" inputmode="url"' : '') + '>') + (f[2] === 'foto' ? A.tombolUp(k === 'logo' || k === 'ikon' ? 'logo' : 'foto') + '<div class="prev-foto" data-prev-ps="' + k + '"></div>' : '') + (k === 'form_unduh' ? A.tombolUp('dok') : '') + (f[2] === 'yt' ? '<div class="prev-foto" data-yt style="margin-top:12px"></div>' : '') + bantu + '</div>';
  }
  function slideHtml(url) { return '<div class="slide-baris"><span class="foto">' + (A.thumbDrive(url) ? '<img src="' + esc(A.thumbDrive(url)) + '" alt="" referrerpolicy="no-referrer">' : '') + '</span><input class="inp" value="' + esc(url) + '" placeholder="https://… tautan foto" aria-label="Tautan foto slide">' + A.tombolUp('foto', false, true) + '<button type="button" class="mini" data-s="atas" aria-label="Naikkan">' + ik('atas') + '</button><button type="button" class="mini" data-s="bawah" aria-label="Turunkan">' + ik('bawah') + '</button><button type="button" class="mini bahaya" data-s="hapus" aria-label="Hapus">' + ik('sampah') + '</button></div>'; }
  A.rute('pengaturan', function (ctx) {
    var tab = ctx.a || 'profil', su = A.user && A.user.role === 'superadmin', tabs = TABS.filter(function (t) { return t[0] !== 'user' || su; });
    ctx.judul('Pengaturan Situs', 'pengaturan'); ctx.skeleton();
    var bar = '<div class="tab-bar" role="tablist">' + tabs.map(function (t) { return '<a href="#/pengaturan/' + t[0] + '" role="tab" class="' + (t[0] === tab ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</div>';
    if (tab === 'ai') return panelAi(ctx, bar, su); if (tab === 'user') return su ? panelUser(ctx, bar) : ctx.isi(bar + '<div class="card kosong-adm">Hanya Super Admin yang dapat mengelola pengguna.</div>');
    ambilPS().then(function (ps) {
      if (ctx.basi()) return; var def = DEF[tab], slide = tab === 'slide';
      ctx.isi(bar + '<div class="form-adm" style="max-width:860px"><form id="f-ps" novalidate><div class="card"><h2>' + esc((TABS.filter(function (t) { return t[0] === tab; })[0] || [0, ''])[1]) + '</h2>' +
        (slide ? '<div class="fld" data-w="banner"><label class="l" for="ps-banner">Tautan Banner Utama (opsional)</label><input class="inp" id="ps-banner" data-ps="banner" type="url" value="' + esc(ps.banner) + '" placeholder="https://…">' + A.tombolUp('foto') + '<div class="prev-foto" data-prev-ps="banner"></div></div><h3 style="margin-top:22px">Daftar Foto Slide Beranda</h3><div id="slides">' + (ps.slide ? ps.slide.split('\n').filter(Boolean).map(slideHtml).join('') : '') + '</div><div data-w="slide"></div><button type="button" class="btn out kecil" id="s-tambah">' + ik('plus') + ' Tambah Foto Slide</button> ' + A.tombolUp('foto', true, false, true) + '<p class="muted" style="font-size:13px">Banner dan slide tampil bergantian di bagian atas beranda. Gunakan foto lanskap rasio 4:3.</p>' : def.map(function (f) { return medanPS(f, ps[f[0]] || ''); }).join('')) +
        '</div><div class="bar-simpan"><button class="btn out" type="button" id="ps-batal">Batal</button><button class="btn" type="submit" id="ps-simpan">Simpan Perubahan</button></div></form></div>');
      function pratinjau() {
        $$('[data-prev-ps]', ctx.el).forEach(function (p) { var i = $('[data-ps="' + p.getAttribute('data-prev-ps') + '"]', ctx.el), u = A.thumbDrive(i.value); p.innerHTML = u ? '<span class="foto"><span class="ikon">' + ik('gambar') + '</span><img src="' + esc(u) + '" alt="" referrerpolicy="no-referrer"></span>' : ''; });
        var y = $('[data-yt]', ctx.el); if (y) y.innerHTML = A.pratinjauYt($('[data-ps="youtube"]', ctx.el).value);
      }
      pratinjau(); $$('input[data-ps]', ctx.el).forEach(function (i) { i.addEventListener('input', A.debounce(pratinjau, 450)); });
      if (slide) {
        var wadah = $('#slides'); wadah.onclick = function (e) { var b = e.target.closest('[data-s]'); if (!b) return; var r = b.closest('.slide-baris'); if (b.getAttribute('data-s') === 'hapus') r.remove(); else if (b.getAttribute('data-s') === 'atas' && r.previousElementSibling) wadah.insertBefore(r, r.previousElementSibling); else if (b.getAttribute('data-s') === 'bawah' && r.nextElementSibling) wadah.insertBefore(r.nextElementSibling, r); };
        wadah.oninput = A.debounce(function (e) { var r = e.target.closest('.slide-baris'), u = A.thumbDrive(e.target.value); $('.foto', r).innerHTML = u ? '<img src="' + esc(u) + '" alt="" referrerpolicy="no-referrer">' : ''; }, 400);
        A.tambahSlide = function (url) { wadah.insertAdjacentHTML('beforeend', slideHtml(url)); };
        $('#s-tambah').onclick = function () { wadah.insertAdjacentHTML('beforeend', slideHtml('')); $('.slide-baris:last-child .inp', wadah).focus(); };
      }
      $('#ps-batal').onclick = function () { ambilPS(true).then(function () { A.Router.tampil(); }); };
      $('#f-ps').onsubmit = function (ev) {
        ev.preventDefault(); if (A.sedangUnggah) return A.toast('Tunggu unggahan selesai dulu.', 'bad'); var nilai = {}, b = $('#ps-simpan'); $$('[data-ps]', ctx.el).forEach(function (i) { nilai[i.getAttribute('data-ps')] = i.type === 'checkbox' ? (i.checked ? 'Ya' : 'Tidak') : i.value; });
        if (slide) nilai.slide = $$('#slides .inp', ctx.el).map(function (i) { return i.value.trim(); }).filter(Boolean).join('\n');
        $$('.fld.galat .pesan', ctx.el).forEach(function (p) { p.remove(); }); $$('.fld.galat', ctx.el).forEach(function (f) { f.classList.remove('galat'); }); b.disabled = true; b.innerHTML = '<span class="spin"></span> Menyimpan…';
        API.panggil('pengaturan.simpan', { nilai: nilai }).then(function (r) { A.Data.isi('pengaturan.get', {}, r); PS = {}; r.items.forEach(function (i) { PS[i.id] = i.nilai; }); A.setLogo(PS.logo, PS.ikon); b.disabled = false; b.textContent = 'Simpan Perubahan'; A.toast('Perubahan pengaturan berhasil disimpan!'); A.Router.tampil(); }, function (er) {
          b.disabled = false; b.textContent = 'Simpan Perubahan'; if (er.fields) Object.keys(er.fields).forEach(function (k) { var w = $('[data-w="' + k + '"]', ctx.el); if (w) { w.classList.add('galat'); w.insertAdjacentHTML('beforeend', '<div class="pesan" role="alert">' + ik('peringatan') + esc(er.fields[k]) + '</div>'); w.scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
          A.toast(er.message, 'bad');
        });
      };
    }, ctx.galat);
  });

  /* ---------- Asisten AI ---------- */
  function panelAi(ctx, bar, su) {
    API.panggil('ai.status', {}).then(function (d) {
      if (ctx.basi()) return;
      function gambar(d) {
        ctx.isi(bar + '<div class="notif info">' + ik('info') + '<span>Asisten CS memakai penyedia AI sesuai <b>urutan</b>; bila satu kena batas kuota, otomatis pindah ke berikutnya. Kunci API disimpan aman di server dan tidak pernah ditampilkan kembali. Tanpa kunci, asisten menjawab dari FAQ dan data sekolah.</span></div><div class="pgrid p2">' +
          d.daftar.map(function (p) { var kt = d.katalog[p.preset] || { model: [], kunciUrl: '#', batas: '' }, u = p.pakai || {};
            return '<div class="card" data-id="' + esc(p.id) + '"><h2>' + esc(p.penyedia) + ' <span class="chip-st ' + (p.punyaKunci ? 'ok' : 'tolak') + '">' + (p.punyaKunci ? 'Kunci terpasang' : 'Belum ada kunci') + '</span></h2>' +
              '<div class="fld"><label class="l" for="m-' + esc(p.id) + '">Model</label><input class="inp" id="m-' + esc(p.id) + '" list="dl-' + esc(p.id) + '" value="' + esc(p.model) + '" autocomplete="off" spellcheck="false"><datalist id="dl-' + esc(p.id) + '">' + kt.model.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.ket) + '</option>'; }).join('') + '</datalist><small class="bantu">Pilih dari daftar atau ketik nama model lain. ' + esc(kt.batas) + '</small></div>' +
              '<div style="display:flex;gap:18px;align-items:end;flex-wrap:wrap"><div class="fld" style="margin:0"><label class="l" for="u-' + esc(p.id) + '">Urutan</label><input class="inp" id="u-' + esc(p.id) + '" type="number" min="1" max="99" value="' + p.urutan + '" style="width:90px"></div><label class="baris-ya"><span class="sw"><input type="checkbox" data-a' + (p.aktif ? ' checked' : '') + '><i></i></span>Aktif</label></div>' +
              '<p class="muted" style="font-size:13px;margin:12px 0">Hari ini: ' + (u.n || 0) + ' panggilan (' + (u.ok || 0) + ' berhasil, ' + (u.gagal || 0) + ' gagal)' + (u.ms ? ' • rata-rata ' + u.ms + ' ms' : '') + (u.err ? '<br><span style="color:#b91c1c">Galat terakhir: ' + esc(u.err) + '</span>' : '') + '</p>' +
              '<div class="tombol"><button class="btn kecil" data-simpan>Simpan</button><button class="btn out kecil" data-uji' + (p.punyaKunci ? '' : ' disabled') + '>Uji Koneksi</button>' + (su ? '<button class="btn out kecil" data-kunci>' + ik('kunci') + ' ' + (p.punyaKunci ? 'Ganti Kunci' : 'Isi Kunci') + '</button>' : '') + '<a class="btn out kecil" href="' + esc(kt.kunciUrl) + '" target="_blank" rel="noopener noreferrer">Dapatkan kunci</a></div></div>'; }).join('') + '</div>');
        $$('.card[data-id]', ctx.el).forEach(function (c) {
          var id = c.getAttribute('data-id');
          $('[data-simpan]', c).onclick = function () { var b = this; b.disabled = true; API.panggil('ai.simpan', { id: id, model: $('#m-' + id).value, urutan: $('#u-' + id).value, aktif: $('[data-a]', c).checked }).then(function (n) { A.toast('Pengaturan penyedia disimpan.'); gambar(n); }, function (e) { b.disabled = false; A.toast(A.pesanGalat(e), 'bad'); }); };
          $('[data-uji]', c).onclick = function () { var b = this; b.disabled = true; b.textContent = 'Menguji…'; API.panggil('ai.uji', { id: id }, { batasMs: 60000 }).then(function (r) { A.toast(r.ok ? 'Koneksi berhasil (' + r.ms + ' ms): ' + r.teks : 'Gagal: ' + r.pesan, r.ok ? 'ok' : 'bad'); }, function (e) { A.toast(A.pesanGalat(e), 'bad'); }).then(function () { API.panggil('ai.status', {}, { diam: true }).then(function (n) { if (!ctx.basi()) gambar(n); }); }); };
          var k = $('[data-kunci]', c); if (k) k.onclick = function () {
            A.modal({ judul: 'Kunci API ' + id, html: '<div class="fld"><label class="l" for="kunci-in">Kunci API</label><input class="inp" id="kunci-in" type="password" autocomplete="off" spellcheck="false" placeholder="Tempel kunci di sini"><small class="bantu">Kunci disimpan terenkripsi di Script Properties dan tidak bisa dilihat lagi. Kosongkan lalu simpan untuk menghapus kunci.</small></div>', aksi: [{ teks: 'Batal', kls: 'out' }, { teks: 'Simpan Kunci', fn: function (w, tutup) { var v = $('#kunci-in', w).value.trim(); API.panggil('ai.kunci', { id: id, kunci: v }).then(function (n) { tutup(); A.toast(v ? 'Kunci tersimpan.' : 'Kunci dihapus.'); gambar(n); }, function (e) { A.toast(A.pesanGalat(e), 'bad'); }); return false; } }] });
          };
        });
      }
      gambar(d);
    }, ctx.galat);
  }

  /* ---------- Pengguna admin ---------- */
  function panelUser(ctx, bar) {
    function muat() {
      API.panggil('user.list', {}, { diam: true }).then(function (r) {
        if (ctx.basi()) return;
        ctx.isi(bar + '<div class="kartu-tabel"><div class="kepala"><h2>Pengguna Admin</h2><button class="btn kecil" id="u-baru">' + ik('plus') + ' Tambah Pengguna</button></div><div class="scroll-x"><table class="tbl adm-t"><thead><tr><th>Username</th><th>Nama</th><th>Peran</th><th>Status</th><th></th></tr></thead><tbody>' +
          r.rows.map(function (u) { return '<tr><td class="no" data-l="Username">' + esc(u.id) + '</td><td data-l="Nama"><b>' + esc(u.nama) + '</b></td><td data-l="Peran">' + (u.role === 'superadmin' ? 'Super Admin' : 'Admin') + '</td><td data-l="Status"><span class="chip-st ' + (u.aktif === 'Tidak' ? 'tolak' : 'ok') + '">' + (u.aktif === 'Tidak' ? 'Nonaktif' : 'Aktif') + '</span></td><td class="aksi">' + (u.darurat ? '<span class="muted" style="font-size:13px">Akun darurat</span>' : '<button class="mini" data-u="' + esc(u.id) + '" aria-label="Ubah ' + esc(u.id) + '">' + ik('pena') + '</button>') + '</td></tr>'; }).join('') + '</tbody></table></div></div><p class="muted" style="font-size:13px">Admin biasa dapat mengelola pendaftar, konten, dan pengaturan. Super Admin juga mengelola pengguna dan kunci API. Akun darurat dibuat otomatis saat setup (ganti sandinya lewat fungsi <code>resetAksesDarurat</code> di Apps Script).</p>');
        function dialog(u) {
          var baru = !u; u = u || { role: 'admin', aktif: 'Ya' };
          A.modal({ judul: baru ? 'Tambah Pengguna' : 'Ubah ' + u.id, html: '<div class="fld" data-w="id"><label class="l" for="x-id">Username</label><input class="inp" id="x-id" value="' + esc(u.id || '') + '"' + (baru ? '' : ' disabled') + ' autocomplete="off" autocapitalize="none"></div><div class="fld" data-w="nama"><label class="l" for="x-nama">Nama</label><input class="inp" id="x-nama" value="' + esc(u.nama || '') + '"></div><div class="fld"><label class="l" for="x-role">Peran</label><select class="sel" id="x-role"><option value="admin"' + (u.role === 'admin' ? ' selected' : '') + '>Admin</option><option value="superadmin"' + (u.role === 'superadmin' ? ' selected' : '') + '>Super Admin</option></select></div><div class="fld" data-w="sandi"><label class="l" for="x-sandi">' + (baru ? 'Kata Sandi' : 'Kata Sandi Baru (opsional)') + '</label><input class="inp" id="x-sandi" type="password" autocomplete="new-password"><small class="bantu">Minimal 10 karakter, mengandung huruf dan angka.</small></div>' + (baru ? '' : '<label class="baris-ya"><span class="sw"><input type="checkbox" id="x-aktif"' + (u.aktif !== 'Tidak' ? ' checked' : '') + '><i></i></span>Akun aktif</label>'),
            aksi: [{ teks: 'Batal', kls: 'out' }, { teks: 'Simpan', fn: function (w, tutup) {
              API.panggil('user.simpan', { id: baru ? $('#x-id', w).value : u.id, nama: $('#x-nama', w).value, role: $('#x-role', w).value, sandi: $('#x-sandi', w).value, aktif: baru ? 'Ya' : ($('#x-aktif', w).checked ? 'Ya' : 'Tidak') }).then(function () { tutup(); A.toast('Pengguna disimpan.'); muat(); }, function (e) { A.toast(e.fields ? Object.keys(e.fields).map(function (k) { return e.fields[k]; })[0] : A.pesanGalat(e), 'bad'); }); return false; } }] });
        }
        $('#u-baru').onclick = function () { dialog(null); };
        $$('[data-u]', ctx.el).forEach(function (b) { b.onclick = function () { dialog(r.rows.filter(function (x) { return x.id === b.getAttribute('data-u'); })[0]); }; });
      }, ctx.galat);
    }
    muat();
  }
})();
