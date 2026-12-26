import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/rate-limit";
import { validatePublicText } from "@/lib/phase3";
export async function POST(request: Request) {
  const form = await request.formData();
  if (String(form.get("website") || "")) return NextResponse.json({ ok: true });
  const limit = await consumeRateLimit(`wholesale:${request.headers.get("x-forwarded-for") || "unknown"}`, 3600, 5);
  if (!limit.success) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const fullName = String(form.get("fullName") || "").trim(); const mobile = String(form.get("mobile") || "").trim();
  if (!validatePublicText(fullName, 120) || !/^09\d{9}$/.test(mobile.replace(/\s/g, "")) || !form.get("privacyConsent")) return NextResponse.json({ error: "invalid" }, { status: 400 });
  await prisma.wholesaleRequest.create({ data: { fullName, mobile, companyName: String(form.get("companyName") || "").trim() || null, city: String(form.get("city") || "").trim() || null, description: String(form.get("description") || "").trim() || null, privacyConsent: true } });
  return NextResponse.json({ ok: true });
}
