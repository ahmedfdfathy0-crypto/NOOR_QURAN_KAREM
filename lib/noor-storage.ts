import AsyncStorage from "@react-native-async-storage/async-storage";

const keys = {
  theme: "noor.theme",
  dailyCount: "noor.dailyCount",
  lastRead: "noor.lastRead",
  bookmarks: "noor.bookmarks",
  favorites: "noor.favorites",
  reminders: "noor.reminders",
  dailyGoal: "noor.dailyGoal",
  prayerCity: "noor.prayerCity",
  prayerCountry: "noor.prayerCountry",
  quranGoal: "noor.quranGoal",
  quranReader: "noor.quranReader",
  audioSettings: "noor.audioSettings",
  tasbeehSettings: "noor.tasbeehSettings",
  tasbeehStats: "noor.tasbeehStats",
  customAdhkar: "noor.customAdhkar",
  bismillah: "noor.bismillah",
} as const;

export type AudioSettings = { rate: number; repeat: "none" | "track"; sleepMinutes: number | null; lastReader?: string; lastReference?: string; lastPosition?: number };
export type TasbeehStats = { date: string; count: number; history: Record<string, number> };
export type CustomDhikr = { id: string; text: string; target: number; source: string };

const todayKey = () => new Date().toISOString().slice(0, 10);

async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function write<T>(key: string, value: T) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const noorStorage = {
  keys,
  getTheme: () => read<"light" | "dark">(keys.theme, "light"),
  setTheme: (value: "light" | "dark") => write(keys.theme, value),
  getDailyCount: () => read<number>(keys.dailyCount, 0),
  setDailyCount: (value: number) => write(keys.dailyCount, value),
  getLastRead: () => read<string>(keys.lastRead, "1:1"),
  setLastRead: (value: string) => write(keys.lastRead, value),
  getBookmarks: () => read<string[]>(keys.bookmarks, []),
  setBookmarks: (value: string[]) => write(keys.bookmarks, value),
  getFavorites: () => read<string[]>(keys.favorites, []),
  setFavorites: (value: string[]) => write(keys.favorites, value),
  getReminders: () => read<boolean>(keys.reminders, false),
  setReminders: (value: boolean) => write(keys.reminders, value),
  getDailyGoal: () => read<number>(keys.dailyGoal, 5),
  setDailyGoal: (value: number) => write(keys.dailyGoal, value),
  getPrayerCity: () => read<string>(keys.prayerCity, "مكة"),
  setPrayerCity: (value: string) => write(keys.prayerCity, value),
  getPrayerCountry: () => read<string>(keys.prayerCountry, "السعودية"),
  setPrayerCountry: (value: string) => write(keys.prayerCountry, value),
  getQuranGoal: () => read<number>(keys.quranGoal, 1),
  setQuranGoal: (value: number) => write(keys.quranGoal, value),
  getQuranReader: () => read<string>(keys.quranReader, "ar.alafasy"),
  setQuranReader: (value: string) => write(keys.quranReader, value),
  getAudioSettings: () => read<AudioSettings>(keys.audioSettings, { rate: 1, repeat: "none", sleepMinutes: null }),
  setAudioSettings: (value: AudioSettings) => write(keys.audioSettings, value),
  getBismillahEnabled: () => read<boolean>(keys.bismillah, false),
  setBismillahEnabled: (value: boolean) => write(keys.bismillah, value),
  getTasbeehStats: async () => {
    const stored = await read<TasbeehStats>(keys.tasbeehStats, { date: todayKey(), count: 0, history: {} });
    if (stored.date === todayKey()) return stored;
    return { date: todayKey(), count: 0, history: { ...stored.history, [stored.date]: stored.count } };
  },
  setTasbeehStats: async (count: number) => {
    const current = await noorStorage.getTasbeehStats();
    const next = { ...current, count };
    await write(keys.tasbeehStats, next);
    await write(keys.dailyCount, count);
  },
  getTasbeehVibration: () => read<boolean>(keys.tasbeehSettings, true),
  setTasbeehVibration: (value: boolean) => write(keys.tasbeehSettings, value),
  getCustomAdhkar: () => read<CustomDhikr[]>(keys.customAdhkar, []),
  setCustomAdhkar: (value: CustomDhikr[]) => write(keys.customAdhkar, value),
};
