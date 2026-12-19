DSP REQUEST KONSUMSI — AUTO ARSIP PDF GOOGLE DRIVE

Penyimpanan otomatis:
1. Frontend app.js membentuk PDF setelah pengajuan dikirim.
2. app.js mengirim PDF Base64 ke Apps Script dengan action=archivePdf.
3. Code.gs memakai DriveApp (tidak perlu mengaktifkan Google Drive API Advanced).
4. Apps Script membuat folder "DSP REQUEST KONSUMSI - ARSIP PDF", subfolder per form/departemen, file PDF, lalu menambahkan indeks ke sheet "ARSIP_PDF_PENGAJUAN".
5. Dashboard mengambil indeks melalui action=listPdfArchives dan menampilkan arsip.

PENTING:
- Pastikan GOOGLE_SCRIPT_URL di app.js menunjuk deployment Apps Script yang terbaru.
- Paste Code.gs dari ZIP ke Apps Script, Save, lalu Deploy > Manage deployments > Edit > New version > Deploy.
- Pada eksekusi pertama, Apps Script mungkin meminta otorisasi akses Spreadsheet dan Drive. Jalankan/authorize dari akun pemilik script.
- Deploy frontend ke Vercel/GitHub setelah memastikan app.js menggunakan URL deployment yang benar.
- Browser memakai fetch mode no-cors untuk kompatibilitas lintas domain; browser tidak dapat membaca respons POST. Karena itu lakukan pengujian: kirim satu pengajuan, lalu cek folder Drive dan sheet ARSIP_PDF_PENGAJUAN.
- Arsip dibuat setiap kali PDF disiapkan setelah submit. Revisi dapat menghasilkan file PDF arsip versi baru; file sebelumnya tidak dihapus.
