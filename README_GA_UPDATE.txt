DSP REQUEST KONSUMSI — UPDATE DATABASE & TANGGAL KONSUMSI

PERUBAHAN FRONTEND
- Label tanggal formulir menjadi “Untuk Konsumsi Tanggal”.
- Pengguna memilih tanggal konsumsi; tanggal input tidak ditampilkan pada form.
- Pembatasan frontend untuk Desember 2026 dihapus.

PERUBAHAN BACKEND (Code.gs)
Pada pengajuan pertama setelah backend versi ini dipasang, Apps Script otomatis membuat dua sheet baru jika belum ada:
1. DATABASE_PENGAJUAN: rincian per jabatan dan waktu makan, memisahkan Kotak dan Bungkus, menyimpan tanggal konsumsi, waktu input otomatis, form/departemen, kelompok vendor, dan nama pengaju.
2. REKAP_VENDOR: rekap per tanggal konsumsi, kelompok vendor, dan waktu makan; termasuk baris KESELURUHAN.

Kelompok vendor:
- OPERATIONAL = OPERATIONAL + FIXED PLANT
- PROJECT & INFRA = MOBILE PLANT + GA + HR + SHE + LOGISTIK + seluruh form INFRA DAN PROJECT
- POWER PLANT = POWER PLANT
- DREDGING = DREDGING (form Dredging perlu ditambahkan pada tahap integrasi form khusus)

KOMPATIBILITAS
- Sheet lama tidak dihapus.
- Untuk Desember 2026, backend tetap menulis matriks lama agar dashboard V19 lama tidak langsung rusak.
- Untuk tanggal selain Desember 2026, data tetap masuk ke database baru; matriks lama tidak disentuh.
- Endpoint Apps Script pada app.js dan ga-dashboard.js dipertahankan dari ZIP sumber.

LANGKAH PEMASANGAN
1. Backup Code.gs yang sedang aktif.
2. Buka proyek Apps Script yang saat ini dipakai spreadsheet Request Konsumsi.
3. Ganti isi Code.gs dengan Code.gs dari paket ini, simpan.
4. Deploy > Manage deployments > Edit deployment Web App yang sedang dipakai > New version > Deploy. Jangan buat deployment baru. Pertahankan URL Web App yang sama.
5. Upload file frontend paket ini ke root GitHub, replace file yang sama, lalu tunggu Vercel selesai deploy.
6. Kirim satu pengajuan uji untuk tanggal konsumsi yang dipilih.
7. Periksa spreadsheet: DATABASE_PENGAJUAN dan REKAP_VENDOR harus otomatis muncul.

CATATAN PENTING
- Jangan menghapus sheet lama atau mengubah SPREADSHEET_ID/API_TOKEN/URL deployment.
- Pengajuan dari DREDGING belum tersedia di master.json pada ZIP sumber ini. Kelompok DREDGING sudah disiapkan di backend, tetapi form Dredging akan ditambahkan pada tahap berikutnya.
- Browser versi sumber menggunakan fetch no-cors; verifikasi penyimpanan dengan memeriksa Google Sheets.
