import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/rate-limit";
import { nextReminderDate } from "@/lib/phase3";
export async function POST(request: Request) {
  const form = await request.formData(); const mobile = String(form.get("mobile") || "").replace(/\s/g, "");
  const limit = await consumeRateLimit(`reminder:${request.headers.get("x-forwarded-for") || "unknown"}`, 86400, 2);
  if (!limit.success || !/^09\d{9}$/.test(mobile) || !form.get("smsConsent")) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const intervalMonths = Math.max(1, Math.min(24, Number(form.get("intervalMonths") || 6)));
  await prisma.oilReminder.create({ data: { mobile, intervalMonths, smsConsent: true, nextSendAt: nextReminderDate({ intervalMonths }) } });
  return NextResponse.json({ ok: true });
}
