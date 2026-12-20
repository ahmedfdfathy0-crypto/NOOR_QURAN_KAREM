import { Ionicons } from "@expo/vector-icons";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { NOOR } from "@/core";
import { useNoorTheme } from "@/lib/noor-theme";

export function NoorMark({ compact = false }: { compact?: boolean }) {
  return <View style={[styles.mark, compact && styles.markCompact]}><Text style={styles.markMoon}>☾</Text><View><Text style={styles.brand}>{NOOR.name}</Text>{!compact && <Text style={styles.brandLatin}>{NOOR.latinName}</Text>}</View></View>;
}

export function SectionTitle({ title, eyebrow }: { title: string; eyebrow?: string }) {
  const { colors } = useNoorTheme();
  return <View style={styles.sectionTitle}>{eyebrow ? <Text style={[styles.eyebrow, { color: colors.gold }]}>{eyebrow}</Text> : null}<Text style={[styles.title, { color: colors.ink }]}>{title}</Text><View style={styles.goldLine} /></View>;
}

export function SoftCard({ children, style, onPress }: { children: React.ReactNode; style?: object; onPress?: () => void }) {
  const { colors } = useNoorTheme();
  const [scale] = useState(() => new Animated.Value(1));
  const animate = (value: number) => Animated.spring(scale, { toValue: value, useNativeDriver: true, speed: 24, bounciness: 3 }).start();
  const content = <Animated.View style={[styles.card, { backgroundColor: colors.ivory, borderColor: colors.line, transform: [{ scale }] }, style]}>{children}</Animated.View>;
  return onPress ? <Pressable onPress={onPress} onPressIn={() => animate(0.985)} onPressOut={() => animate(1)}>{content}</Pressable> : content;
}

export function IconCircle({ name, color = NOOR.colors.emerald, size = 42 }: { name: keyof typeof Ionicons.glyphMap; color?: string; size?: number }) {
  return <View style={[styles.iconCircle, { backgroundColor: `${color}16`, width: size, height: size, borderRadius: size / 2 }]}><Ionicons name={name} size={size * 0.48} color={color} /></View>;
}

const styles = StyleSheet.create({
  mark: { flexDirection: "row-reverse", alignItems: "center", gap: 9 },
  markCompact: { gap: 6 },
  markMoon: { color: NOOR.colors.gold, fontSize: 30, lineHeight: 30, transform: [{ rotate: "-22deg" }] },
  brand: { color: NOOR.colors.emerald, fontSize: 22, fontWeight: "800", textAlign: "right" },
  brandLatin: { color: NOOR.colors.gold, fontSize: 9, letterSpacing: 2, fontWeight: "700", textAlign: "right" },
  sectionTitle: { marginTop: 18, marginBottom: 12 },
  eyebrow: { color: NOOR.colors.gold, fontSize: 12, fontWeight: "700", marginBottom: 3, textAlign: "right" },
  title: { color: NOOR.colors.ink, fontSize: 22, fontWeight: "800", textAlign: "right" },
  goldLine: { width: 38, height: 3, backgroundColor: NOOR.colors.gold, marginTop: 8, marginLeft: "auto", borderRadius: 2 },
  card: { backgroundColor: "#FFFFFF", borderColor: NOOR.colors.line, borderWidth: 1, borderRadius: 22, padding: 16, shadowColor: "#12352C", shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
  iconCircle: { alignItems: "center", justifyContent: "center" },
});

export const ui = styles;
