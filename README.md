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

## Salin langsung ke Excel (V9)
- Tombol **Salin ke Excel** menyalin blok TSV 13 baris × 4 kolom untuk sheet GA.
- Susunan kolom: Pagi, Siang, Sore, Shift 2; setiap nilai adalah Kotak + Bungkus.
- Pada workbook `Rekap Konsumsi.xlsx` yang diberikan, jabatan GA berada pada baris 7–19 dan tanggal November 2026 dimulai dari kolom E (P/S/M/L berulang).
- Aplikasi menampilkan sel awal yang harus diklik sebelum Paste. Contoh: tanggal 1 November 2026 → `GA!E7`; tanggal 2 → `GA!I7`.
- Fitur ini saat ini hanya untuk sheet GA pada workbook yang diperiksa. Formulir departemen lain belum memiliki sheet pemetaan dalam workbook tersebut.
- Clipboard memerlukan browser yang mendukung Clipboard API dan akses HTTPS.


## Rekap Excel — Desember 2026 (V10)
- Pilih tanggal pada bulan Desember 2026.
- Tombol salin menyesuaikan formulir dan sheet workbook.
- Tempel mulai baris 7 pada kolom tanggal yang ditampilkan aplikasi.
- Empat kolom berurutan adalah Pagi (P), Siang (S), Sore (M), Shift 2 (L).
- Setiap nilai merupakan jumlah Kotak + Bungkus.
- INFRA & PROJECT utama dan LORI memiliki tombol salin terpisah untuk sheet INFRA dan PROJECT.
- RIWANG dan TABRU hanya menyalin bagian INFRA; tidak ada sheet PROJECT RIWANG/TABRU.
- Baris total tidak ditimpa.
Workbook pasangannya: `Rekap_Konsumsi_DSP_DESEMBER_2026.xlsx`.


## Catatan revisi
Fitur **Salin ke Excel hanya untuk formulir GA**. Formulir departemen lain tetap dapat digunakan untuk membuat/mengunduh PDF, tetapi tidak menampilkan tombol salin Excel.


## V12 — Integrasi Google Spreadsheet
- Tombol `Kirim ke Spreadsheet` mengirim data formulir ke Apps Script Web App yang dikonfigurasi.
- Target tab mengikuti pemetaan departemen/lokasi pada Apps Script.
- Pengiriman browser menggunakan mode no-cors; browser tidak dapat membaca balasan server. Setelah mengirim, periksa tab tujuan untuk konfirmasi.
- Versi endpoint ini disiapkan untuk workbook periode Desember 2026.
- Pastikan Apps Script memiliki fungsi doPost yang menerima payload `{token, formId, date, author, roles}` dan mapping jabatan sesuai tab workbook.


## V13 — Kirim pengajuan + siapkan PDF WhatsApp
- Tombol utama bernama `Kirim Pengajuan`.
- Mengirim data ke Apps Script Web App, lalu membuat PDF berdasarkan template asli.
- Pada perangkat yang mendukung berbagi file, menu berbagi sistem dibuka agar pengguna memilih WhatsApp lalu kontak/grup tujuan.
- Pada perangkat tanpa dukungan berbagi file, PDF diunduh dan WhatsApp dibuka dengan teks; pengguna harus melampirkan PDF secara manual.
- Pengguna tetap harus menekan tombol Kirim di WhatsApp. Pengiriman otomatis penuh memerlukan WhatsApp Business Platform/API dan konfigurasi nomor penerima.
- Karena fetch Apps Script menggunakan mode no-cors, tampilan browser tidak dapat membaca konfirmasi server. Pastikan data benar-benar masuk di sheet sebelum dipakai operasional.


## V14 — Perbaikan tombol dan alur dua tahap
- Memperbaiki init yang sebelumnya memanggil renderExcelCopyActions meskipun panel Excel telah dihapus. Kesalahan tersebut menghentikan inisialisasi dan membuat tombol/tanda tangan tidak aktif.
- Tombol pertama: `Kirim Pengajuan` mengirim payload ke Apps Script dan membuat PDF dari template asli.
- Setelah PDF berhasil dibuat, tombol kedua `Kirim PDF via WhatsApp` ditampilkan.
- Tombol WhatsApp membuka pemilih berbagi file; pengguna memilih kontak/grup dan menekan Kirim.
- Uji dulu satu pengajuan dengan data dummy. Karena POST menggunakan no-cors, pastikan tab spreadsheet benar-benar berubah.


## V18 — Integrasi Spreadsheet terbaru + tanda tangan tempel/kamera
- URL Apps Script diperbarui ke deployment terbaru yang diberikan pengguna.
- Alur utama tetap: `Ajukan` mengirim payload ke Apps Script dan membuat PDF; setelah selesai tombol utama berubah menjadi tombol berbagi PDF ke WhatsApp.
- Tanda tangan pengaju dan penerima mendukung gambar dari clipboard (Tempel / Pilih Foto), pemilihan file, dan kamera perangkat.
- Pemrosesan gambar di browser menghapus latar putih/terang secara otomatis, memotong area kosong, lalu menempatkan tanda tangan pada kanvas transparan. Hasil perlu dicek jika foto memiliki bayangan kuat, kertas berwarna, atau tinta sangat tipis.
- Pengguna tetap harus memeriksa tab tujuan Spreadsheet setelah pengajuan karena browser memakai `no-cors` dan tidak dapat membaca respons server.
- Untuk deploy, ekstrak ZIP dan unggah seluruh isi folder ke root repository GitHub, lalu tunggu Vercel selesai.
