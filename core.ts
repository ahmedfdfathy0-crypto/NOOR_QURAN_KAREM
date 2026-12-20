export const NOOR = {
  name: "نور",
  latinName: "NOOR",
  tagline: "نور يرافقك في رحلتك مع القرآن",
  colors: {
    emerald: "#0F6B55",
    emeraldDark: "#0A4A3D",
    mint: "#DDF1E9",
    gold: "#C7A55B",
    ivory: "#FBFAF6",
    ink: "#183A33",
    muted: "#71817B",
    line: "#E6ECE8",
    night: "#12211E",
    nightCard: "#1B302B",
  },
} as const;

export type ThemeMode = "light" | "dark";
export type DhikrCategory = "الصباح" | "المساء" | "النوم" | "الاستيقاظ" | "بعد الصلاة";
export type HelpTopic = "القلق والحزن" | "مشاكل الدراسة" | "الخلافات العائلية" | "ضغوط الحياة" | "الخوف من المستقبل" | "الشعور بالوحدة";

export type Ayah = {
  id: string;
  surah: string;
  surahNumber: number;
  ayahNumber: number;
  text: string;
  reference: string;
  tafsir?: string;
};

export type SurahSummary = {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: string;
};

export type Dhikr = {
  id: string;
  category: DhikrCategory;
  text: string;
  count: number;
  source: string;
};

export type Dua = {
  id: string;
  category: string;
  text: string;
  source: string;
  grade?: string;
};
