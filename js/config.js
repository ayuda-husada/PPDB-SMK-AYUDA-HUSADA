/* Konfigurasi frontend — satu-satunya berkas yang perlu Anda ubah setelah deploy backend. */
window.CONFIG = {
  // Tempel URL Web App Apps Script (berakhiran /exec) di bawah ini.
  // Selama masih berisi tulisan "GANTI", situs berjalan dalam MODE DEMO (data contoh, tanpa server).
  GAS_API_URL: 'GANTI_DENGAN_URL_EXEC_GAS_ANDA',
  TANPA_SW: false   // true = nonaktifkan service worker (PWA) saat pengembangan
};
