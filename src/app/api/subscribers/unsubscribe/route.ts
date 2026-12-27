import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  if (!token) {
    return new NextResponse("Lien invalide.", { status: 400 });
  }
  const store = readStore();
  const before = store.subscribers.length;
  store.subscribers = store.subscribers.filter((s) => s.token !== token);
  if (store.subscribers.length !== before) {
    writeStore(store);
  }
  return new NextResponse(
    `<html><body style="font-family:system-ui,sans-serif;text-align:center;padding:48px;"><h2>Désinscription confirmée</h2><p>Vous ne recevrez plus d'alertes email de HB AUTO.</p><a href="/">Retour au site</a></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}
