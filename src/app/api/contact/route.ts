import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/rate-limit";
import { validatePublicText } from "@/lib/phase3";
export async function POST(request: Request) {
  const form = await request.formData(); if (String(form.get("website") || "")) return NextResponse.json({ ok: true });
  const limit = await consumeRateLimit(`contact:${request.headers.get("x-forwarded-for") || "unknown"}`, 3600, 5); if (!limit.success) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const name = String(form.get("name") || "").trim(); const message = String(form.get("message") || "").trim(); if (!validatePublicText(name, 120) || !validatePublicText(message, 5000)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  await prisma.contactMessage.create({ data: { name, message, mobile: String(form.get("mobile") || "").trim() || null, email: String(form.get("email") || "").trim() || null, subject: String(form.get("subject") || "").trim() || null } }); return NextResponse.json({ ok: true });
}
