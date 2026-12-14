# DSP Request Konsumsi — Update Database & Tanggal Konsumsi

Paket ini memperbarui formulir dan backend V19 tanpa menghapus spreadsheet atau sheet lama.

- Label tanggal menjadi **Untuk Konsumsi Tanggal**.
- Pilihan tanggal pengguna menjadi tanggal konsumsi yang dipakai untuk rekap.
- Backend menambahkan `DATABASE_PENGAJUAN` dan `REKAP_VENDOR` secara otomatis saat pengajuan pertama diterima.
- Kotak dan Bungkus disimpan terpisah untuk Pagi, Siang, Malam, dan Shift 2.
- Kelompok vendor: Operational, Project & Infra, Power Plant, Dredging, dan Keseluruhan.

Baca `README_GA_UPDATE.txt` sebelum memasang. Khususnya, update Code.gs pada deployment Web App yang sedang digunakan dengan **Edit > New version**, jangan membuat deployment baru dan jangan mengganti URL.
