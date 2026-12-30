import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  const store = readStore();
  if (isAdminAuthenticated()) {
    return NextResponse.json({ settings: store.settings });
  }
  // Public subset only (no SMTP credentials)
  return NextResponse.json({
    settings: {
      vatRate: store.settings.vatRate,
      accentTheme: store.settings.accentTheme,
      designStyle: store.settings.designStyle || "m3",
      phone: store.settings.phone,
      whatsapp: store.settings.whatsapp,
      contactEmail: store.settings.contactEmail,
      address: store.settings.address,
    },
  });
}

export async function PUT(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const store = readStore();
  store.settings = {
    ...store.settings,
    vatRate: Number(body.vatRate ?? store.settings.vatRate),
    accentTheme: "blue",
    designStyle: body.designStyle === "classic" ? "classic" : "m3",
    autoSendAlerts: Boolean(body.autoSendAlerts ?? store.settings.autoSendAlerts),
    phone: String(body.phone ?? store.settings.phone),
    whatsapp: String(body.whatsapp ?? store.settings.whatsapp),
    contactEmail: String(body.contactEmail ?? store.settings.contactEmail),
    address: String(body.address ?? store.settings.address),
    smtpHost: String(body.smtpHost ?? store.settings.smtpHost),
    smtpPort: Number(body.smtpPort ?? store.settings.smtpPort),
    smtpSecure: Boolean(body.smtpSecure ?? store.settings.smtpSecure),
    smtpUser: String(body.smtpUser ?? store.settings.smtpUser),
    smtpPass: body.smtpPass !== undefined && body.smtpPass !== ""
      ? String(body.smtpPass)
      : store.settings.smtpPass,
    smtpFrom: String(body.smtpFrom ?? store.settings.smtpFrom),
  };
  writeStore(store);
  return NextResponse.json({ settings: store.settings });
}
