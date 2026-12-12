# DSP Request Konsumsi V2 — PDF Template Asli

## Isi
- Form mobile-first untuk 12 template PDF departemen.
- Empat variasi PDF INFRA & PROJECT dipisahkan.
- Data angka dan tanda tangan digital ditempatkan di atas PDF asli yang dipilih.
- Hasil diunduh sebagai PDF; tidak menggunakan layout cetak HTML.

## Cara deploy
Upload seluruh isi folder ke root repository GitHub yang sudah terhubung ke Vercel. Redeploy.

## Catatan penting
- Pembuatan PDF menggunakan pdf-lib dari CDN, sehingga saat membuat PDF diperlukan koneksi internet.
- Posisi isian PDF merupakan pemetaan koordinat awal dan wajib diuji/kalibrasi dengan hasil cetak sebelum dipakai operasional.
- Versi ini masih frontend: belum ada login, database terpusat, penyimpanan arsip server, nomor dokumen server, audit log, backup, atau sinkronisasi antarperangkat.
- Tanda tangan layar adalah gambar tanda tangan, bukan tanda tangan elektronik tersertifikasi.
- Jangan gunakan sebagai arsip audit resmi sampai pengujian layout dan backend audit selesai.
