# DSP Request Konsumsi V1

## Cara menjalankan
- Upload seluruh isi folder ini ke root repository GitHub/Vercel.
- Buka URL deployment.
- Pilih departemen/formulir, lokasi, isi nama pengaju dan jumlah per jabatan.
- Simpan pengajuan; arsip demo tersimpan di localStorage browser/perangkat tersebut.
- Tombol Cetak / Simpan PDF membuka dialog print browser. Pilih Save as PDF.
- Tanda tangan manual: kosongkan canvas, cetak PDF, tanda tangan kertas. Tanda tangan layar: bubuhkan di area canvas sebelum cetak.

## PENTING - status versi ini
Ini adalah prototype frontend untuk uji alur dan format. Belum ada database server, login/otorisasi, sinkronisasi antarperangkat, backup terpusat, audit log server, atau tanda tangan elektronik tersertifikasi. localStorage hanya menyimpan data pada browser/perangkat yang digunakan dan dapat hilang jika data browser dihapus. Jangan gunakan sebagai arsip audit resmi/produksi sebelum backend terpusat dan kontrol akses disiapkan.

## Catatan sumber
Master jabatan diambil dari 12 PDF sumber yang dilampirkan. Empat varian Infrastruktur & Project (SEI DUA/HO, RIWANG, TABRU, LORI) dipertahankan terpisah. Label lokasi dalam PDF bervariasi; daftar lokasi di prototype masih perlu divalidasi final dengan GA sebelum produksi.
