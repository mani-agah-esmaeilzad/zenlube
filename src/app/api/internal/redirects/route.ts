import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const path = url.searchParams.get("path") || "/";
  if (!path.startsWith("/") || path.startsWith("//")) return NextResponse.json({ redirect: null }, { status: 400 });
  try {
    const row = await prisma.seoRedirect.findFirst({ where: { sourcePath: path.split("?")[0], isActive: true }, select: { destinationPath: true, statusCode: true, id: true } });
    if (!row) return NextResponse.json({ redirect: null }, { headers: { "cache-control": "public, max-age=60" } });
    await prisma.seoRedirect.update({ where: { id: row.id }, data: { hitCount: { increment: 1 }, lastAccessedAt: new Date() } }).catch(() => undefined);
    return NextResponse.json({ redirect: row.destinationPath, statusCode: row.statusCode }, { headers: { "cache-control": "public, max-age=60" } });
  } catch {
    return NextResponse.json({ redirect: null });
  }
}
