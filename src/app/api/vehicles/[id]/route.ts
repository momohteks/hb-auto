import { NextResponse } from "next/server";
import { readStore, slugify, writeStore } from "@/lib/store";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const store = readStore();
  const vehicle = store.vehicles.find(
    (v) => v.id === params.id || v.slug === params.id
  );
  if (!vehicle) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ vehicle });
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const store = readStore();
  const idx = store.vehicles.findIndex((v) => v.id === params.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const current = store.vehicles[idx];
  const title = String(body.title ?? current.title).trim();

  const updated = {
    ...current,
    ...body,
    id: current.id,
    title,
    slug: slugify(title) || current.slug,
    year: Number(body.year ?? current.year),
    mileage: Number(body.mileage ?? current.mileage),
    powerHp: Number(body.powerHp ?? current.powerHp),
    doors: Number(body.doors ?? current.doors),
    priceExclVat: Number(body.priceExclVat ?? current.priceExclVat),
    priceInclVat: Number(body.priceInclVat ?? current.priceInclVat),
    vatRecoverable: Boolean(body.vatRecoverable ?? current.vatRecoverable),
    images: Array.isArray(body.images) ? body.images : current.images,
    updatedAt: new Date().toISOString(),
  };

  store.vehicles[idx] = updated;
  writeStore(store);
  return NextResponse.json({ vehicle: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = readStore();
  store.vehicles = store.vehicles.filter((v) => v.id !== params.id);
  writeStore(store);
  return NextResponse.json({ ok: true });
}
