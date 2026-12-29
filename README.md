# LingoNest

Aplikasi Next.js, TypeScript, Tailwind CSS dan shadcn/ui. Gunakan Node.js 22 dan jalankan perintah di folder proyek.

- Instal dependensi dengan `npm ci --legacy-peer-deps`.
- Di Windows dengan Windows PowerShell dan PostgreSQL 18, jalankan `npm run db:start`. Pada instalasi baru tanpa .env, skrip membuat klaster khusus di %LOCALAPPDATA%\LingoNest\postgres18 pada 127.0.0.1:55438 dan membuat .env. Simpan .env dan admin.secret secara privat.
- Jalankan `npx prisma generate` dan `npm run db:deploy` pada instalasi pertama dan setelah perubahan skema.
- Untuk pengembangan jalankan `npm run dev`. Untuk melihat data jalankan `npm run studio` di terminal lain dan buka [Prisma Studio](http://127.0.0.1:5555).
- Kedua perintah otomatis menjalankan `db:start` sebelum membuka layanan. PostgreSQL yang sudah aktif tetap digunakan. Ctrl+C menghentikan layanan di terminal tersebut. Setelah keduanya selesai, gunakan `npm run db:stop` jika ingin menghentikan PostgreSQL.
- Untuk produksi lokal jalankan `npm run build` lalu `npm start`.
- Jika Git Bash bermasalah dalam PowerShell, jalankan `$env:npm_config_script_shell=$env:ComSpec` terlebih dahulu.

Buka [LingoNest](http://127.0.0.1:3078). Gunakan alamat yang sama dengan AUTH_URL. Setelah komputer menyala kembali jalankan `npm run db:start` lalu `npm start` jika sudah pernah melakukan build. Untuk menghentikan server tekan Ctrl+C lalu jalankan `npm run db:stop`. Klaster ini terpisah dari layanan PostgreSQL lain.

## Akun dan penyimpanan

Pilih **Masuk → Belum punya akun? Daftar**. Gunakan email dan kata sandi 10–128 karakter. Autentikasi memakai Auth.js Credentials dengan sesi JWT. Akun dan progres tersedia di database lokal. Belum ada verifikasi email atau pemulihan kata sandi. Login wajib sebelum membuka materi dan simulasi. Data tamu lama dapat disalin setelah masuk. Impor JSON atau salin progres tamu hanya jika ingin mengganti isi akun. Jika ada konflik versi, ekspor cadangan sebelum memuat ulang.

Untuk database PostgreSQL lain, atur DATABASE_URL, AUTH_SECRET acak dan AUTH_URL di .env lalu jalankan migrasi, tanpa skrip klaster lokal.

## Pindah dari HTML

Buka ulang index.html lama di browser dan profil yang digunakan sebelumnya. Pilih **Ekspor progres ke aplikasi baru**. Buka aplikasi baru, pilih **Progres → Impor progres** dan pilih lingonest.json. Impor mengganti data di aplikasi baru. Timer aktif tetap mengikuti tenggat aslinya.

## Pengujian

Jalankan `npm run test:stats` untuk memeriksa grafik, arsip jawaban, analisis, serta penyimpanan percobaan baru dengan akun uji. Menu Progres mengambil riwayat dari kolom JSON Progress.snapshot milik akun. Setiap simulasi selesai disimpan sebagai waktu selesai dan 140 pilihan jawaban. Impor menggabungkan riwayat, mengabaikan duplikat dengan waktu dan jawaban identik. Hasil lama tanpa waktu ditandai sebagai tanggal tidak tercatat. Pertahankan urutan soal dan pilihan agar pembahasan historis tetap sesuai.

Jalankan `npm run test:accounts` pada server lokal 3078 untuk pengujian dua akun sementara. Tes membuat dan membersihkan akun uji acak di database lokal.

Jalankan `npm run check` untuk pemeriksaan TypeScript. Dengan server lokal aktif dan Edge terpasang, jalankan `npm test`. Tes memakai profil sementara. Set TEST_URL jika port berbeda.

## Isi proyek

- app/page.tsx memeriksa sesi. app/home.tsx menangani beranda, navigasi, program, ulasan dan penyimpanan browser.
- components/practice.tsx memuat pelajaran dan kuis.
- components/exam.tsx memuat simulasi dan pembahasan.
- lib/learn.ts menangani waktu, audio dan estimasi skor.
- lib/content.json memuat materi dan soal. Pertahankan urutan indeks untuk menjaga kecocokan progres.
- index.html hanya menyediakan ekspor data lama dan tautan masuk.

Suara bergantung pada Speech Synthesis browser. Estimasi latihan mengikuti tabel latihan ETS dan belum dikalibrasi untuk paket soal ini.

