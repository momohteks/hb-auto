import { NextResponse } from "next/server";
import { generateId, readStore, writeStore } from "@/lib/store";
import { sendMailIfConfigured } from "@/lib/mailer";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = readStore();
  return NextResponse.json({ messages: store.messages });
}

export async function POST(req: Request) {
  const body = await req.json();
  if (body.website) {
    // Honeypot anti-spam
    return NextResponse.json({ ok: true });
  }
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();
  if (!name || !email || !message) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const store = readStore();
  const entry = {
    id: generateId(),
    vehicleId: body.vehicleId ? String(body.vehicleId) : undefined,
    vehicleTitle: body.vehicleTitle ? String(body.vehicleTitle) : undefined,
    name,
    email,
    phone: body.phone ? String(body.phone).trim() : undefined,
    message,
    createdAt: new Date().toISOString(),
  };

  store.messages.unshift(entry);
  writeStore(store);

  await sendMailIfConfigured(store.settings, {
    to: store.settings.contactEmail,
    subject: `HB AUTO — Nouveau message${entry.vehicleTitle ? ` : ${entry.vehicleTitle}` : ""}`,
    html: `
      <div style="font-family:system-ui,sans-serif;padding:16px;">
        <h3>Nouveau message de ${entry.name}</h3>
        <p><strong>Email :</strong> ${entry.email}</p>
        ${entry.phone ? `<p><strong>Téléphone :</strong> ${entry.phone}</p>` : ""}
        ${entry.vehicleTitle ? `<p><strong>Véhicule :</strong> ${entry.vehicleTitle}</p>` : ""}
        <p><strong>Message :</strong></p>
        <p>${entry.message.replace(/\n/g, "<br/>")}</p>
      </div>
    `,
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
