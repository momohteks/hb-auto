"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Car, Phone, MessageCircle, Send, ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import type { Vehicle } from "@/lib/store";
import { useApp } from "./AppProvider";

export function VehicleDetailClient({
  vehicle,
  phone,
  whatsapp,
}: {
  vehicle: Vehicle;
  phone: string;
  whatsapp: string;
}) {
  const { t } = useApp();
  const [activeImg, setActiveImg] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const imageCount = vehicle.images.length;
  const goPrev = useCallback(() => {
    if (imageCount <= 1) return;
    setActiveImg((prev) => (prev - 1 + imageCount) % imageCount);
  }, [imageCount]);
  const goNext = useCallback(() => {
    if (imageCount <= 1) return;
    setActiveImg((prev) => (prev + 1) % imageCount);
  }, [imageCount]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen, goPrev, goNext]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [message, setMessage] = useState(
    `Bonjour, je suis intéressé(e) par : ${vehicle.title} (${vehicle.year}).`
  );
  const [website, setWebsite] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vehicleId: vehicle.id,
        vehicleTitle: vehicle.title,
        name,
        email,
        phone: userPhone,
        message,
        website,
      }),
    });
    setSending(false);
    if (res.ok) {
      setSent(true);
      setName("");
      setEmail("");
      setUserPhone("");
    }
  };

  const cleanWa = whatsapp.replace(/[^\d]/g, "");
  const waText = encodeURIComponent(
    `Bonjour HB AUTO, je suis intéressé par ${vehicle.title} (${vehicle.priceInclVat.toLocaleString("fr-FR")} € TTC).`
  );

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[var(--color-accent)]"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.backToCatalog}
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Photos & Specs */}
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <div className="bento-card overflow-hidden">
            <div className="group relative aspect-[4/3] bg-slate-100 sm:aspect-[16/10]">
              {vehicle.images[activeImg] ? (
                <>
                  <img
                    src={vehicle.images[activeImg]}
                    alt={vehicle.title}
                    onClick={() => setZoomOpen(true)}
                    className="h-full w-full cursor-zoom-in object-cover transition duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Zoomer la photo"
                    className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-sm transition hover:bg-black/60 group-hover:opacity-100"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  {imageCount > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Photo précédente"
                        className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/60"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Photo suivante"
                        className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/60"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/45 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                        {activeImg + 1} / {imageCount}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-300">
                  <Car className="h-20 w-20" />
                </div>
              )}
            </div>
            {vehicle.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-3">
                {vehicle.images.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImg(i)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${
                      i === activeImg
                        ? "border-[var(--color-accent)]"
                        : "border-transparent opacity-70"
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bento-card p-6">
            <h2 className="text-lg font-bold text-brand-primary">{t.specifications}</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: t.year, val: vehicle.year },
                { label: t.mileage, val: `${vehicle.mileage.toLocaleString("fr-FR")} km` },
                { label: t.fuel, val: vehicle.fuel },
                { label: t.transmission, val: vehicle.transmission },
                { label: t.power, val: `${vehicle.powerHp} ch` },
                { label: t.color, val: vehicle.color || "-" },
                { label: t.doors, val: vehicle.doors },
                {
                  label: t.priceExclVat,
                  val: `${vehicle.priceExclVat.toLocaleString("fr-FR")} €`,
                },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-slate-50 p-3">
                  <div className="text-[11px] font-medium text-slate-500">{item.label}</div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900">{item.val}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bento-card p-6">
            <h2 className="text-lg font-bold text-brand-primary">{t.description}</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {vehicle.description}
            </p>
          </div>
        </div>

        {/* Right: Price & Multi-channel Contact */}
        <div className="min-w-0 space-y-4">
          <div className="bento-card p-6">
            <h1 className="text-xl font-extrabold text-brand-primary">{vehicle.title}</h1>
            <div className="mt-4 rounded-2xl bg-[var(--color-accent-soft)] p-4">
              <div className="text-2xl font-extrabold text-[var(--color-accent)]">
                {vehicle.priceInclVat.toLocaleString("fr-FR")} €{" "}
                <span className="text-sm font-semibold">{t.priceInclVat}</span>
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-700">
                {vehicle.priceExclVat.toLocaleString("fr-FR")} € {t.priceExclVat}
              </div>
              {vehicle.vatRecoverable && (
                <span className="mt-2 inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-800">
                  {t.vatRecoverable}
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <a
                href={`tel:${phone}`}
                className="btn-secondary py-2.5 text-xs"
              >
                <Phone className="h-4 w-4 text-[var(--color-accent)]" />
                {t.callNow}
              </a>
              <a
                href={`https://wa.me/${cleanWa}?text=${waText}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                {t.whatsapp}
              </a>
            </div>
          </div>

          <div className="bento-card p-6">
            <h2 className="text-base font-bold text-brand-primary">{t.contactSeller}</h2>
            {sent ? (
              <p className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
                {t.messageSent}
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                {/* Honeypot */}
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.yourName}
                  className="input-field"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.yourEmail}
                  className="input-field"
                />
                <input
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  placeholder={t.yourPhone}
                  className="input-field"
                />
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.yourMessage}
                  className="input-field"
                />
                <button type="submit" disabled={sending} className="btn-primary w-full">
                  <Send className="h-4 w-4" />
                  {t.sendMessage}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {zoomOpen && vehicle.images[activeImg] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Fermer le zoom"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30"
          >
            <X className="h-5 w-5" />
          </button>

          {imageCount > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Photo précédente"
                className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Photo suivante"
                className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <img
            src={vehicle.images[activeImg]}
            alt={vehicle.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />

          {imageCount > 1 && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm font-semibold text-white">
              {activeImg + 1} / {imageCount}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
