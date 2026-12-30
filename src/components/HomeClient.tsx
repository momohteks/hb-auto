"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Car, Mail, Phone, Search, ArrowRight, Bell, MessageCircle } from "lucide-react";
import type { Vehicle } from "@/lib/store";
import { useApp } from "./AppProvider";

interface PublicSettings {
  phone: string;
  whatsapp: string;
  contactEmail: string;
  address: string;
}

export function HomeClient({
  vehicles,
  settings,
}: {
  vehicles: Vehicle[];
  settings: PublicSettings;
}) {
  const { locale, t } = useApp();
  const [query, setQuery] = useState("");
  const [fuelFilter, setFuelFilter] = useState("");
  const [transmissionFilter, setTransmissionFilter] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [maxMileage, setMaxMileage] = useState("");
  const [email, setEmail] = useState("");
  const [subDone, setSubDone] = useState(false);
  const [subLoading, setSubLoading] = useState(false);

  const fuels = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.fuel).filter(Boolean))),
    [vehicles]
  );

  const transmissions = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.transmission).filter(Boolean))),
    [vehicles]
  );

  const filtered = useMemo(() => {
    const budgetNum = maxBudget ? Number(maxBudget) : 0;
    const mileageNum = maxMileage ? Number(maxMileage) : 0;
    return vehicles.filter((v) => {
      const matchQuery =
        !query ||
        `${v.title} ${v.make} ${v.model}`.toLowerCase().includes(query.toLowerCase());
      const matchFuel = !fuelFilter || v.fuel === fuelFilter;
      const matchTransmission =
        !transmissionFilter || v.transmission === transmissionFilter;
      const matchBudget = !budgetNum || v.priceInclVat <= budgetNum;
      const matchMileage = !mileageNum || v.mileage <= mileageNum;
      return matchQuery && matchFuel && matchTransmission && matchBudget && matchMileage;
    });
  }, [vehicles, query, fuelFilter, transmissionFilter, maxBudget, maxMileage]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubLoading(true);
    const res = await fetch("/api/subscribers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, locale }),
    });
    setSubLoading(false);
    if (res.ok) {
      setSubDone(true);
      setEmail("");
    }
  };

  const cleanWa = settings.whatsapp.replace(/[^\d]/g, "");

  return (
    <div className="space-y-8">
      {/* Bento Hero Section */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="bento-card flex flex-col justify-between bg-brand-primary p-7 text-white md:col-span-2 md:p-10">
          <div>
            <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
              {t.brandTagline}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t.heroTitle}
            </h1>
            <p className="mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
              {t.heroSubtitle}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#catalog" className="btn-primary">
              {t.browseVehicles}
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Phone className="h-4 w-4" />
              {settings.phone}
            </a>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="bento-card flex flex-col justify-between bg-[var(--color-accent-soft)] p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Bell className="h-4 w-4 text-[var(--color-accent)]" />
              {t.newsletterTitle}
            </div>
            <p className="mt-1 text-xs text-slate-600">{t.newsletterSubtitle}</p>
            {subDone ? (
              <p className="mt-3 rounded-xl bg-white/80 p-2.5 text-xs font-semibold text-emerald-700">
                {t.subscribedOk}
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-3 flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="input-field py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={subLoading}
                  className="btn-primary shrink-0 px-3.5 py-2 text-xs"
                >
                  {t.subscribe}
                </button>
              </form>
            )}
          </div>

          <div className="bento-card flex items-center justify-between gap-2 p-5">
            <a
              href={`mailto:${settings.contactEmail}`}
              className="flex flex-1 flex-col items-center gap-1 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <Mail className="h-4 w-4 text-[var(--color-accent)]" />
              Email
            </a>
            <a
              href={`tel:${settings.phone}`}
              className="flex flex-1 flex-col items-center gap-1 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <Phone className="h-4 w-4 text-[var(--color-accent)]" />
              {t.callNow}
            </a>
            <a
              href={`https://wa.me/${cleanWa}`}
              target="_blank"
              rel="noreferrer"
              className="flex flex-1 flex-col items-center gap-1 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section id="catalog" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-brand-primary">
              {t.latestVehicles}
            </h2>
            <p className="text-xs text-slate-500">
              {filtered.length} {t.vehiclesCount}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bento-card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="input-field pl-10"
            />
          </div>
          <select
            value={fuelFilter}
            onChange={(e) => setFuelFilter(e.target.value)}
            className="input-field"
          >
            <option value="">{t.allFuel}</option>
            {fuels.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <select
            value={transmissionFilter}
            onChange={(e) => setTransmissionFilter(e.target.value)}
            className="input-field"
          >
            <option value="">{t.allTransmission}</option>
            {transmissions.map((tr) => (
              <option key={tr} value={tr}>
                {tr}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            step={500}
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            placeholder="Budget max (€)"
            className="input-field"
          />
          <input
            type="number"
            min={0}
            step={10000}
            value={maxMileage}
            onChange={(e) => setMaxMileage(e.target.value)}
            placeholder="Km max"
            className="input-field"
          />
        </div>

        {/* Vehicle Cards Grid */}
        {filtered.length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-slate-500">
            {t.noVehicles}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((v) => (
              <Link
                key={v.id}
                href={`/vehicles/${v.id}`}
                className="bento-card group flex flex-col overflow-hidden hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] bg-slate-100">
                  {v.images[0] ? (
                    <img
                      src={v.images[0]}
                      alt={v.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <Car className="h-14 w-14" />
                    </div>
                  )}
                  {v.vatRecoverable && (
                    <div className="absolute left-3 top-3 flex gap-2">
                      <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-sm">
                        {t.vatRecoverable}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-[var(--color-accent)]">
                      {v.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {v.year} · {v.mileage.toLocaleString("fr-FR")} km · {v.fuel} ·{" "}
                      {v.transmission}
                    </p>
                  </div>
                  <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
                    <div>
                      <div className="text-lg font-extrabold text-[var(--color-accent)]">
                        {v.priceInclVat.toLocaleString("fr-FR")} €{" "}
                        <span className="text-xs font-semibold text-slate-500">
                          {t.priceInclVat}
                        </span>
                      </div>
                      <div className="text-xs font-medium text-slate-500">
                        {v.priceExclVat.toLocaleString("fr-FR")} € {t.priceExclVat}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-brand-primary group-hover:translate-x-0.5 transition">
                      {t.details} →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
