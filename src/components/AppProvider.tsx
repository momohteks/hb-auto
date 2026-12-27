"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Locale, getMessages } from "@/lib/i18n";

type AccentTheme = "blue" | "red";

interface AppContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  accent: AccentTheme;
  setAccent: (a: AccentTheme) => void;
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

  useEffect(() => {
    const savedLocale = localStorage.getItem("hbauto_locale") as Locale | null;
    if (savedLocale && ["fr", "en", "sl", "sr"].includes(savedLocale)) {
      setLocaleState(savedLocale);
    }
    const savedAccent = localStorage.getItem("hbauto_accent") as AccentTheme | null;
    if (savedAccent === "blue" || savedAccent === "red") {
      setAccentState(savedAccent);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-accent", accent);
  }, [accent]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    localStorage.setItem("hbauto_locale", l);
  };

  const setAccent = (a: AccentTheme) => {
    setAccentState(a);
    localStorage.setItem("hbauto_accent", a);
  };

  return (
    <AppContext.Provider
      value={{ locale, setLocale, accent, setAccent, t: getMessages(locale) }}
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
