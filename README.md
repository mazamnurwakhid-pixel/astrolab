# AstroLab Virtual

Lab virtual Fisika & Astronomi untuk SMA dengan akun **guru** dan **siswa**.
Stack: Vite (vanilla JS) + Firebase Auth + Firestore, deploy ke Vercel.

**Guru**: buat room (kode + QR), impor siswa dari Excel, mulai/akhiri mode fokus, pantau siswa real-time (status online, modul, skor, benar/salah, pelanggaran, tag), ekspor CSV.
**Siswa**: login dengan NIS, masuk room lewat kode/QR, belajar dan mengerjakan soal. Mode fokus hanya aktif jika guru memulainya.

## Langkah 1 - Siapkan Firebase
1. Buka https://console.firebase.google.com, klik **Add project**, beri nama (mis. `astrolab-virtual`). Google Analytics boleh dimatikan.
2. **Build > Authentication > Get started > Sign-in method > Email/Password > Enable > Save**.
3. **Build > Firestore Database > Create database**, pilih lokasi `asia-southeast2 (Jakarta)`, mode **production**.
4. Tab **Rules**: hapus isinya, tempel seluruh isi file `firestore.rules`, klik **Publish**.
5. **Project settings (ikon roda gigi) > Your apps > ikon Web `</>`**, daftarkan app, lalu salin nilai `apiKey`, `authDomain`, `projectId`, `appId`.

## Langkah 2 - Buat akun guru (sekali saja)
1. **Authentication > Users > Add user**: isi email dan password guru. Salin **User UID** akun tersebut.
2. **Firestore Database > Start collection** dengan ID `users`. Document ID = UID tadi, tambahkan field:
   - `role` (string) = `teacher`
   - `name` (string) = nama guru
3. Untuk guru lain, ulangi langkah ini.

## Langkah 3 - Jalankan lokal
```bash
cp .env.example .env     # isi 4 nilai dari Langkah 1.5
npm install
npm run dev              # buka http://localhost:5173
```

## Langkah 4 - Deploy ke Vercel
1. Push folder ini ke GitHub (`git init && git add . && git commit -m "init"`, lalu push ke repo baru).
2. https://vercel.com/new, import repo. Framework otomatis terdeteksi **Vite**.
3. Di **Environment Variables**, isi 4 variabel `VITE_FIREBASE_*` yang sama dengan `.env`. Klik **Deploy**.
4. Kembali ke Firebase: **Authentication > Settings > Authorized domains > Add domain**, masukkan domain Vercel (mis. `astrolab.vercel.app`). Tanpa ini login ditolak.

## Cara pakai
1. Guru login (email + password) > tab **Siswa** > unduh template Excel > isi `Nama, NIS, Password` > unggah. Password minimal 6 karakter; jika kosong dipakai NIS.
2. Tab **Room** > buat room > tampilkan QR/kode ke kelas.
3. Siswa login dengan NIS + password, lalu masukkan kode atau scan QR (tautan `/?room=KODE`).
4. Guru menekan **Mulai mode fokus** (durasi + jumlah soal). Siswa mengetuk **Mulai sekarang** (diperlukan browser untuk layar penuh). Guru bisa **Akhiri** kapan saja.

## Tag pelanggaran
Aman (0), Peringatan (1-2), Pelanggaran berat (3 atau lebih), ditambah rincian: Pindah tab, Keluar layar penuh, Fokus hilang, Salin/tempel, Pintasan. Pelanggaran dihitung per sesi fokus.

## Struktur
```
index.html            kerangka halaman + markup lab
src/main.js           routing berdasarkan role
src/login.js          halaman login
src/teacher.js        dashboard guru
src/student.js        alur siswa + sinkron ke Firestore
src/lab.js            simulasi asli + hook (Lab.emit/Lab.on)
src/firebase.js       konfigurasi Firebase
firestore.rules       aturan keamanan
```

## Batasan
- Skor dihitung di browser siswa, jadi bisa dimanipulasi siswa yang paham devtools. Untuk ujian bernilai tinggi, pindahkan penilaian ke Cloud Functions.
- Belum ada hapus akun siswa dan riwayat sesi lama (data pelanggaran direset tiap sesi fokus baru).
- Pelanggaran hanya bisa dideteksi di sisi browser; ini pencegah, bukan pengawasan mutlak.
