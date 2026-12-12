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


## V5 — penyempurnaan tanggal dan tanda tangan
- Tanggal ditampilkan dalam bahasa Indonesia dengan nama hari, contoh: Minggu, 22 November 2026, di atas label "Dibuat oleh,".
- Tanggal numerik pada bagian kepala formulir tetap dipertahankan.
- Tanda tangan dipotong dari area transparan canvas dan dibatasi ke kotak kecil agar tidak melebar.
- Posisi baris total digeser sedikit ke bawah berdasarkan hasil uji visual V4.
- Wajib uji hasil PDF di semua template sebelum pemakaian operasional/audit.


## V6 — koreksi berdasarkan bukti PDF hasil HP
- Menghapus tanggal numerik tambahan di header agar tidak ada tanggal ganda.
- Memindahkan tanggal panjang ke atas label "Dibuat oleh," dengan jarak yang cukup.
- Menggeser tanda tangan pengaju ke area di antara label dan nama dalam tanda kurung, lebih kecil dan terpusat.
- Menggeser angka ringkasan: Kotak, Bungkus, dan Total ke baris masing-masing pada template asli; baris pemisah kosong tidak diisi.
- Tetap gunakan PDF asli; wajib uji kembali hasil dari semua formulir.


## V7 — tata letak mobile
- Form input angka memakai dua kolom pada layar HP agar label dan kotak input tidak bertumpuk atau terpotong.
- Empat kolom hanya digunakan pada layar tablet/desktop lebar.
- Ukuran input, jarak antar-kartu, header, tanggal, dan tombol disesuaikan untuk Safari iPhone.
- Menghindari horizontal overflow dan menjaga ukuran sentuh yang nyaman.


## V8 — posisi tanda tangan pengaju
- Tanda tangan pengaju dipindahkan ke area kiri yang ditandai pengguna, tepat di atas nama dalam tanda kurung.
- Ukuran tanda tangan tetap dibatasi agar tidak melebar ke area lain.
- Tanggal, total, template PDF asli, dan tata letak mobile dipertahankan dari V7.
