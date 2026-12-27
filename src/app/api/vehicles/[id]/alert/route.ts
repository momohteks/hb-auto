import { NextResponse } from "next/server";
import { readStore } from "@/lib/store";
import { isAdminAuthenticated } from "@/lib/auth";
import { sendNewVehicleAlert } from "@/lib/mailer";

export async function POST(
  _req: Request,
  { params }: { params: { id: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = readStore();
  const vehicle = store.vehicles.find((v) => v.id === params.id);
  if (!vehicle) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const result = await sendNewVehicleAlert(
    store.settings,
    vehicle,
    store.subscribers,
    siteUrl
  );
  return NextResponse.json({ ok: true, ...result, totalSubscribers: store.subscribers.length });
}
