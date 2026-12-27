import { NextResponse } from "next/server";
import crypto from "crypto";
import { generateId, readStore, writeStore } from "@/lib/store";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = readStore();
  return NextResponse.json({ subscribers: store.subscribers });
}

export async function POST(req: Request) {
  const body = await req.json();
  const email = String(body.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }
  const store = readStore();
  const existing = store.subscribers.find((s) => s.email === email);
  if (!existing) {
    store.subscribers.unshift({
      id: generateId(),
      email,
      locale: String(body.locale || "fr"),
      token: crypto.randomBytes(16).toString("hex"),
      createdAt: new Date().toISOString(),
    });
    writeStore(store);
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
