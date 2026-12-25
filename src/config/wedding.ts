/**
 * TELAGA — Javanese Heritage Series
 * Template: Pendopo (v1.0)
 *
 * Pusat konfigurasi data undangan.
 * Ubah seluruh informasi mempelai, jadwal, lokasi, cerita, foto, warna,
 * tautan WhatsApp, opsi hadiah, serta musik hanya dari berkas ini.
 */

export interface PersonProfile {
  shortName: string;
  fullName: string;
  roleLabel: string;
  childOrder: string;
  fatherName: string;
  motherName: string;
  originCity: string;
  bio: string;
  photo: string;
  photoAlt: string;
  instagramHandle?: string;
}

export interface EventScheduleItem {
  id: 'akad' | 'resepsi';
  title: string;
  subtitle: string;
  dateLabel: string;
  timeLabel: string;
  /** Format ISO dengan offset +07:00 (WIB / Asia/Jakarta) */
  startIso: string;
  endIso: string;
  venueName: string;
  venueRoom: string;
  addressLines: string[];
  city: string;
  dressCode?: string;
}

export interface StoryMilestone {
  year: string;
  title: string;
  location: string;
  body: string;
  photo: string;
  photoAlt: string;
  aspect: 'landscape' | 'portrait';
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  orientation: 'portrait' | 'landscape';
}

export interface BankAccountOption {
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  branchNote?: string;
}

export interface WeddingConfig {
  series: {
    brand: string;
    templateName: string;
    version: string;
  };
  monogram: string;
  opening: {
    eyebrow: string;
    coupleTitle: string;
    dateDisplay: string;
    locationShort: string;
    guestPrefix: string;
    defaultGuestName: string;
    ctaLabel: string;
    skipLabel: string;
    replayLabel: string;
    fallbackCoverImage: string;
    fallbackPendopoImage: string;
  };
  intro: {
    eyebrow: string;
    salutation: string;
    message: string;
    scrollCue: string;
  };
  bride: PersonProfile;
  groom: PersonProfile;
  story: {
    eyebrow: string;
    heading: string;
    lead: string;
    milestones: StoryMilestone[];
  };
  events: {
    eyebrow: string;
    heading: string;
    timezone: 'Asia/Jakarta';
    timezoneLabel: string;
    targetIso: string;
    venueName: string;
    venueAddress: string;
    cityProvince: string;
    coordinates: {
      lat: number;
      lng: number;
    };
    mapsUrl: string;
    items: EventScheduleItem[];
    calendarSummary: string;
    calendarDescription: string;
  };
  gallery: {
    eyebrow: string;
    heading: string;
    lead: string;
    photos: GalleryPhoto[];
  };
  rsvp: {
    eyebrow: string;
    heading: string;
    lead: string;
    maxGuests: number;
    /** Nomor WhatsApp tujuan dalam format internasional tanpa '+' (contoh: 6281234567890). */
    whatsappNumber: string;
    recipientLabel: string;
    demoNotice: string;
  };
  gift: {
    /** Nonaktif secara default demi kesopanan dan agar nomor contoh tidak tampil ke tamu. */
    enabled: boolean;
    eyebrow: string;
    heading: string;
    lead: string;
    accounts: BankAccountOption[];
    shippingAddress?: {
      recipient: string;
      address: string;
      note?: string;
    };
  };
  music: {
    /**
     * Aktifkan hanya jika Anda sudah menaruh berkas audio lokal yang berlisensi/orisinal
     * di folder public/audio/ (mis. public/audio/gamelan-lembut.mp3) dan mengisi path-nya.
     * Jika null atau berkas tidak tersedia, kontrol audio disembunyikan sepenuhnya.
     */
    enabled: boolean;
    filePath: string | null;
    trackTitle: string;
    artistCredit: string;
  };
  closing: {
    eyebrow: string;
    message: string;
    gratitude: string;
    coupleSignature: string;
    dateFooter: string;
  };
  theme: {
    deepForest: string;
    darkTeak: string;
    naturalWood: string;
    antiqueGold: string;
    champagne: string;
    warmIvory: string;
    softCream: string;
  };
  features: {
    /** Mode demo aktif secara default: RSVP menyiapkan draf WhatsApp dan meminta konfirmasi, tanpa mengirim otomatis atau menyimpan ke server. */
    demoMode: boolean;
    enable3DScene: boolean;
    showParentNames: boolean;
    showSocialLinks: boolean;
  };
}

export const weddingConfig: WeddingConfig = {
  series: {
    brand: 'TELAGA',
    templateName: 'Pendopo',
    version: '1.0',
  },
  monogram: 'L&D',
  opening: {
    eyebrow: 'PERNIKAHAN',
    coupleTitle: 'Laras & Damar',
    dateDisplay: '17 Juli 2027',
    locationShort: 'Semarang, Jawa Tengah',
    guestPrefix: 'Kepada Yth. Bapak/Ibu/Saudara/i',
    defaultGuestName: 'Tamu Undangan',
    ctaLabel: 'Buka Undangan',
    skipLabel: 'Lewati animasi',
    replayLabel: 'Putar ulang gerbang',
    fallbackCoverImage: './images/telaga.webp',
    fallbackPendopoImage: './images/pendopo-twilight.webp',
  },
  intro: {
    eyebrow: 'PAWIWAHAN',
    salutation: 'Laras Ayuningtyas & Damar Pradipta',
    message:
      'Dengan penuh rasa syukur dan kebahagiaan, kami mengundang Bapak, Ibu, dan Saudara untuk hadir dalam pernikahan kami.',
    scrollCue: 'Gulir untuk membaca',
  },
  bride: {
    shortName: 'Laras',
    fullName: 'Laras Ayuningtyas',
    roleLabel: 'Mempelai Putri',
    childOrder: 'Putri pertama dari',
    fatherName: 'Bapak Drs. Hendro Wibowo',
    motherName: 'Ibu Sri Rahayu',
    originCity: 'Semarang, Jawa Tengah',
    bio: 'Arsitek lanskap yang tumbuh besar di lingkungan rumah berhalaman rindang di Semarang dan selalu menyukai teduhnya ruang kayu.',
    photo: './images/bride-laras.webp',
    photoAlt: 'Potret Laras Ayuningtyas mengenakan kebaya beludru hijau tua dan ronce melati di sisi pilar kayu pendopo',
    instagramHandle: 'laras.ayuningtyas',
  },
  groom: {
    shortName: 'Damar',
    fullName: 'Damar Pradipta',
    roleLabel: 'Mempelai Putra',
    childOrder: 'Putra kedua dari',
    fatherName: 'Bapak Ir. Bambang Suryono',
    motherName: 'Ibu Endang Lestari',
    originCity: 'Surakarta, Jawa Tengah',
    bio: 'Desainer furnitur kayu asal Surakarta yang meyakini bahwa hal-hal baik selalu dibangun dengan kesabaran dan ketulusan.',
    photo: './images/groom-damar.webp',
    photoAlt: 'Potret Damar Pradipta mengenakan beskap beludru cokelat jati dan blangkon Solo di beranda pendopo',
    instagramHandle: 'damar.pradipta',
  },
  story: {
    eyebrow: 'PERJALANAN KAMI',
    heading: 'Tiga Babak Menuju Pendopo',
    lead: 'Beberapa hal tumbuh tanpa tergesa — dimulai dari obrolan sederhana dan perlahan menemukan rumahnya.',
    milestones: [
      {
        year: '2022',
        title: 'Pertemuan pertama',
        location: 'Semarang',
        body: 'Kami berkenalan di sebuah pameran arsitektur lama di Kota Lama Semarang. Hujan sore menahan kami lebih lama di beranda kayu, berbincang soal buku, kopi tubruk, dan hal-hal kecil yang terasa akrab sejak awal.',
        photo: './images/story-2022.webp',
        photoAlt: 'Laras dan Damar duduk berbincang hangat di meja kayu beranda taman pada sore hari',
        aspect: 'landscape',
      },
      {
        year: '2025',
        title: 'Sebuah komitmen',
        location: 'Semarang — Surakarta',
        body: 'Setelah tiga tahun saling menemani melewati pekerjaan, jarak antarkota, dan rutinitas sehari-hari, kedua keluarga bertemu dalam suasana tenang. Di sana kami sepakat melangkah bersama menuju hidup baru.',
        photo: './images/story-2025.webp',
        photoAlt: 'Laras dan Damar berjalan bergandengan tangan menyusuri jalur batu taman di tepi kolam saat senja',
        aspect: 'portrait',
      },
      {
        year: '2027',
        title: 'Hari pernikahan',
        location: 'Pendopo Telaga Asri, Semarang',
        body: 'Pada Sabtu, 17 Juli 2027, kami mengucap janji di bawah atap pendopo kayu jati, dikelilingi keluarga dan sahabat yang selama ini ikut menjaga perjalanan kami.',
        photo: './images/couple-garden.webp',
        photoAlt: 'Laras dan Damar dalam busana pengantin Jawa berjalan bergandengan menuruni tangga batu pendopo',
        aspect: 'landscape',
      },
    ],
  },
  events: {
    eyebrow: 'RANGKAIAN ACARA',
    heading: 'Sabtu, 17 Juli 2027',
    timezone: 'Asia/Jakarta',
    timezoneLabel: 'Waktu Indonesia Barat (WIB)',
    targetIso: '2027-07-17T08:00:00+07:00',
    venueName: 'Pendopo Telaga Asri',
    venueAddress: 'Jl. Sisingamangaraja No. 42, Candi Baru, Kec. Candisari',
    cityProvince: 'Semarang, Jawa Tengah',
    coordinates: {
      lat: -7.0085,
      lng: 110.4203,
    },
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Candi+Baru+Semarang+Jawa+Tengah',
    calendarSummary: 'Pernikahan Laras & Damar — Semarang',
    calendarDescription:
      'Akad Nikah (08.00–09.00 WIB) dan Resepsi (11.00–13.00 WIB) Laras Ayuningtyas & Damar Pradipta di Pendopo Telaga Asri, Semarang, Jawa Tengah.',
    items: [
      {
        id: 'akad',
        title: 'Akad Nikah',
        subtitle: 'Prosesi ijab kabul & sungkeman keluarga',
        dateLabel: 'Sabtu, 17 Juli 2027',
        timeLabel: '08.00–09.00 WIB',
        startIso: '2027-07-17T08:00:00+07:00',
        endIso: '2027-07-17T09:00:00+07:00',
        venueName: 'Pendopo Telaga Asri',
        venueRoom: 'Joglo Utama',
        addressLines: [
          'Jl. Sisingamangaraja No. 42, Candi Baru',
          'Semarang, Jawa Tengah',
        ],
        city: 'Semarang',
        dressCode: 'Busana sopan bernuansa batik, gading, atau hijau tua',
      },
      {
        id: 'resepsi',
        title: 'Resepsi',
        subtitle: 'Ramah tamah dan jamuan siang bersama keluarga',
        dateLabel: 'Sabtu, 17 Juli 2027',
        timeLabel: '11.00–13.00 WIB',
        startIso: '2027-07-17T11:00:00+07:00',
        endIso: '2027-07-17T13:00:00+07:00',
        venueName: 'Pendopo Telaga Asri',
        venueRoom: 'Pendopo & Pelataran Taman',
        addressLines: [
          'Jl. Sisingamangaraja No. 42, Candi Baru',
          'Semarang, Jawa Tengah',
        ],
        city: 'Semarang',
        dressCode: 'Batik tradisional atau busana formal hangat',
      },
    ],
  },
  gallery: {
    eyebrow: 'GALERI',
    heading: 'Fragmen Sebelum Hari Itu',
    lead: 'Potret sederhana di pendopo, taman sore, dan detail kain yang menjadi bagian dari hari kami.',
    photos: [
      {
        id: 'couple-hero',
        src: './images/couple-hero.webp',
        alt: 'Laras dan Damar berdiri berdampingan di dalam pendopo joglo kayu jati berhias kain gading',
        caption: 'Di bawah soko guru pendopo — Semarang',
        orientation: 'portrait',
      },
      {
        id: 'couple-garden',
        src: './images/couple-garden.webp',
        alt: 'Laras dan Damar melangkah menuruni anak tangga batu menuju taman tropis di sore hari',
        caption: 'Langkah sore menuju pelataran taman',
        orientation: 'landscape',
      },
      {
        id: 'detail-melati',
        src: './images/detail-melati-batik.webp',
        alt: 'Ronce melati segar di atas kain batik tulis Sidomukti sogan dan baki kayu jati ukir di samping lentera kuningan',
        caption: 'Ronce melati dan batik tulis Sidomukti',
        orientation: 'landscape',
      },
      {
        id: 'bride-laras',
        src: './images/bride-laras.webp',
        alt: 'Laras Ayuningtyas berdiri anggun di samping pilar kayu ukir saat cahaya sore masuk',
        caption: 'Laras dalam kebaya beludru hijau hutan',
        orientation: 'portrait',
      },
      {
        id: 'groom-damar',
        src: './images/groom-damar.webp',
        alt: 'Damar Pradipta berdiri tenang di selasar kayu jati pendopo dengan beskap cokelat tua',
        caption: 'Damar di selasar kayu jati',
        orientation: 'portrait',
      },
      {
        id: 'story-2025',
        src: './images/story-2025.webp',
        alt: 'Laras dan Damar berjalan bergandengan di jalur batu dekat telaga taman saat matahari turun',
        caption: 'Sore tenang di tepi telaga — 2025',
        orientation: 'portrait',
      },
      {
        id: 'story-2022',
        src: './images/story-2022.webp',
        alt: 'Laras dan Damar berbincang santai di beranda kayu dengan cangkir teh keramik',
        caption: 'Beranda tempat semuanya dimulai — 2022',
        orientation: 'landscape',
      },
      {
        id: 'pendopo-twilight',
        src: './images/pendopo-twilight.webp',
        alt: 'Pendopo joglo kayu jati dikelilingi kolam refleksi dan lentera kuningan menyala menjelang petang',
        caption: 'Pendopo Telaga saat lentera mulai menyala',
        orientation: 'landscape',
      },
    ],
  },
  rsvp: {
    eyebrow: 'KONFIRMASI KEHADIRAN',
    heading: 'Kehadiran & Doa Restu',
    lead: 'Mohon berkenan mengonfirmasi kehadiran Anda agar kami dapat mempersiapkan jamuan dengan baik.',
    maxGuests: 4,
    whatsappNumber: '6280000000000',
    recipientLabel: 'Penerima Tamu Keluarga Laras & Damar',
    demoNotice:
      'Mode demo aktif: pesan tidak dikirim otomatis dan tidak disimpan ke server. Anda dapat meninjau draf pesan WhatsApp terlebih dahulu sebelum memutuskan membuka WhatsApp.',
  },
  gift: {
    enabled: false,
    eyebrow: 'TANDA KASIH',
    heading: 'Doa Restu yang Utama',
    lead: 'Kehadiran dan doa restu Bapak/Ibu/Saudara sudah sangat berarti bagi kami. Apabila berhalangan hadir dan ingin menyampaikan tanda kasih, informasi berikut disediakan secara opsional.',
    accounts: [
      {
        bankName: 'Bank Contoh Nusantara',
        accountHolder: 'Laras Ayuningtyas (Contoh)',
        accountNumber: '0000 0000 0000',
        branchNote: 'Ganti dengan rekening asli di src/config/wedding.ts',
      },
    ],
    shippingAddress: {
      recipient: 'Keluarga Laras & Damar (Contoh)',
      address: 'Jl. Sisingamangaraja No. 42, Candi Baru, Semarang, Jawa Tengah',
      note: 'Aktifkan bagian ini hanya bila diperlukan oleh klien.',
    },
  },
  music: {
    enabled: false,
    filePath: null,
    trackTitle: 'Gending Sore Pendopo',
    artistCredit: 'Audio lokal berlisensi pengguna',
  },
  closing: {
    eyebrow: 'TERIMA KASIH',
    message:
      'Merupakan suatu kebahagiaan bagi kami apabila Bapak, Ibu, dan Saudara berkenan hadir dan memberikan doa restu.',
    gratitude: 'Terima kasih.',
    coupleSignature: 'Laras & Damar',
    dateFooter: '17 Juli 2027 · Semarang, Jawa Tengah',
  },
  theme: {
    deepForest: '#183D34',
    darkTeak: '#39261C',
    naturalWood: '#78543A',
    antiqueGold: '#B79658',
    champagne: '#E4CFAB',
    warmIvory: '#F7F1E6',
    softCream: '#FFF9F0',
  },
  features: {
    demoMode: true,
    enable3DScene: true,
    showParentNames: true,
    showSocialLinks: true,
  },
};
