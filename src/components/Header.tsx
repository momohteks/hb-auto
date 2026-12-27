"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { LOCALES } from "@/lib/i18n";
import { useApp } from "./AppProvider";

export function Header() {
  const { locale, setLocale, accent, setAccent, t } = useApp();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-[var(--color-accent)]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary font-black text-white shadow-sm">
            HB
          </div>
          <div className="leading-tight">
            <div className="text-lg font-extrabold tracking-tight text-brand-primary">
              HB <span className="text-[var(--color-accent)]">AUTO</span>
            </div>
            <div className="text-[10px] font-semibold tracking-widest text-slate-500">
              FR · SI · RS
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme accent switcher: Blue / Red */}
          <div
            className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1"
            title="Accent theme"
          >
            <button
              type="button"
              onClick={() => setAccent("blue")}
              aria-label={t.themeBlue}
              className={`h-5 w-5 rounded-full bg-blue-600 transition-transform ${
                accent === "blue" ? "scale-110 ring-2 ring-blue-300 ring-offset-1" : "opacity-60"
              }`}
            />
            <button
              type="button"
              onClick={() => setAccent("red")}
              aria-label={t.themeRed}
              className={`h-5 w-5 rounded-full bg-red-600 transition-transform ${
                accent === "red" ? "scale-110 ring-2 ring-red-300 ring-offset-1" : "opacity-60"
              }`}
            />
          </div>

          {/* Language switcher */}
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as typeof locale)}
            aria-label="Language"
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[var(--color-accent)] focus:outline-none"
          >
            {LOCALES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            <span className="hidden sm:inline">{t.admin}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
