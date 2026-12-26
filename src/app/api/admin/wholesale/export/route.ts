import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ensureAdminAction } from "@/lib/auth";

const csv = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
export async function GET() {
  await ensureAdminAction();
  const rows = await prisma.wholesaleRequest.findMany({ orderBy: { createdAt: "desc" } });
  const header = ["id", "fullName", "mobile", "companyName", "province", "city", "status", "estimatedVolume", "description", "internalNotes", "followUpAt", "createdAt"].join(",");
  const body = rows.map((row) => [row.id, row.fullName, row.mobile, row.companyName, row.province, row.city, row.status, row.estimatedVolume, row.description, row.internalNotes, row.followUpAt?.toISOString(), row.createdAt.toISOString()].map(csv).join(","));
  return new NextResponse(`\uFEFF${[header, ...body].join("\n")}`, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=oilbar-wholesale-requests.csv" } });
}
