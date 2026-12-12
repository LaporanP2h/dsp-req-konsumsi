# DSP Request Konsumsi V3

## Perubahan
- Memilih template/formulir (bukan memilih lokasi atau divisi); lokasi/divisi sudah tercetak pada PDF asli.
- Daftar jabatan hanya ditampilkan pada layar. Tidak ditulis ulang ke PDF.
- Input angka ditempatkan sesuai kolom Kotak/Bungkus dan waktu makan.
- Baris total: Kotak hanya pada kolom Kotak, Bungkus hanya pada kolom Bungkus, Total menghitung gabungan satu kali per waktu makan.
- Nama pengaju dan penerima dimasukkan ke dalam tanda kurung yang sudah tersedia pada PDF sumber.
- Tombol Buat PDF, Unduh PDF, dan Bagikan PDF. Pada HP yang mendukung Web Share API, pilih WhatsApp pada menu berbagi. Jika tidak, PDF diunduh dan dilampirkan manual di WhatsApp.

## Deployment
Upload semua isi folder ini ke root repository GitHub. Seluruh 12 file PDF harus berada sejajar dengan index.html dan app.js. Redeploy di Vercel.

## Batasan penting
- Koordinat teks/tanda tangan adalah pemetaan awal yang harus diverifikasi dengan cetak uji untuk tiap template.
- Berbagi ke WhatsApp bergantung dukungan browser/perangkat; browser tidak dapat memaksa WhatsApp menerima lampiran otomatis.
- Versi ini belum memiliki login, database terpusat, arsip server, nomor dokumen server, audit log, atau backup. Jangan gunakan sebagai arsip audit resmi sebelum backend dan pengujian final selesai.
- Tanda tangan pada layar merupakan gambar tanda tangan, bukan tanda tangan elektronik tersertifikasi.


## V4 visual + signature refinement
- Signature pads on the web form are narrower and centered for easier signing.
- Signature image is cropped to the actual ink and scaled into a compact area in the original PDF.
- The PDF totals are shifted slightly downward to align better with the printed total rows.
- Added restrained blue/pink ambient motion, card entrance, subtle logo float and button sheen.
- Respects prefers-reduced-motion accessibility setting.
