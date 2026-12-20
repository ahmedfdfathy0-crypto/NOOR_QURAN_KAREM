import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { NOOR, type ThemeMode } from "@/core";
import { noorStorage } from "@/lib/noor-storage";

type NoorColors = { [key in keyof typeof NOOR.colors]: string };
const ThemeContext = createContext<{ mode: ThemeMode; colors: NoorColors; toggle: () => void }>({ mode: "light", colors: NOOR.colors, toggle: () => undefined });

export function NoorThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("light");
  useEffect(() => { noorStorage.getTheme().then(setMode); }, []);
  const colors = useMemo(() => mode === "dark" ? { ...NOOR.colors, ivory: "#050706", ink: "#FFFFFF", muted: "#B4C5BE", line: "#243A32", nightCard: "#111815" } : NOOR.colors, [mode]);
  const toggle = () => setMode((current) => { const next = current === "light" ? "dark" : "light"; void noorStorage.setTheme(next); return next; });
  return <ThemeContext.Provider value={{ mode, colors, toggle }}>{children}</ThemeContext.Provider>;
}

export const useNoorTheme = () => useContext(ThemeContext);
