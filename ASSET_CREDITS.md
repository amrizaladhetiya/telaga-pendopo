# Kredit Aset & Lisensi — TELAGA · Pendopo (v1.0)

Dokumen ini mencatat asal, lisensi, dan status penggantian untuk seluruh aset lokal yang disertakan dalam proyek `pendopo/`. Seluruh aset disimpan lokal tanpa *hotlink* eksternal dan tanpa mengambil aset dari situs referensi mana pun.

---

## 1. Fotografi & Ilustrasi Demonstrasi (`public/images/`)

> **PENTING — WAJIB DIGANTI SEBELUM PEMAKAIAN KLIEN NYATA**
> Seluruh gambar demonstrasi di bawah ini merupakan **aset demonstrasi orisinal hasil generasi AI (Nano Banana)** yang dibuat khusus untuk menampilkan identitas visual pasangan fiktif *Laras Ayuningtyas & Damar Pradipta* secara konsisten pada portofolio/template ini. **Jangan gunakan foto demo ini untuk acara pernikahan klien sungguhan**; ganti dengan foto berhak cipta milik klien atau fotografer resmi klien sebelum publikasi.

| Berkas | Dimensi & Ukuran | Jenis & Peran | Status Penggantian |
| --- | --- | --- | --- |
| `public/images/telaga.webp` | 864 × 1152 · ~169 KB | Ilustrasi/foto arsitektur gebyok untuk poster muat awal & fallback 2D | Boleh dipertahankan sebagai poster arsitektur demo atau diganti foto venue klien |
| `public/images/couple-hero.webp` | 864 × 1152 · ~131 KB | Potret utama pasangan fiktif di dalam pendopo (galeri) | **Wajib diganti** foto asli pasangan klien |
| `public/images/bride-laras.webp` | 825 × 1100 · ~140 KB | Potret tunggal mempelai putri (Scene 04 & galeri) | **Wajib diganti** foto asli mempelai putri |
| `public/images/groom-damar.webp` | 825 × 1100 · ~109 KB | Potret tunggal mempelai putra (Scene 04 & galeri) | **Wajib diganti** foto asli mempelai putra |
| `public/images/story-2022.webp` | 1152 × 864 · ~139 KB | Adegan kisah 2022 — pertemuan pertama | **Wajib diganti** foto kenangan klien |
| `public/images/story-2025.webp` | 825 × 1100 · ~201 KB | Adegan kisah 2025 — komitmen di taman | **Wajib diganti** foto pertunangan/lamaran klien |
| `public/images/couple-garden.webp` | 1152 × 864 · ~199 KB | Adegan kisah 2027 & galeri taman pendopo | **Wajib diganti** foto prewedding/pasangan klien |
| `public/images/detail-melati-batik.webp` | 1152 × 864 · ~135 KB | Still-life detail ronce melati, batik Sidomukti & lentera | Disarankan diganti foto detail busana/dekorasi klien |
| `public/images/pendopo-twilight.webp` | 1344 × 756 · ~192 KB | Suasana pendopo joglo saat senja (fallback & galeri) | Boleh diganti foto lokasi resepsi klien |

### Cara Mengganti Foto Klien
1. Konversi foto klien ke format `.webp` (kualitas ~80–84, sisi terpanjang `1100–1360 px`) agar muatan tetap ringan pada ponsel Android.
2. Timpa berkas di `public/images/` dengan nama yang sama, **atau** simpan dengan nama baru lalu perbarui path & teks `alt`/`caption` di `src/config/wedding.ts`.

---

## 2. Tipografi Lokal (`public/fonts/`)

Seluruh berkas font dibundel secara lokal (`.woff2`) tanpa bergantung pada Google Fonts CDN saat runtime.

| Keluarga Font | Berkas Terlampir | Sumber | Lisensi |
| --- | --- | --- | --- |
| **Cormorant Garamond** (400, 500, 600 Normal & Italic) | `cormorant-garamond-latin-*.woff2` | `@fontsource/cormorant-garamond` (Christian Thalmann / Catharsis Fonts) | **SIL Open Font License 1.1** — salinan lengkap di `public/fonts/OFL-CormorantGaramond.txt` |
| **Jost** (300, 400, 500, 600 Normal) | `jost-latin-*.woff2` | `@fontsource/jost` (Owen Earl / indestructible type*) | **SIL Open Font License 1.1** — salinan lengkap di `public/fonts/OFL-Jost.txt` |

---

## 3. Aset 3D, Tekstur PBR, dan Ornamen SVG

| Aset | Lokasi Kode | Asal & Lisensi |
| --- | --- | --- |
| Geometri 3D Gebyok, Atap Joglo, Pilar Soko Guru, Umpak, Lentera, Kain & Dedaunan | `src/scenes/geometry.ts`, `GebyokGate.tsx`, `PendopoHall.tsx`, `CourtyardGarden.tsx` | Dibangun secara prosedural orisinal dengan Three.js untuk proyek ini (100% milik proyek). |
| Tekstur PBR Kayu Jati, Relief Ukiran Sulur, Batu Andesit, Genteng Terakota & Normal Air | `src/scenes/textures.ts` | Dihasilkan secara prosedural via HTML5 Canvas (`CanvasTexture`) pada runtime (100% milik proyek). |
| Ornamen SVG (`MonogramSeal`, `HeritageDivider`, `GununganCrest`) | `src/components/Ornaments.tsx` | Digambar manual dalam kode SVG orisinal untuk proyek ini (100% milik proyek). |

---

## 4. Pustaka Perangkat Lunak (Open Source)

| Pustaka | Kegunaan | Lisensi |
| --- | --- | --- |
| React & React DOM | Antarmuka deklaratif | MIT |
| Three.js, `@react-three/fiber`, `@react-three/drei` | Lingkungan 3D WebGL nyata | MIT |
| GSAP & ScrollTrigger | Koreografi gerbang & transisi editorial | GSAP Standard "No Charge" License (gratis untuk situs komersial/undangan non-SaaS-berbayar; tinjau lisensi Club GSAP jika didistribusikan dalam produk berbayar multipengguna) |
| Lucide React | Ikon fungsional minimalis (peta, kalender, salin, panah lightbox) | ISC |
| Vite & TypeScript | Bundler & pengecekan tipe statis | MIT / Apache-2.0 |

---

## 5. Audio (`public/audio/`)

Tidak ada berkas audio berhak cipta yang disertakan dalam proyek ini. Fitur musik latar dinonaktifkan secara default sampai pengguna/klien menyediakan berkas audio lokal orisinal atau berlisensi sah.
