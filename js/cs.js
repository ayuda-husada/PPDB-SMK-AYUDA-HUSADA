/* cs.js — widget Asisten CS (chat): menjawab dari info landing page + pengetahuan manual lewat AI di backend. */
(function () {
  'use strict';
  var P = window.PPDB, esc = P.esc, ik = P.ik, $ = P.$;
  var KEY = 'ppdb_cs_v1', S = { msgs: [], sibuk: false, siap: false, sid: '' };
  try { S.sid = localStorage.getItem('ppdb_sid') || ''; if (!S.sid) { S.sid = 's' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); localStorage.setItem('ppdb_sid', S.sid); } S.msgs = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { S.sid = S.sid || 'anon'; }
  function simpan() { try { sessionStorage.setItem(KEY, JSON.stringify(S.msgs.slice(-24))); } catch (e) { } }
  function fmt(t) {
    var h = esc(t).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(https?:\/\/[^\s<]+[^\s<.,)])/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>').replace(/(^|\s)\+(62\d{8,13})/g, '$1<a href="https://wa.me/$2" target="_blank" rel="noopener noreferrer">+$2</a>').replace(/^\s*[-•]\s+/gm, '• ').replace(/\n/g, '<br>');
    return h;
  }
  function gelembung(m) { return '<div class="gelembung ' + (m.r === 'user' ? 'user' : 'bot') + '">' + fmt(m.t) + '</div>'; }
  function gulir() { var l = $('#cs-list'); if (l) l.scrollTop = l.scrollHeight; }
  function render() {
    var d = P.d, nama = d.set.cs_nama || 'Asisten';
    var l = $('#cs-list'); if (!l) return;
    var sapa = { r: 'bot', t: 'Halo! Saya ' + nama + ', asisten virtual PPDB ' + d.set.nama_sekolah + '. Silakan tanya soal syarat, jadwal, jurusan, atau cara mendaftar. 😊' };
    l.innerHTML = [sapa].concat(S.msgs).map(gelembung).join('');
    var sar = $('#cs-saran'); if (sar) { var q = (d.faq || []).slice(0, 2).map(function (f) { return f.tanya; }).concat(['Apa saja syarat pendaftaran?', 'Kapan jadwal PPDB?']).slice(0, 4); sar.innerHTML = S.msgs.length ? '' : q.map(function (x) { return '<button type="button" data-act="cs-saran">' + esc(x) + '</button>'; }).join(''); }
    gulir();
  }
  function bangun() {
    if (S.siap) return; S.siap = true; var d = P.d, nama = d.set.cs_nama || 'Asisten';
    var el = document.createElement('section'); el.className = 'cs'; el.id = 'cs'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Chat dengan ' + nama);
    el.innerHTML = '<header><span class="av">' + ik('chat') + '</span><div><b>' + esc(nama) + '</b><small>Asisten virtual PPDB • membalas otomatis</small></div><button type="button" data-act="cs-tutup" aria-label="Tutup chat">' + ik('x') + '</button></header><div class="pesan-list" id="cs-list" aria-live="polite"></div><div class="saran" id="cs-saran"></div>' +
      '<form id="cs-form" autocomplete="off"><input id="cs-input" maxlength="400" placeholder="Tulis pertanyaan Anda…" aria-label="Pertanyaan Anda"><button type="submit" aria-label="Kirim">' + ik('kirim') + '</button></form><div class="kaki">Jawaban AI bisa keliru. Untuk hal penting, hubungi panitia' + (d.set.wa ? ' via <a href="' + esc(P.waUrl('Halo panitia PPDB')) + '" target="_blank" rel="noopener noreferrer">WhatsApp</a>' : '') + '.</div>';
    document.body.appendChild(el); $('#cs-form').addEventListener('submit', function (e) { e.preventDefault(); kirim($('#cs-input').value); }); render();
  }
  function kirim(teks) {
    teks = String(teks || '').trim().slice(0, 400); if (!teks || S.sibuk) return;
    var inp = $('#cs-input'); if (inp) inp.value = '';
    var riw = S.msgs.slice(-4).map(function (m) { return { r: m.r, t: m.t.slice(0, 300) }; });
    S.msgs.push({ r: 'user', t: teks }); S.sibuk = true; simpan(); render();
    var l = $('#cs-list'); l.insertAdjacentHTML('beforeend', '<div class="gelembung bot" id="cs-ketik"><span class="ketik"><i></i><i></i><i></i></span></div>'); gulir();
    P.API.panggil('cs.tanya', { pesan: teks, sid: S.sid, riwayat: riw }, { diam: true }).then(function (r) { return r.jawab; }, function (er) {
      return er.code === 'RATE_LIMIT' ? er.message : 'Maaf, saya sedang sulit terhubung.' + (P.d.set.wa ? ' Silakan hubungi panitia via WhatsApp +' + P.d.set.wa + '.' : ' Silakan coba lagi.');
    }).then(function (j) { S.sibuk = false; S.msgs.push({ r: 'bot', t: j }); simpan(); render(); var i = $('#cs-input'); if (i && $('#cs').classList.contains('on')) i.focus(); });
  }
  P.aksi['cs-buka'] = function () { bangun(); var el = $('#cs'); el.classList.add('on'); $('#fab-cs').hidden = true; var w = $('#fab-wa'); if (w) w.style.visibility = 'hidden'; setTimeout(function () { var i = $('#cs-input'); if (i) i.focus(); gulir(); }, 60); };
  P.aksi['cs-tutup'] = function () { var el = $('#cs'); if (el) el.classList.remove('on'); var f = $('#fab-cs'); if (f && P.d && P.d.set.cs_ai) f.hidden = false; var w = $('#fab-wa'); if (w) w.style.visibility = ''; if (f) f.focus(); };
  P.aksi['cs-saran'] = function (el) { kirim(el.textContent); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#cs') && $('#cs').classList.contains('on')) P.aksi['cs-tutup'](); });
  P.hooks.push(function (d) { var f = $('#fab-cs'); if (!f) return; var buka = $('#cs') && $('#cs').classList.contains('on'); f.hidden = !d.set.cs_ai || buka; if (S.siap) { var h = $('.cs header b'); if (h) h.textContent = d.set.cs_nama; } });
})();
