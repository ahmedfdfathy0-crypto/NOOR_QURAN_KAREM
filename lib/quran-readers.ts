export type QuranReader = {
  id: string;
  name: string;
  englishName: string;
  edition: string;
  type: "versebyverse" | "surahbysurah";
  available: boolean;
  coverage: string;
  source: string;
  unavailableReason?: string;
};

// The available editions are verified against Al Quran Cloud's live audio edition list.
// Readers without a verified, permitted edition remain visible as unavailable instead of
// receiving guessed or dead URLs.
export const QURAN_READERS: QuranReader[] = [
  {
    id: "ar.alafasy",
    name: "مشاري العفاسي",
    englishName: "Mishary Alafasy",
    edition: "ar.alafasy",
    type: "versebyverse",
    available: true,
    coverage: "القرآن كاملًا · آية بآية",
    source: "Al Quran Cloud",
  },
  {
    id: "ar.mahermuaiqly",
    name: "ماهر المعيقلي",
    englishName: "Maher Al Muaiqly",
    edition: "ar.mahermuaiqly",
    type: "versebyverse",
    available: true,
    coverage: "القرآن كاملًا · آية بآية",
    source: "Al Quran Cloud",
  },
  {
    id: "ar.nasseralqatami",
    name: "ناصر القطامي",
    englishName: "Nasser Al Qatami",
    edition: "ar.nasseralqatami",
    type: "surahbysurah",
    available: true,
    coverage: "114 سورة · سورة بسورة",
    source: "Al Quran Cloud CDN",
  },
  {
    id: "requested.mosad",
    name: "عبدالرحمن مسعد",
    englishName: "Abdulrahman Mosad",
    edition: "",
    type: "surahbysurah",
    available: false,
    coverage: "غير متاح في المصدر المعتمد الحالي",
    source: "لم تتم إضافة رابط تشغيل",
    unavailableReason: "لم نجد إصدارًا كاملًا موثقًا ومصرحًا به عبر مصدرنا الحالي؛ لن نضع رابطًا غير موثوق.",
  },
  {
    id: "requested.ghamdi",
    name: "سعد الغامدي",
    englishName: "Saad Al Ghamdi",
    edition: "",
    type: "surahbysurah",
    available: false,
    coverage: "غير متاح في المصدر المعتمد الحالي",
    source: "لم تتم إضافة رابط تشغيل",
    unavailableReason: "توجد صفحات استماع خارجية، لكن لم نتحقق من ترخيص API مباشر مناسب للتضمين في التطبيق.",
  },
];

export const getReader = (id: string) => QURAN_READERS.find((reader) => reader.id === id) ?? QURAN_READERS[0];
