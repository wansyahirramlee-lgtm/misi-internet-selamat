/**
 * Cyber-safety mystery cases for the Step 1 interactive quiz prototype.
 * Pure data module — no browser or platform dependencies.
 */

export const SAMPLE_CASES = [
  {
    id: 'case_phishing_bank',
    tag: 'EMAIL MISTERIUS',
    sender: 'security@bank-kilat-verify.xyz',
    prompt:
      'Sebuah pesan masuk mendadak: "Akun Anda akan dibekukan dalam 15 menit! Klik tautan ini untuk konfirmasi kata sandi sekarang."',
    question: 'Apa langkah detektif yang paling aman?',
    options: [
      {
        id: 'a',
        label: 'Klik tautan & isi kata sandi',
        isCorrect: false,
        feedback: 'Jebakan phishing! Domain asing (.xyz) dan ancaman waktu mendesak adalah ciri penipuan.'
      },
      {
        id: 'b',
        label: 'Cek domain pengirim & abaikan tautan',
        isCorrect: true,
        feedback: 'Tepat! Bank resmi tidak meminta kata sandi lewat tautan mendesak dari domain aneh.'
      },
      {
        id: 'c',
        label: 'Teruskan email ke teman untuk dicek',
        isCorrect: false,
        feedback: 'Berbahaya! Meneruskan tautan phishing justru bisa menjebak orang lain.'
      }
    ]
  },
  {
    id: 'case_otp_impostor',
    tag: 'PESAN CHAT',
    sender: 'Akun_Resmi_Admin99',
    prompt:
      'Seseorang mengaku staf layanan pelanggan mengirim chat: "Kami salah kirim kode 6 digit ke HP kamu. Tolong kirim balik kodenya segera."',
    question: 'Bagaimana kamu merespons permintaan OTP ini?',
    options: [
      {
        id: 'a',
        label: 'Tolak & jangan bagikan kode OTP',
        isCorrect: true,
        feedback: 'Benar! Kode OTP adalah kunci rahasia akunmu—jangan pernah berikan kepada siapa pun.'
      },
      {
        id: 'b',
        label: 'Kirim kodenya agar cepat selesai',
        isCorrect: false,
        feedback: 'Bahaya! Pelaku langsung bisa membajak akunmu begitu kode OTP dibagikan.'
      },
      {
        id: 'c',
        label: 'Kirim tangkapan layar SMS OTP',
        isCorrect: false,
        feedback: 'Sama berbahayanya! Tangkapan layar tetap membocorkan kode rahasia OTP.'
      }
    ]
  },
  {
    id: 'case_fake_giveaway',
    tag: 'TAUTAN HADIAH',
    sender: 'Promo_Misteri_VIP',
    prompt:
      'Muncul pop-up berkedip: "Selamat! Kamu menang ponsel baru. Pasang file HadiahGratis.apk dan izinkan akses kontak untuk klaim."',
    question: 'Tindakan mana yang melindungi datamu?',
    options: [
      {
        id: 'a',
        label: 'Unduh file APK lalu coba dulu',
        isCorrect: false,
        feedback: 'Perangkap malware! File APK dari sumber tak dikenal dapat mencuri data pribadimu.'
      },
      {
        id: 'b',
        label: 'Berikan izin kontak agar valid',
        isCorrect: false,
        feedback: 'Data kontakmu akan disalahgunakan sindikat untuk menipu teman-temanmu.'
      },
      {
        id: 'c',
        label: 'Tutup pop-up & jangan unduh file',
        isCorrect: true,
        feedback: 'Cerdas! Hadiah palsu yang memaksa instal aplikasi adalah taktik pencurian data.'
      }
    ]
  }
];
