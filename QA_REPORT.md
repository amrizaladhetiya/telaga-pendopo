# Laporan Pengujian & Revisi Otomatis (`QA_REPORT.md`)

**Proyek**: TELAGA — Javanese Heritage Series · Template **Pendopo** (v1.0)
**Target Diuji**: Build produksi statis (`npm run build` -> `dist/`, disajikan via `vite preview` pada `http://127.0.0.1:4175/`)
**Lingkungan Pengujian**: Windows 11, Node.js v26.14.0, Google Chrome desktop (`playwright-core` + WebGL ANGLE aktif), FFmpeg 9.1

---

## 1. Ringkasan Hasil Pengujian Akhir (Putaran 3)

| Aspek Verifikasi | Hasil | Catatan Teknis |
| --- | --- | --- |
| Pengecekan Tipe (`tsc -b`) | **Lulus (0 error)** | Strict mode TypeScript aktif |
| Build Produksi (`vite build`) | **Lulus (6,11 detik)** | Total direktori `dist/` 2,97 MB |
| Transfer Awal (390×844) | **1,75 MB** (`1.754.564 B`) | Di bawah target < 3 MB |
| Transfer Penuh Seluruh Situs | **2,90 MB** (`2.903.116 B`) | Jauh di bawah target < 15 MB (9 foto `.webp` lokal + font lokal + JS/CSS) |
| Error Konsol / Page Error | **0 error** | Diverifikasi di seluruh 9 ukuran layar |
| Permintaan Jaringan Gagal (4xx/5xx) | **0 gagal** | Tidak ada 404 audio/font/gambar |
| Gambar Rusak (`naturalWidth === 0`) | **0 rusak** | Seluruh 9 foto `.webp` lokal termuat utuh |
| Scroll Horizontal (`overflow-x`) | **0 px di semua 9 viewport** | Diuji pada posisi sampul & seluruh titik gulir isi |
| Font Lokal (`Cormorant Garamond`, `Jost`) | **Termuat lokal** | Bundel `.woff2` + lisensi SIL OFL di `public/fonts/` |

---

## 2. Matriks Verifikasi Viewport (9 Ukuran Layar)

Seluruh pengujian dijalankan pada build produksi nyata dengan `?to=Amri%20dan%20Keluarga`:

| Viewport | Mode | WebGL Aktif | CTA Sampul Terlihat Utuh | Overflow X (Sampul & Isi) | Error |
| --- | --- | --- | --- | --- | --- |
| `320 × 568` | Mobile (iPhone SE / Android kompak) | Ya | Ya (bawah 521 / 568 px) | 0 px | 0 |
| `360 × 800` | Mobile (Android kelas menengah) | Ya | Ya (bawah 736 / 800 px) | 0 px | 0 |
| `390 × 844` | Mobile (iPhone 13/14) | Ya | Ya (bawah 758 / 844 px) | 0 px | 0 |
| `412 × 915` | Mobile (Pixel / Samsung) | Ya | Ya (bawah 794 / 915 px) | 0 px | 0 |
| `430 × 932` | Mobile besar | Ya | Ya (bawah 802 / 932 px) | 0 px | 0 |
| `667 × 375` | Mobile Lanskap | Ya | Ya (bawah 248 / 375 px) | 0 px | 0 |
| `768 × 1024` | Tablet | Ya | Ya (bawah 848 / 1024 px) | 0 px | 0 |
| `1366 × 768` | Laptop (split-screen 3D kiri) | Ya | Ya (bawah 707 / 768 px) | 0 px | 0 |
| `1920 × 1080` | Desktop Full HD (split-screen) | Ya | Ya (bawah 876 / 1080 px) | 0 px | 0 |

---

## 3. Verifikasi Fungsional & Skenario Tepi

- **Pembukaan Gerbang 3D & Tanpa Clipping**: Diverifikasi lewat tangkapan frame pada `450ms`, `1050ms`, `1750ms`, `2450ms`, `3350ms`, `4450ms`, `5650ms` di desktop & seluler. Kedua daun pintu berayun ke dalam pada engsel sisi luar (`x = ±1,08 m`), kamera baru melewati ambang `z = 0` setelah celah terbuka lebar (`t >= 1,20 s`).
- **Lewati Animasi (`Lewati animasi`)**: Menghentikan timeline GSAP secara bersih dan langsung masuk ke `stage = 'entered'`.
- **Putar Ulang Gerbang (`Gerbang` / `Putar Ulang Gerbang`)**: Mengembalikan gulir ke atas, mereset `doorProgress = 0`, dan menutup gerbang ke `stage = 'sealed'`.
- **Mode Reduced Motion (`prefers-reduced-motion: reduce`)**: Memasuki undangan tanpa gerak kamera panjang dalam `410 ms`.
- **Mode Fallback Non-WebGL (`?fallback=1`)**: Merender `telaga.webp` -> `pendopo-twilight.webp` tanpa `<canvas>` WebGL, tombol *Buka Undangan* dan formulir RSVP berfungsi penuh.
- **Nama Tamu Panjang & Keamanan XSS**: Pengujian dengan `?to=<img src=x onerror=alert(1)> Bapak Prof. Dr. Raden Mas Suryonegoro Kusumo & Keluarga Besar Semarang` menyaring tanda sudut, merender murni sebagai teks biasa (tanpa elemen `<img>` terinjeksi), membatasi panjang rapi dengan elipsis, dan menghasilkan `0 px` overflow.
- **Hitung Mundur Zona Waktu `Asia/Jakarta` & Tautan Acara**: Nilai terukur non-negatif (`203 hari 15 jam 33 menit 24 detik` terhadap waktu pengujian), tautan Google Maps valid, tautan Google Calendar membawa parameter `ctz=Asia/Jakarta` (`Sabtu, 17 Juli 2027`, Akad `08.00–09.00 WIB` & Resepsi `11.00–13.00 WIB`).
- **Galeri & Lightbox Keyboard**: Membuka `1 / 8`, tombol `ArrowRight` memajukan ke `2 / 8`, tombol `Escape` menutup lightbox dan mengembalikan fokus.
- **RSVP & Mode Demo**:
  - Submit kosong memicu pesan validasi inline yang dapat diakses (`role="alert"`).
  - Pilihan *Insya Allah Hadir* menampilkan pemilih jumlah tamu (`1–4 orang`) dan menyiapkan pratinjau draf WhatsApp akurat (`2 orang`).
  - Pilihan *Mohon Maaf Berhalangan* otomatis menyembunyikan input jumlah tamu dan memperbarui draf WhatsApp (`berhalangan hadir`).
  - Tidak ada pengiriman pesan otomatis, tidak ada respons tamu palsu, dan mode demo aktif secara default.
- **Default Opsional**: Bagian hadiah (`gift.enabled = false`) dan elemen `<audio>` tidak dirender secara default.
- **Transisi Senja Penutup (Scene 10)**: Nilai `twilightProgress` mencapai `1.0` saat menggulir ke penutup, meredupkan cahaya langit sore dan menyalakan lentera kuningan hangat.

---

## 4. Temuan Visual & Revisi yang Dilakukan (3 Putaran QA)

### Putaran 1 -> Putaran 2 (7 Perbaikan Besar)
1. **Tumpang-tindih navigasi atas pada desktop `1366×768`**: Label `TELAGA` menyentuh tautan `PENDOPO` dan tombol *Putar Ulang Gerbang* membungkus 2 baris. **Perbaikan**: Sembunyikan sub-label seri pada rentang `1024–1480px`, rapikan jarak tautan, kunci `white-space: nowrap`, dan ringkas label tombol navbar menjadi *Gerbang*.
2. **Stacking context Lightbox di bawah navbar**: Lightbox berada di dalam `<main>` (`z-index: 5`) sehingga tertutup bilah navigasi (`z-index: 25`). **Perbaikan**: Render lightbox lewat `ReactDOM.createPortal(..., document.body)` agar selalu di lapisan teratas (`z-index: 90`).
3. **Kayu jati 3D terlalu gelap di adegan sampul & pendopo**: Tekstur jati dan pencahayaan *golden hour* terlalu rendah sehingga ukiran gebyok kurang menonjol. **Perbaikan**: Cerahkan palet albedo jati hangat (`#6E452B`–`#8B5B3A`), naikkan arah & intensitas matahari sore serta cahaya pantul hangat, dan kurangi kepekatan *scrim* tengah sampul.
4. **Posisi akhir kamera terlalu dekat ke dalam pendopo**: Pada akhir bukaan gerbang, atap Joglo dan jalur batu refleksi *telaga* terpotong. **Perbaikan**: Tarik posisi tenang kamera ke pelataran (`z = -1,35` s.d. `-2,05`) agar atap Joglo dua tingkat, pilar *soko guru*, lentera, tangga batu, dan air refleksi tampil utuh.
5. **Celah segitiga kecil di atas kusen gerbang & kaca lentera tertutup badan kuningan**: **Perbaikan**: Tutup panel transom ukir di atas ambang gerbang dan ubah lentera pendopo menjadi sangkar kuningan terbuka dengan inti kaca hangat yang jelas menyala.
6. **Duplikasi monogram `L&D` & kepadatan sampul lanskap `667×375`**: **Perbaikan**: Ubah pengait kuningan 3D pintu menjadi medali kawung teratai ornamen (tanpa duplikasi teks) dan gunakan komposisi sampul 2 kolom berdampingan pada layar lanskap pendek (`max-height: 480px`).
7. **Kliping sementara teks caption desktop saat panel kiri bertransisi**: **Perbaikan**: Tambahkan `animation` fade-in tertunda `0,75s` agar label muncul mulus setelah panel 3D tenang.

### Putaran 2 -> Putaran 3 (3 Penyempurnaan Akhir)
1. **Celah tipis cahaya 1 cm pada sambungan tengah pintu tertutup**: Ditambahkan *list tutup pintu* (astragal) kayu jati autentik pada sisi dalam daun pintu kanan.
2. **Bentuk tajuk palem latar terlalu menguncup ke atas**: Sudut pelepah palem dan tanaman taman dibuka melengkung keluar alami agar siluet tropis Jawa tampak organik.
3. **Kontras teks penutup seluler di atas lentera menyala**: Lapisan *scrim* tengah dihaluskan sedikit (`rgba(14,10,8,0.46)`) sehingga kutipan miring terbaca tajam tanpa menghilangkan kilau hangat lentera.

---

## 5. Batas Verifikasi (Jujur & Transparan)

Hal-hal berikut **tidak** diuji pada perangkat keras fisik karena keterbatasan lingkungan desktop otomatis:
- **Perangkat fisik Android kelas menengah & iPhone fisik**: Pengukuran dilakukan via emulasi viewport, touch, dan DPR Chrome desktop (`playwright-core`), bukan perangkat genggam fisik; FPS aktual dan suhu GPU pada chipset seluler ekonomis (mis. Snapdragon 4xx/6xx atau Helio G-series) belum diukur langsung di perangkat fisik.
- **Browser internal WhatsApp (WhatsApp In-App Browser Android/iOS)**: Belum diuji langsung di WebView aplikasi WhatsApp; kompatibilitas didukung secara defensif melalui penggunaan `100dvh`, font lokal tanpa CDN, dan fallback non-WebGL otomatis.
- **Pemutaran audio lokal**: Tidak diuji pemutaran suaranya karena tidak ada berkas audio berhak cipta yang disertakan (fitur dinonaktifkan secara default sesuai spesifikasi).
- **Kirim nyata ke aplikasi WhatsApp**: Draf dan URL `https://wa.me/...` diverifikasi terbentuk akurat tanpa mengirim pesan sungguhan.
