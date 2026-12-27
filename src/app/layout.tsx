import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { Header } from "@/components/Header";
import { readStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "HB AUTO — Petites annonces automobiles",
  description:
    "Véhicules d'occasion sélectionnés par HB AUTO entre la France, la Slovénie et la Serbie. Prix HT et TTC transparents.",
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = readStore();
  return (
    <html lang="fr" data-accent={store.settings.accentTheme || "blue"}>
      <body className="min-h-screen bg-surface-base text-slate-900 antialiased">
        <AppProvider initialAccent={store.settings.accentTheme || "blue"}>
          <Header />
          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
            {children}
          </main>
          <footer className="mt-16 border-t border-slate-200/80 bg-white py-8 text-center text-xs text-slate-500">
            <div className="mx-auto max-w-6xl px-4">
              <p className="font-semibold text-slate-700">HB AUTO</p>
              <p className="mt-1">{store.settings.address}</p>
              <p className="mt-2">© {new Date().getFullYear()} HB AUTO</p>
            </div>
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}
