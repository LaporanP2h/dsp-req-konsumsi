PERBAIKAN INFRA DAN PROJECT
- Apps Script FORM_MAP sekarang menulis pengajuan ke tab spreadsheet gabungan INFRA DAN PROJECT (bukan tab INFRA dan PROJECT yang tidak ada).
- 16 jabatan form dipetakan berurutan ke baris 7-22 di tab tersebut. Baris 22 disediakan untuk OFFICER PROJECT yang ada di master form tetapi sebelumnya belum ada di sheet.
- Departemen lain tidak diubah.
PENTING: setelah upload ZIP ke GitHub, Code.gs perlu di-deploy sebagai versi baru di Google Apps Script (Manage deployments > Edit > New version), karena Vercel hanya menyajikan frontend dan pengiriman spreadsheet dijalankan Apps Script.
