FIX REVISI ORDER — PENTING

Frontend tetap memakai desain dan formulir yang ada. Perbaikan ini menegaskan pola REPLACE:
- Order tanggal + departemen yang sama direvisi dengan menimpa angka sebelumnya.
- Contoh: order awal 6, revisi menjadi 2 -> spreadsheet menampilkan 2, bukan 8.
- Slot 4 periode makan dibersihkan dulu, lalu ditulis sesuai nilai form terbaru; item yang dihapus dari revisi kembali menjadi 0/kosong.

WAJIB UPDATE APPS SCRIPT LIVE:
1. Buka Google Apps Script yang terhubung ke spreadsheet.
2. Ganti isi Code.gs dengan Code.gs di ZIP ini.
3. Simpan.
4. Deploy > Manage deployments > pilih deployment Web App > Edit (ikon pensil).
5. Pada Version pilih New version, lalu Deploy.
6. Pastikan URL Web App tetap sama dengan GOOGLE_SCRIPT_URL di app.js.
7. Tes: input 6 pada jabatan dan tanggal tertentu, submit; revisi menjadi 2, submit ulang. Spreadsheet harus menjadi 2.

Jika hanya ZIP frontend yang di-upload ke Vercel tanpa menerbitkan New version Apps Script, perilaku backend lama tetap berjalan dan angka bisa terus bertambah.
