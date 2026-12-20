import AsyncStorage from "@react-native-async-storage/async-storage";

const QURAN_API = "https://api.alquran.cloud/v1";
const ALADHAN_API = "https://api.aladhan.com/v1";
const cacheKey = (key: string) => `noor.api.${key}`;

async function cachedFetch<T>(url: string, key: string): Promise<T> {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = (await response.json()) as { code: number; data: T };
    if (json.code !== 200) throw new Error("المصدر أعاد استجابة غير مكتملة");
    await AsyncStorage.setItem(cacheKey(key), JSON.stringify(json.data));
    return json.data;
  } catch (error) {
    const cached = await AsyncStorage.getItem(cacheKey(key));
    if (cached) return JSON.parse(cached) as T;
    throw error;
  }
}

export type SurahSummary = { number: number; name: string; englishName: string; numberOfAyahs: number; revelationType: string };
export type ApiAyah = { number: number; numberInSurah: number; text: string; audio?: string; juz: number; page: number; sajda: boolean };
export type ApiSurah = SurahSummary & { ayahs: ApiAyah[] };
export type TafsirAyah = { number: number; numberInSurah: number; text: string };
export type PrayerData = { timings: Record<string, string>; date: { readable: string; hijri: { date: string; day: string; month: { ar: string }; year: string; weekday: { ar: string } } }; meta: { timezone: string } };

export function getSurahs() {
  return cachedFetch<SurahSummary[]>(`${QURAN_API}/surah`, "surahs");
}

export function getSurah(number: number) {
  return cachedFetch<ApiSurah>(`${QURAN_API}/surah/${number}/quran-uthmani`, `surah-${number}`);
}

export function getTafsir(number: number) {
  return cachedFetch<ApiSurah>(`${QURAN_API}/surah/${number}/ar.muyassar`, `tafsir-muyassar-${number}`);
}

export function searchQuran(keyword: string) {
  return cachedFetch<{ matches: Array<{ text: string; number: number; numberInSurah: number; surah: { number: number; name: string } }> }>(`${QURAN_API}/search/${encodeURIComponent(keyword)}/all/ar`, `search-${keyword}`);
}

export function getAyahAudio(reference: string, edition = "ar.alafasy") {
  return cachedFetch<{ audio: string; text: string; number: number; numberInSurah: number; surah: { number: number; name: string } }>(`${QURAN_API}/ayah/${reference}/${edition}`, `audio-${edition}-${reference}`);
}

export function getSurahAudio(number: number, edition: string, bitrate = 128) {
  return `https://cdn.islamic.network/quran/audio-surah/${bitrate}/${edition}/${number}.mp3`;
}

export function getPrayerTimes(city: string, country: string, method = 4) {
  return cachedFetch<PrayerData>(`${ALADHAN_API}/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`, `prayer-${city}-${country}-${method}`);
}

export function getQibla(latitude: number, longitude: number) {
  return cachedFetch<{ latitude: number; longitude: number; direction: number }>(`${ALADHAN_API}/qibla/${latitude}/${longitude}`, `qibla-${latitude.toFixed(3)}-${longitude.toFixed(3)}`);
}
