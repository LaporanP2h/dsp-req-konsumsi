FITUR REVISI PENGAJUAN + DASHBOARD ARSIP PDF

FRONTEND
- Tombol Revisi Pengajuan Sebelumnya disembunyikan pada awalnya.
- Tombol akan ditampilkan setelah pengajuan berhasil diproses di browser tersebut.
- Revisi memuat data lokal sebelumnya untuk departemen, tanggal konsumsi, dan nama pengaju yang sama.
- Dashboard & Arsip PDF Departemen menampilkan arsip berdasarkan departemen, dengan pencarian tanggal/nama/file dan urutan terbaru.
- PDF hasil pengajuan dikirim ke Google Drive melalui Apps Script.

GOOGLE APPS SCRIPT WAJIB DIPERBARUI
1. Buka project Apps Script yang terhubung dengan spreadsheet pengajuan.
2. Ganti/update Code.gs menggunakan Code.gs dalam ZIP ini.
3. Save, jalankan fungsi testConnection jika ingin memeriksa koneksi spreadsheet.
4. Deploy > Manage deployments > Edit deployment Web App > pilih New version > Deploy.
5. Pastikan Web App dijalankan sebagai pemilik script dan akses sesuai kebijakan internal DSP. Pada penggunaan pertama, izinkan akses Google Drive dan Spreadsheet.
6. URL Web App harus tetap sama seperti URL yang dipakai app.js. Jika URL deployment berubah, update GOOGLE_SCRIPT_URL di app.js.
7. Upload file frontend ke GitHub dan deploy ulang Vercel.

ARSIP DRIVE
- Script otomatis membuat folder "DSP REQUEST KONSUMSI - ARSIP PDF" di Google Drive pemilik Apps Script.
- Di dalamnya dibuat subfolder per form/departemen.
- Script otomatis membuat sheet indeks "ARSIP_PDF_PENGAJUAN" pada spreadsheet yang sama.
- Arsip revisi disimpan sebagai PDF baru (riwayat versi tidak ditimpa), sehingga bisa dicari kembali.
- File Drive mengikuti izin akses Google Drive pemilik. Pastikan pengguna GA yang perlu membuka PDF mendapat akses folder Drive tersebut.

CATATAN
Browser menggunakan mode no-cors untuk submit Apps Script; UI tidak bisa membaca hasil eksekusi backend secara langsung. Lakukan satu pengajuan tes setelah redeploy, lalu pastikan PDF muncul di folder Drive dan baris indeks di sheet ARSIP_PDF_PENGAJUAN.
Revisi pengajuan yang tersimpan di localStorage masih bergantung pada browser/perangkat awal. Arsip PDF sendiri tersimpan di Drive dan bisa dicari dari perangkat lain.
