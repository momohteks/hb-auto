"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Locale, getMessages } from "@/lib/i18n";

type AccentTheme = "blue" | "red";
type ColorMode = "light" | "dark";

interface AppContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  accent: AccentTheme;
  setAccent: (a: AccentTheme) => void;
  colorMode: ColorMode;
  toggleColorMode: () => void;
  t: ReturnType<typeof getMessages>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
  initialAccent = "blue",
}: {
  children: React.ReactNode;
  initialAccent?: AccentTheme;
}) {
  const [locale, setLocaleState] = useState<Locale>("fr");
  const [accent, setAccentState] = useState<AccentTheme>(initialAccent);
  const [colorMode, setColorModeState] = useState<ColorMode>("light");

  useEffect(() => {
    const savedLocale = localStorage.getItem("hbauto_locale") as Locale | null;
    if (savedLocale && ["fr", "en", "sl", "sr"].includes(savedLocale)) {
      setLocaleState(savedLocale);
    }
    const savedAccent = localStorage.getItem("hbauto_accent") as AccentTheme | null;
    if (savedAccent === "blue" || savedAccent === "red") {
      setAccentState(savedAccent);
    }
    const savedMode = localStorage.getItem("hbauto_mode") as ColorMode | null;
    if (savedMode === "light" || savedMode === "dark") {
      setColorModeState(savedMode);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-accent", accent);
  }, [accent]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", colorMode === "dark");
  }, [colorMode]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    localStorage.setItem("hbauto_locale", l);
  };

  const setAccent = (a: AccentTheme) => {
    setAccentState(a);
    localStorage.setItem("hbauto_accent", a);
  };

  const toggleColorMode = () => {
    setColorModeState((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("hbauto_mode", next);
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{ locale, setLocale, accent, setAccent, colorMode, toggleColorMode, t: getMessages(locale) }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
