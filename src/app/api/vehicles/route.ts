import { NextResponse } from "next/server";
import { generateId, readStore, slugify, writeStore } from "@/lib/store";
import { isAdminAuthenticated } from "@/lib/auth";
import { sendNewVehicleAlert } from "@/lib/mailer";

export async function GET() {
  const store = readStore();
  return NextResponse.json({ vehicles: store.vehicles });
}

export async function POST(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const store = readStore();
  const now = new Date().toISOString();

  const priceExclVat = Number(body.priceExclVat || 0);
  const priceInclVat = Number(body.priceInclVat || 0);
  const title = String(body.title || `${body.make || ""} ${body.model || ""}`).trim();

  const vehicle = {
    id: generateId(),
    slug: slugify(title) || generateId().slice(0, 8),
    title,
    make: String(body.make || "").trim(),
    model: String(body.model || "").trim(),
    year: Number(body.year || new Date().getFullYear()),
    mileage: Number(body.mileage || 0),
    fuel: String(body.fuel || "Essence"),
    transmission: String(body.transmission || "Manuelle"),
    powerHp: Number(body.powerHp || 0),
    color: String(body.color || ""),
    doors: Number(body.doors || 5),
    priceExclVat,
    priceInclVat,
    vatRecoverable: Boolean(body.vatRecoverable),
    status: (body.status || "available") as "available" | "reserved" | "sold",
    description: String(body.description || ""),
    images: Array.isArray(body.images) ? body.images : [],
    createdAt: now,
    updatedAt: now,
  };

  store.vehicles.unshift(vehicle);
  writeStore(store);

  if (store.settings.autoSendAlerts && vehicle.status === "available") {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    sendNewVehicleAlert(store.settings, vehicle, store.subscribers, siteUrl).catch((err) =>
      console.error("Alert send error:", err)
    );
  }

  return NextResponse.json({ vehicle }, { status: 201 });
}
