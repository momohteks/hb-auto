import { NextResponse } from "next/server";
import { readStore } from "@/lib/store";
import { isAdminAuthenticated } from "@/lib/auth";
import { sendMailIfConfigured } from "@/lib/mailer";

export async function POST(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const store = readStore();
  const to = String(body.to || store.settings.contactEmail);
  try {
    const res = await sendMailIfConfigured(store.settings, {
      to,
      subject: "HB AUTO — Test SMTP réussi",
      html: `<p>La configuration SMTP de <strong>HB AUTO</strong> fonctionne correctement.</p>`,
    });
    return NextResponse.json({ ok: res.sent, ...res });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "SMTP error" },
      { status: 500 }
    );
  }
}
