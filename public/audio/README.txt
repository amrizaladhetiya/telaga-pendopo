Musik latar bersifat opsional dan dinonaktifkan secara default.

Cara mengaktifkan musik lokal:
1. Tempatkan berkas audio berlisensi resmi atau komposisi orisinal Anda sendiri
   (format .mp3, .m4a, atau .ogg, disarankan <= 2 MB) ke dalam folder ini:
   public/audio/gending-pendopo.mp3
2. Buka src/config/wedding.ts dan ubah bagian music:
   music: {
     enabled: true,
     filePath: './audio/gending-pendopo.mp3',
     trackTitle: 'Judul Musik Anda',
     artistCredit: 'Nama Komposer / Lisensi',
   }

Jangan menggunakan musik berhak cipta tanpa izin.
