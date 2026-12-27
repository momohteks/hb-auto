import { NextResponse } from "next/server";
import { getAdminCredentials, setAdminSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json();
  const { username, password } = getAdminCredentials();
  if (body.username === username && body.password === password) {
    setAdminSessionCookie(username);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Identifiants invalides" }, { status: 401 });
}
