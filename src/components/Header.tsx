"use client";

import Link from "next/link";
import { ShieldCheck, Moon, Sun } from "lucide-react";
import { LOCALES } from "@/lib/i18n";
import { useApp } from "./AppProvider";

export function Header() {
  const { locale, setLocale, colorMode, toggleColorMode, t } = useApp();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-[var(--color-accent)]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary font-black text-white shadow-sm">
            HB
          </div>
          <div className="leading-tight">
            <div className="text-lg font-extrabold tracking-tight text-brand-primary">
              HB <span className="text-[var(--color-accent)]">AUTO</span>
            </div>
            <div className="text-[10px] font-semibold tracking-widest text-slate-500 dark:text-slate-400">
              FR · SI · RS · ME
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Dark / Light mode toggle */}
          <button
            type="button"
            onClick={toggleColorMode}
            aria-label={colorMode === "dark" ? "Mode clair" : "Mode sombre"}
            title={colorMode === "dark" ? "Mode clair" : "Mode sombre"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-400 dark:hover:bg-slate-700"
          >
            {colorMode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Language switcher */}
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as typeof locale)}
            aria-label="Language"
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[var(--color-accent)] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {LOCALES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            <span className="hidden sm:inline">{t.admin}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
