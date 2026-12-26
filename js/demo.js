/* demo.js — MODE DEMO: meniru backend dengan data contoh agar tampilan bisa dicoba tanpa Apps Script. Tidak dimuat bila GAS_API_URL sudah diisi. */
(function () {
  'use strict';
  var P = window.PPDB;
  function simpan() { try { return JSON.parse(sessionStorage.getItem('demo_pendaftar') || '[]'); } catch (e) { return []; } }
  function waNorm(v) { var d = String(v || '').replace(/\D/g, ''); if (d.indexOf('62') === 0) d = '0' + d.slice(2); else if (d.charAt(0) === '8') d = '0' + d; return d; }
  function tunda(fn, ms) { return new Promise(function (ok, no) { setTimeout(function () { try { ok(fn()); } catch (e) { no(e); } }, ms || 140); }); }
  function jawab(q) {
    var d = window.DEMO_DATA, t = String(q).toLowerCase(), cari = [['syarat', 'Berkas yang dibutuhkan: ' + d.persyaratan.join('; ') + '.'], ['jadwal', 'Jadwal PPDB: ' + d.jadwal.map(function (j) { return j.tahap + ' (' + j.mulai + ' – ' + j.selesai + ')'; }).join('; ') + '.'], ['jurusan', 'Jurusan: ' + d.jurusan.map(function (j) { return j.nama; }).join(', ') + '.']];
    for (var i = 0; i < d.faq.length; i++) { var w = d.faq[i].tanya.toLowerCase().split(/\W+/).filter(function (x) { return x.length > 4; }); if (w.some(function (x) { return t.indexOf(x) >= 0; })) return d.faq[i].jawab; }
    for (var j = 0; j < cari.length; j++) if (t.indexOf(cari[j][0]) >= 0) return cari[j][1];
    return 'Ini mode demo, jawaban asisten AI belum aktif. Hubungi panitia via WhatsApp +' + d.set.wa + ' untuk bantuan.';
  }
  P.Demo = {
    panggil: function (a, p) {
      if (a === 'publik.data') return tunda(function () { return JSON.parse(JSON.stringify(window.DEMO_DATA)); }, 220);
      if (a === 'cs.tanya') return tunda(function () { return { jawab: jawab(p.pesan), sumber: 'dasar' }; }, 600);
      if (a === 'ppdb.daftar') return tunda(function () {
        var l = simpan(), no = 'PPDB-2027-' + ('000' + (l.length + 1)).slice(-4), j = window.DEMO_DATA.jurusan.filter(function (x) { return x.id === p.jurusan1; })[0];
        var r = { nomor: no, nama: p.nama, jurusan: j ? j.nama : '-', status: 'Baru', tanggal: new Date().toISOString().slice(0, 10), hp: waNorm(p.hp) }; l.push(r); sessionStorage.setItem('demo_pendaftar', JSON.stringify(l));
        return { nomor: no, nama: p.nama, jurusan: r.jurusan, status: 'Baru', tanggal: r.tanggal, ulang: false };
      }, 900);
      if (a === 'kontak.daftar' || a === 'kontak.berhenti') return tunda(function () { return { ok: true }; }, 500);
      if (a === 'ppdb.status') return tunda(function () {
        var r = simpan().filter(function (x) { return x.nomor === String(p.nomor).toUpperCase() && x.hp === waNorm(p.hp); })[0];
        if (!r && String(p.nomor).toUpperCase() === 'PPDB-2027-0001' && waNorm(p.hp) === '081234567890') r = { nomor: 'PPDB-2027-0001', nama: 'Siti Aisyah Putri (contoh)', jurusan: 'Asisten Keperawatan', status: 'Terverifikasi', tanggal: '2027-01-20', catatan: 'Berkas lengkap. Silakan ikuti tes kesehatan hari Sabtu.' };
        if (!r) throw new P.ApiError('NOT_FOUND', 'Data pendaftaran tidak ditemukan. (Mode demo: coba nomor PPDB-2027-0001 dan WhatsApp 081234567890, atau daftar dulu.)');
        return { nomor: r.nomor, nama: r.nama, jurusan: r.jurusan, status: r.status, tanggal: r.tanggal, catatan: r.catatan || '', riwayat: [{ status: 'Baru', waktu: r.tanggal + ' 09:00', ket: 'Formulir diterima' }].concat(r.status !== 'Baru' ? [{ status: r.status, waktu: r.tanggal + ' 14:30', ket: 'Diperbarui panitia' }] : []) };
      }, 500);
      return Promise.reject(new P.ApiError('NOT_FOUND', 'Aksi tidak dikenal.'));
    }
  };
})();
