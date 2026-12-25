# TELAGA — Javanese Heritage Series · Template **Pendopo** (v1.0)

Undangan pernikahan digital interaktif 3D bernuansa adat Jawa yang dirancang untuk pengalaman intim di pendopo kayu jati saat sore hingga senja. Seluruh data undangan terpisah dari kode presentasi sehingga siap digunakan ulang untuk berbagai klien.

---

## Fitur Utama

- **Adegan 3D Nyata (Three.js + React Three Fiber + GSAP)**: Gerbang gebyok kayu jati berukir dengan dua daun pintu berengsel tepi terpisah, pengait kuningan, atap joglo dua tingkat melengkung, pilar *soko guru* dengan *umpak* batu, tirai kain gading dan *ronce melati*, jalur batu andesit melintasi kolam refleksi *telaga*, lentera kuningan terbuka yang menyala hangat saat senja, serta dedaunan tropis berlapis dengan *instancing*.
- **Tata Letak Terencana (Mobile-First & Desktop Split-Screen)**: Pada ponsel, gerbang 3D penuh mengalir halus ke bagian editorial dan kembali ke pendopo senja pada penutup. Pada layar desktop (`>= 1024px`), pendopo 3D tampil persisten di sisi kiri sementara isi undangan editorial bergulir di sisi kanan.
- **Satu Konteks WebGL & Mode Fallback Ringan**: Menjeda *render* otomatis saat tab tersembunyi atau kanvas tertutup di ponsel, membatasi DPR/bayangan secara adaptif, dan menyediakan fallback 2D penuh menggunakan `telaga.webp` dan `pendopo-twilight.webp` bila WebGL tidak tersedia (`/?fallback=1` untuk pengujian).
- **Aksesibilitas & Kendali Gerak**: Mendukung `prefers-reduced-motion`, tombol *Lewati animasi*, tombol *Putar ulang gerbang*, navigasi keyboard lightbox (`Escape`, panah kiri/kanan), serta sapaan tamu aman tanpa `innerHTML`.
- **Siap Hosting Statis**: Tidak membutuhkan server permanen, API berbayar, atau CDN font eksternal (font lokal **Cormorant Garamond** & **Jost** beserta lisensi SIL OFL sudah dibundel di `public/fonts/`).

---

## Menjalankan Proyek Secara Lokal

Prasyarat: **Node.js 20+** dan **npm**.

```bash
# 1. Masuk ke folder proyek
cd pendopo

# 2. Pasang dependensi
npm install

# 3. Jalankan server pengembangan
npm run dev

# 4. Bangun berkas produksi statis (hasil di folder dist/)
npm run build

# 5. Pratinjau hasil produksi secara lokal
npm run preview
```

---

## Struktur Direktori

```text
pendopo/
├── index.html                 # Dokumen utama & deklarasi @font-face lokal
├── vite.config.ts             # Konfigurasi Vite + deteksi audio lokal opsional
├── public/
│   ├── images/                # 9 foto WebP terkompresi lokal (termasuk telaga.webp)
│   ├── fonts/                 # Cormorant Garamond & Jost (.woff2 + OFL)
│   ├── audio/                 # Tempatkan audio lokal berlisensi di sini (opsional)
│   ├── models/                # Catatan ekstensi aset 3D prosedural / GLB opsional
│   └── textures/              # Catatan tekstur PBR prosedural
├── preview/                   # Tangkapan layar & rekaman pembukaan (.mp4)
├── src/
│   ├── config/wedding.ts      # SATU pusat konfigurasi seluruh data klien
│   ├── scenes/                # GebyokGate, PendopoHall, CourtyardGarden, PendopoCanvas, Fallback
│   ├── animations/            # openingTimeline.ts & scrollChoreography.ts (GSAP)
│   ├── components/            # CoverOverlay, Couple, Story, WeddingDay, Gallery, RSVP, Gift, Closing
│   ├── hooks/                 # useCountdown, useReducedMotion, useVisibilityPause
│   ├── utils/                 # guest, countdown (Asia/Jakarta), calendar, whatsapp, webgl
│   └── styles/                # tokens.css, global.css, sections.css
├── ASSET_CREDITS.md           # Asal, lisensi, dan daftar aset yang wajib diganti klien
└── QA_REPORT.md               # Laporan pengujian multi-viewport, temuan, dan batas verifikasi
```

---

## Mengubah Isi Undangan & Tema Warna

Seluruh konten undangan diatur dari satu berkas: **`src/config/wedding.ts`**.

1. **Nama Mempelai, Monogram & Orang Tua**: Ubah `monogram`, `opening.coupleTitle`, `bride`, dan `groom`.
2. **Tanggal, Jadwal & Lokasi**: Ubah `events.targetIso` (gunakan offset WIB `+07:00`, contoh `'2027-07-17T08:00:00+07:00'`), daftar `events.items` (Akad & Resepsi), alamat venue, koordinat, dan `events.mapsUrl`. Hitung mundur selalu menggunakan zona waktu `Asia/Jakarta` dan berhenti di nol bila acara telah lewat.
3. **Kisah Pasangan**: Ubah 3 babak pada `story.milestones`.
4. **Warna Tema**: Ubah palet pada `weddingConfig.theme` serta variabel CSS di `src/styles/tokens.css` (`--forest`, `--teak-dark`, `--wood-natural`, `--antique-gold`, `--champagne`, `--warm-ivory`, `--soft-cream`).

---

## Mengganti Foto Demo dengan Foto Klien

Foto demonstrasi saat ini tersimpan di `public/images/` dalam format `.webp`.

| Berkas | Peran | Rasio Disarankan | Lebar Maks. |
| --- | --- | --- | --- |
| `telaga.webp` | Poster awal & fallback gerbang | 3:4 (potret) | 1200 px |
| `couple-hero.webp` | Galeri utama pasangan | 3:4 (potret) | 1200 px |
| `bride-laras.webp` | Potret tunggal mempelai putri | 3:4 (potret) | 1100 px |
| `groom-damar.webp` | Potret tunggal mempelai putra | 3:4 (potret) | 1100 px |
| `story-2022.webp` | Babak kisah 1 | 4:3 (lanskap) | 1200 px |
| `story-2025.webp` | Babak kisah 2 | 3:4 (potret) | 1100 px |
| `couple-garden.webp` | Babak kisah 3 & galeri | 4:3 (lanskap) | 1200 px |
| `detail-melati-batik.webp` | Detail busana/dekorasi galeri | 4:3 (lanskap) | 1200 px |
| `pendopo-twilight.webp` | Fallback pendopo & galeri penutup | 16:9 (lanskap) | 1360 px |

Setelah mengganti berkas gambar, perbarui teks `alt`, `caption`, dan nama berkas bila berubah pada `src/config/wedding.ts`, serta perbarui catatan kredit pada `ASSET_CREDITS.md`.

---

## Membuat Tautan Tamu Personal

Tambahkan parameter query `?to=` pada alamat situs undangan:

```text
https://domain-anda.id/?to=Amri%20dan%20Keluarga
https://domain-anda.id/?to=Bapak%20Hendra%20Wijaya%20%26%20Ibu%20Sari
```

- Nama tamu dirender murni sebagai teks biasa (tanpa `innerHTML`) sehingga aman dari injeksi skrip.
- Nama panjang otomatis menyesuaikan ukuran tipografi dan terpotong rapi di batas 84 karakter agar tidak merusak tata letak ponsel kecil (`320px`).
- Bila parameter `?to=` tidak diberikan, sapaan otomatis menampilkan `Tamu Undangan` (dapat diubah di `opening.defaultGuestName`).
- Untuk menguji tampilan ringan tanpa WebGL, tambahkan `?fallback=1`.

---

## Mengatur WhatsApp RSVP & Mode Produksi Klien

Secara bawaan, `features.demoMode` bernilai `true` sehingga RSVP hanya menampilkan pratinjau draf pesan WhatsApp tanpa mengirim otomatis dan tanpa nomor pribadi nyata.

Untuk mengaktifkan untuk klien nyata:
1. Buka `src/config/wedding.ts`.
2. Isi `rsvp.whatsappNumber` dengan nomor WhatsApp penerima konfirmasi dalam format internasional tanpa tanda `+` (contoh: `'6281234567890'`).
3. Ubah `features.demoMode` menjadi `false`.
4. Tamu tetap harus meninjau pratinjau pesan dan menekan tombol lanjut ke WhatsApp sendiri secara sadar. Arsitektur utilitas di `src/utils/whatsapp.ts` juga siap diperluas bila suatu saat ingin menyambungkan basis data RSVP.

---

## Mengaktifkan Hadiah (Opsional) & Musik Latar (Opsional)

### Bagian Hadiah / Tanda Kasih
Nonaktif secara default (`gift.enabled: false`). Untuk mengaktifkan:
1. Buka `src/config/wedding.ts` -> bagian `gift`.
2. Ubah `enabled: true`, lalu isi `accounts` dan `shippingAddress` dengan data asli klien.

### Musik Latar Lokal
Nonaktif secara default dan tombol audio tidak ditampilkan bila berkas audio belum tersedia (zero 404). Untuk mengaktifkan:
1. Letakkan berkas audio berlisensi resmi atau komposisi orisinal (`.mp3`/`.m4a`/`.ogg`, disarankan <= 2 MB) ke `public/audio/gending-pendopo.mp3`.
2. Di `src/config/wedding.ts` -> bagian `music`, atur `enabled: true` dan `filePath: './audio/gending-pendopo.mp3'`.

---

## Membangun Produksi & Menyiapkan Salinan untuk Klien Baru

1. Duplikasi seluruh folder proyek (tanpa `node_modules/` dan `dist/`) ke folder baru untuk klien (mis. `klien-nama-pasangan/`).
2. Edit `src/config/wedding.ts`, ganti foto di `public/images/`, dan perbarui `<title>` serta meta `description` pada `index.html`.
3. Jalankan `npm install && npm run build`.
4. Unggah seluruh isi folder `dist/` ke hosting statis pilihan (Cloudflare Pages, Netlify, Vercel, GitHub Pages, atau server statis biasa). Karena `vite.config.ts` memakai `base: './'`, hasil `dist/` bekerja baik di domain utama maupun subdirektori.
