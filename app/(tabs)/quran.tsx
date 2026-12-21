import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { Linking, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NoorMark, SectionTitle } from "@/components/noor-ui";
import { ayahs as fallbackAyahs, sourceNote } from "@/data/verified-content";
import { getAyahAudio, getSurah, getSurahAudio, getSurahs, getTafsir, searchQuran, type ApiSurah, type SurahSummary } from "@/lib/islamic-api";
import { getReader, QURAN_READERS } from "@/lib/quran-readers";
import { noorStorage, type AudioSettings } from "@/lib/noor-storage";
import { useNoorTheme } from "@/lib/noor-theme";
import { useNoorAudio } from "@/components/noor-audio";

const speedOptions = [0.75, 1, 1.25, 1.5];
const sleepOptions = [15, 30, 60];

export default function QuranScreen() {
  const { colors } = useNoorTheme();
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [selectedSurah, setSelectedSurah] = useState(1);
  const [surah, setSurah] = useState<ApiSurah | null>(null);
  const [tafsir, setTafsir] = useState<Record<number, string>>({});
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ text: string; number: number; numberInSurah: number; surah: { number: number; name: string } }[]>([]);
  const [lastRead, setLastRead] = useState("1:1");
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [goal, setGoal] = useState(1);
  const [readerId, setReaderId] = useState("ar.alafasy");
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({ rate: 1, repeat: "none", sleepMinutes: null });
  const [playingReference, setPlayingReference] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [showBismillah, setShowBismillah] = useState(false);
  const [showSadaqallah, setShowSadaqallah] = useState(false);
  const [bismillahEnabled, setBismillahEnabled] = useState(false);
  const sleepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPositionSaveRef = useRef(0);
  const nextAudioRef = useRef<() => void>(() => undefined);
  const audio = useNoorAudio(() => nextAudioRef.current());
  const { setRate, setLoop } = audio;
  const reader = useMemo(() => getReader(readerId), [readerId]);
  
  // Load bismillah preference from storage
  useEffect(() => {
    noorStorage.getBismillahEnabled().then(setBismillahEnabled);
  }, []);

  useEffect(() => {
    noorStorage.getLastRead().then(setLastRead);
    noorStorage.getBookmarks().then(setBookmarks);
    noorStorage.getQuranGoal().then(setGoal);
    noorStorage.getQuranReader().then(setReaderId);
    noorStorage.getAudioSettings().then((settings) => { setAudioSettings(settings); setRate(settings.rate); setLoop(settings.repeat); });
    getSurahs().then(setSurahs).catch(() => setError("تعذر تحميل فهرس السور. ستظهر البيانات المحفوظة عند توفرها."));
  }, [setLoop, setRate]);
  useEffect(() => {
    getSurah(selectedSurah).then(setSurah).catch(() => setError("تعذر تحميل السورة الآن. تحقق من الاتصال أو حاول لاحقًا."));
    getTafsir(selectedSurah).then((result) => setTafsir(Object.fromEntries(result.ayahs.map((item) => [item.numberInSurah, item.text])))).catch(() => undefined);
  }, [selectedSurah]);
  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) return;
    const timer = setTimeout(() => { searchQuran(value).then((result) => setSearchResults(result.matches)).catch(() => setSearchResults([])); }, 450);
    return () => clearTimeout(timer);
  }, [query]);
  useEffect(() => () => { if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current); }, []);
  useEffect(() => {
    if (!playingReference || audio.currentTime <= 0 || Date.now() - lastPositionSaveRef.current < 4000) return;
    lastPositionSaveRef.current = Date.now();
    void noorStorage.setAudioSettings({ ...audioSettings, lastReader: reader.id, lastReference: playingReference, lastPosition: audio.currentTime });
  }, [audio.currentTime, audioSettings, playingReference, reader.id]);

  // Show Bismillah at the start of recitation
  useEffect(() => {
    if (bismillahEnabled && !showBismillah && audio.currentTime > 0 && !query.trim().length) {
      setShowBismillah(true);
      // Hide after 3 seconds or when surah changes
      const timer = setTimeout(() => setShowBismillah(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [bismillahEnabled, showBismillah, audio.currentTime, query]);

  // Hide Bismillah when surah changes or query starts
  useEffect(() => {
    if (query.trim().length >= 2 || !bismillahEnabled) {
      setShowBismillah(false);
    }
  }, [query, bismillahEnabled]);

  // Show Sadaqallah when recitation finishes (no more next ayahs)
  useEffect(() => {
    if (!showSadaqallah && audio.currentTime > 0 && !playingReference) {
      setShowSadaqallah(true);
    }
  }, [audio.currentTime, playingReference, showSadaqallah]);

  const visibleAyahs = useMemo(() => {
    if (query.trim().length >= 2 && searchResults.length) return searchResults.map((match) => ({ id: `${match.surah.number}:${match.numberInSurah}`, number: match.number, numberInSurah: match.numberInSurah, text: match.text, surahName: match.surah.name, tafsir: undefined }));
    if (surah) return surah.ayahs.map((item) => ({ id: `${selectedSurah}:${item.numberInSurah}`, number: item.number, numberInSurah: item.numberInSurah, text: item.text.replace(/^﻿/, ""), surahName: surah.name, tafsir: tafsir[item.numberInSurah] }));
    return fallbackAyahs.map((item) => ({ id: item.id, number: 0, numberInSurah: item.ayahNumber, text: item.text, surahName: item.surah, tafsir: item.tafsir }));
  }, [query, searchResults, selectedSurah, surah, tafsir]);

  const saveAudioSettings = async (next: AudioSettings) => { setAudioSettings(next); await noorStorage.setAudioSettings(next); };
  const playSurah = () => {
    const first = visibleAyahs.find((item) => item.numberInSurah === 1) ?? visibleAyahs[0];
    if (first) void playAyah(first.id);
  };
  const playAyah = async (reference: string) => {
    if (!reader.available) { setError(reader.unavailableReason ?? "هذا القارئ غير متاح للتشغيل من مصدر موثق."); return; }
    const currentIndex = visibleAyahs.findIndex((item) => item.id === reference);
    const next = currentIndex >= 0 ? visibleAyahs[currentIndex + 1] : undefined;
    nextAudioRef.current = reader.type === "versebyverse" && next ? () => void playAyah(next.id) : () => undefined;
    const playbackReference = reader.type === "surahbysurah" ? `${selectedSurah}:1` : reference;
    setPlayingReference(playbackReference);
    try {
      if (reader.type === "surahbysurah") {
        audio.playUrl(getSurahAudio(selectedSurah, reader.edition), `${reader.name} · ${surah?.name ?? `السورة ${selectedSurah}`}`);
      } else {
        const result = await getAyahAudio(reference, reader.edition);
        audio.playUrl(result.audio, `${reader.name} · الآية ${reference}`);
      }
      if (audioSettings.lastReader === reader.id && audioSettings.lastReference === playbackReference && audioSettings.lastPosition) setTimeout(() => audio.seekTo(audioSettings.lastPosition ?? 0), 600);
    } catch { setError("تعذر تحميل التلاوة من المصدر الآن."); }
  };
  const changeReader = async (id: string) => {
    setReaderId(id);
    await noorStorage.setQuranReader(id);
    const selected = getReader(id);
    if (!selected.available) setError(selected.unavailableReason ?? "هذا القارئ غير متاح حاليًا."); else setError("");
  };
  const setSpeed = async (rate: number) => { setRate(rate); await saveAudioSettings({ ...audioSettings, rate }); };
  const setRepeat = async () => { const repeat = audioSettings.repeat === "track" ? "none" : "track"; setLoop(repeat); await saveAudioSettings({ ...audioSettings, repeat }); };
  const setSleep = async (minutes: number | null) => {
    if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    if (minutes) { sleepTimerRef.current = setTimeout(() => audio.stop(), minutes * 60 * 1000); }
    await saveAudioSettings({ ...audioSettings, sleepMinutes: minutes });
  };
  const toggleBookmark = async (id: string) => { const next = bookmarks.includes(id) ? bookmarks.filter((item) => item !== id) : [...bookmarks, id]; setBookmarks(next); await noorStorage.setBookmarks(next); };
  const markRead = (id: string) => { setLastRead(id); void noorStorage.setLastRead(id); };

  return <SafeAreaView style={[styles.safe, { backgroundColor: colors.ivory }]} edges={["top"]}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <View style={styles.top}><NoorMark compact /><View><Text style={[styles.kicker, { color: colors.gold }]}>المصحف الشريف</Text><Text style={[styles.heading, { color: colors.ink }]}>القرآن الكريم</Text></View></View>
    {showBismillah && <View style={{padding: 12, borderRadius: 16, margin: 10, backgroundColor: "#DDF1E9", borderColor: "#0F6B55"}}><Text style={{color: "#183A33", fontSize: 18, fontWeight: "600", textAlign: "right"}}>بِسْمِ اللَّهِ الرَّحْمَـٰنِ الرَّحِيمِ</Text></View>}
    <View style={[styles.search, { backgroundColor: colors.mint }]}><Ionicons name="search-outline" size={20} color={colors.emerald} /><TextInput value={query} onChangeText={setQuery} placeholder="ابحث في السور والآيات" placeholderTextColor={colors.muted} style={[styles.input, { color: colors.ink }]} textAlign="right" /></View>
    <SectionTitle eyebrow="تلاوات موثوقة" title="اختر القارئ" />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.readers}>{QURAN_READERS.map((item) => <Pressable key={item.id} disabled={!item.available} onPress={() => void changeReader(item.id)} style={[styles.readerChip, { backgroundColor: reader.id === item.id ? colors.emerald : colors.mint, opacity: item.available ? 1 : 0.55 }]}><Text style={[styles.readerName, { color: reader.id === item.id ? "#fff" : colors.emerald }]}>{item.name}</Text><Text style={[styles.readerCoverage, { color: reader.id === item.id ? "#DDEFE8" : colors.muted }]}>{item.coverage}</Text></Pressable>)}</ScrollView>
    <View style={[styles.readerInfo, { backgroundColor: colors.mint }]}><Ionicons name={reader.available ? "checkmark-circle-outline" : "information-circle-outline"} size={18} color={colors.emerald} /><Text style={[styles.readerInfoText, { color: colors.ink }]}>{reader.available ? `${reader.name} · ${reader.coverage} · المصدر: ${reader.source}` : reader.unavailableReason}</Text></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.surahs}>{(surahs.length ? surahs : [{ number: 1, name: "الفاتحة", englishName: "Al-Faatiha", numberOfAyahs: 7, revelationType: "Meccan" }]).slice(0, 114).map((item) => <Pressable key={item.number} onPress={() => { setSelectedSurah(item.number); setQuery(""); }} style={[styles.surahChip, { backgroundColor: selectedSurah === item.number && !query ? colors.emerald : colors.mint }]}><Text style={[styles.surahChipText, { color: selectedSurah === item.number && !query ? "#fff" : colors.emerald }]}>{item.number}. {item.name.replace(/^سُورَةُ\s*/, "")}</Text></Pressable>)}</ScrollView>
    <View style={[styles.progress, { borderColor: colors.line, backgroundColor: colors.ivory }]}><View><Text style={[styles.progressLabel, { color: colors.muted }]}>آخر موضع قراءة</Text><Text style={[styles.progressTitle, { color: colors.ink }]}>{lastRead} · وردك {goal} آية يوميًا</Text></View><Ionicons name="bookmark" size={22} color={colors.gold} /></View>
    {audio.url ? <View style={[styles.audio, { backgroundColor: colors.emerald }]}><View style={styles.audioCopy}><Text style={styles.audioTitle}>{reader.name}</Text><Text style={styles.audioStatus}>{audio.playing ? "تعمل الآن" : "متوقفة مؤقتًا"} · {Math.round(audio.currentTime)}ث</Text><View style={styles.controls}><Pressable onPress={() => void setRepeat()}><Text style={styles.controlText}>{audioSettings.repeat === "track" ? "تكرار: نعم" : "تكرار: لا"}</Text></Pressable><Pressable onPress={() => void setSleep(audioSettings.sleepMinutes ? null : 30)}><Text style={styles.controlText}>{audioSettings.sleepMinutes ? `مؤقت ${audioSettings.sleepMinutes}د` : "مؤقت النوم"}</Text></Pressable></View></View><Pressable onPress={audio.toggle} style={styles.audioButton}><Ionicons name={audio.playing ? "pause" : "play"} size={18} color={colors.emerald} /></Pressable></View> : null}
    {audio.url ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.speedRow}>{speedOptions.map((speed) => <Pressable key={speed} onPress={() => void setSpeed(speed)} style={[styles.speedChip, { backgroundColor: audioSettings.rate === speed ? colors.gold : colors.mint }]}><Text style={[styles.speedText, { color: audioSettings.rate === speed ? "#fff" : colors.emerald }]}>{speed}x</Text></Pressable>)}{sleepOptions.map((minutes) => <Pressable key={minutes} onPress={() => void setSleep(minutes)} style={[styles.speedChip, { backgroundColor: audioSettings.sleepMinutes === minutes ? colors.gold : colors.mint }]}><Text style={[styles.speedText, { color: audioSettings.sleepMinutes === minutes ? "#fff" : colors.emerald }]}>{minutes}د</Text></Pressable>)}</ScrollView> : null}
    {error ? <View style={[styles.notice, { backgroundColor: colors.mint }]}><Ionicons name="cloud-offline-outline" size={18} color={colors.emerald} /><Text style={[styles.noticeText, { color: colors.ink }]}>{error}</Text></View> : null}
    <SectionTitle eyebrow={query ? "نتائج البحث من المصدر" : surah ? `${surah.name} · ${surah.numberOfAyahs} آية` : "جارٍ التحميل"} title={query ? "نتائج البحث" : "آيات السورة"} />
    {!query && surah ? <Pressable onPress={playSurah} style={[styles.surahPlay, { backgroundColor: colors.emerald }]}><Ionicons name="play" size={17} color="#fff" /><Text style={styles.surahPlayText}>استماع إلى السورة كاملة بصوت {reader.name}</Text></Pressable> : null}
    <View style={[styles.mushafCard, { backgroundColor: colors.ivory, borderColor: colors.line }]}><Text style={[styles.mushafText, { color: colors.ink }]}>{visibleAyahs.map((item) => <Text key={item.id} onPress={() => markRead(item.id)}>{item.text} <Text onPress={() => void playAyah(item.id)} style={{ color: colors.gold }}>﴿{item.numberInSurah}﴾ </Text></Text>)}</Text><Text style={[styles.mushafHint, { color: colors.muted }]}>اضغط على رقم الآية لبدء التلاوة من موضع محدد</Text>{visibleAyahs.map((item) => <View key={`tools-${item.id}`} style={styles.inlineTools}><Text style={[styles.inlineReference, { color: colors.muted }]}>{item.surahName} · {item.numberInSurah}</Text><View style={styles.actions}><Pressable onPress={() => void toggleBookmark(item.id)}><Ionicons name={bookmarks.includes(item.id) ? "bookmark" : "bookmark-outline"} size={18} color={colors.gold} /></Pressable><Pressable onPress={() => void Share.share({ message: `${item.text}\n${item.surahName} ${item.numberInSurah}\nالمصدر: Al Quran Cloud` })}><Ionicons name="share-outline" size={17} color={colors.muted} /></Pressable><Pressable onPress={() => void playAyah(item.id)}><Ionicons name="play-circle-outline" size={19} color={colors.emerald} /></Pressable><Pressable onPress={() => void Linking.openURL(`https://quran.com/${item.id}`)}><Text style={[styles.tafsirLink, { color: colors.emerald }]}>التفسير</Text></Pressable></View></View>)}{visibleAyahs.some((item) => item.tafsir) ? <View style={styles.tafsirList}>{visibleAyahs.filter((item) => item.tafsir).map((item) => <Text key={`tafsir-${item.id}`} style={[styles.tafsir, { color: colors.muted }]}><Text style={{ color: colors.gold, fontWeight: "800" }}>الآية {item.numberInSurah}: </Text>{item.tafsir}</Text>)}</View> : null}</View>
    {showSadaqallah && <View style={{padding: 12, borderRadius: 16, margin: 10, backgroundColor: "#0F6B55", color: "#FFFFFF"}}><Text style={{color: "#FFFFFF", fontSize: 18, fontWeight: "600", textAlign: "right"}}>صَدَقَ اللهُ الْعَظِيمُ</Text></View>}
    <View style={[styles.limit, { backgroundColor: colors.mint }]}><Ionicons name="information-circle-outline" size={20} color={colors.emerald} /><Text style={[styles.limitText, { color: colors.ink }]}>{sourceNote} النصوص والتلاوات تأتي من مصادر موثوقة موضحة في المشغل، ولا نضيف روابط غير متحقق منها.</Text></View>
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { padding: 20, paddingBottom: 35 }, top: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }, kicker: { textAlign: "right", fontSize: 12, fontWeight: "700" }, heading: { textAlign: "right", fontSize: 25, fontWeight: "800", marginTop: 2 }, search: { minHeight: 49, borderRadius: 16, paddingHorizontal: 14, flexDirection: "row-reverse", alignItems: "center", gap: 8 }, input: { flex: 1, fontSize: 13 }, readers: { gap: 8, paddingBottom: 4, flexDirection: "row-reverse" }, readerChip: { paddingHorizontal: 13, paddingVertical: 10, borderRadius: 16, minWidth: 145 }, readerName: { textAlign: "right", fontSize: 12, fontWeight: "800" }, readerCoverage: { textAlign: "right", fontSize: 9, marginTop: 4 }, readerInfo: { borderRadius: 14, padding: 11, flexDirection: "row-reverse", gap: 7, alignItems: "flex-start", marginTop: 8 }, readerInfoText: { flex: 1, textAlign: "right", fontSize: 10, lineHeight: 16 }, surahs: { gap: 8, paddingVertical: 13, flexDirection: "row-reverse" }, surahChip: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 18 }, surahChipText: { fontSize: 11, fontWeight: "800" }, progress: { borderWidth: 1, borderRadius: 18, padding: 14, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }, progressLabel: { fontSize: 11, textAlign: "right" }, progressTitle: { fontSize: 14, fontWeight: "800", textAlign: "right", marginTop: 3 }, audio: { borderRadius: 18, padding: 13, marginTop: 12, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }, audioCopy: { flex: 1 }, audioTitle: { color: "#fff", fontWeight: "800", textAlign: "right", fontSize: 13 }, audioStatus: { color: "#CFE7DE", textAlign: "right", fontSize: 10, marginTop: 3 }, audioButton: { backgroundColor: "#fff", width: 36, height: 36, borderRadius: 13, alignItems: "center", justifyContent: "center" }, controls: { flexDirection: "row-reverse", gap: 10, marginTop: 8 }, controlText: { color: "#E5F3EE", fontSize: 10, fontWeight: "800" }, speedRow: { gap: 7, paddingTop: 8, flexDirection: "row-reverse" }, speedChip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 12 }, speedText: { fontSize: 10, fontWeight: "800" }, surahPlay: { borderRadius: 15, padding: 13, flexDirection: "row-reverse", justifyContent: "center", alignItems: "center", gap: 7, marginBottom: 10 }, surahPlayText: { color: "#fff", fontSize: 12, fontWeight: "800" }, notice: { padding: 12, borderRadius: 14, marginTop: 12, flexDirection: "row-reverse", gap: 8 }, noticeText: { flex: 1, textAlign: "right", fontSize: 11, lineHeight: 17 }, mushafCard: { borderWidth: 1, borderRadius: 22, padding: 17, marginBottom: 10 }, mushafText: { textAlign: "right", fontSize: 23, lineHeight: 46, fontWeight: "500" }, mushafHint: { textAlign: "right", fontSize: 10, marginTop: 14 }, inlineTools: { minHeight: 35, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#D9E8E2", marginTop: 8, paddingTop: 7 }, inlineReference: { fontSize: 10, fontWeight: "700" }, tafsirList: { marginTop: 12, borderTopWidth: 1, borderTopColor: "#D9E8E2", paddingTop: 5 }, tafsir: { fontSize: 12, lineHeight: 20, textAlign: "right", marginTop: 10 }, actions: { flexDirection: "row", gap: 12 }, playButton: { flexDirection: "row-reverse", gap: 5, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, alignItems: "center" }, playText: { fontSize: 11, fontWeight: "800" }, tafsirLink: { fontSize: 11, fontWeight: "800" }, limit: { padding: 14, borderRadius: 18, marginTop: 12, flexDirection: "row-reverse", gap: 8, alignItems: "flex-start" }, limitText: { flex: 1, fontSize: 11, lineHeight: 18, textAlign: "right" } });
