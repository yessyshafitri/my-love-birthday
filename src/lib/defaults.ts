// Teks bawaan sebelum admin mengisinya sendiri
export const DEFAULTS = {
  greetingTitle: "Selamat Ulang Tahun, Sayang",
  greetingBody: "Semoga hari ini penuh senyum, doa baik, dan kejutan manis yang sudah aku siapkan khusus untukmu.",
  letterTitle: "Untuk Kekasihku Tersayang,",
  letterBody:
    "Selamat ulang tahun, sayang.\n\nTerima kasih sudah hadir dan membuat setiap hari terasa lebih hangat, lebih bermakna, dan penuh tawa. Semoga semua doa baikmu terkabul di tahun yang baru ini.",
  letterSignature: "Dengan cinta, Aku",
  giftCardText: "Semoga hari ulang tahunmu seindah senyum yang selalu kamu bagi denganku setiap hari.",
  musicTitle: "Lagu Ulang Tahun",
};

export type ContentKey = keyof typeof DEFAULTS;
export const DEFAULT_SONG = "/lagu-ulang-tahun.mp3";

export const UPLOAD_RULES = {
  photo: { mime: /^image\/(jpeg|png|webp|gif)$/, maxMb: 10, label: "JPG, PNG, WEBP, atau GIF" },
  video: { mime: /^video\/(mp4|webm|quicktime)$/, maxMb: 50, label: "MP4, WEBM, atau MOV" },
  audio: { mime: /^audio\/(mpeg|mp3|mp4|x-m4a|aac|ogg|wav)$/, maxMb: 15, label: "MP3, M4A, OGG, atau WAV" },
} as const;

export type UploadKind = keyof typeof UPLOAD_RULES;
