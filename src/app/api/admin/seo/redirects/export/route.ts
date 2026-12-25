import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAppSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAppSession();
  const role = (session as { user?: { role?: string | null } } | null)?.user?.role;
  if (role !== "ADMIN") return NextResponse.json({ message: "دسترسی مجاز نیست." }, { status: 401 });
  const rows = await prisma.seoRedirect.findMany({ orderBy: { sourcePath: "asc" } });
  const csv = ["sourcePath,destinationPath,statusCode,isActive,description", ...rows.map((row) => [row.sourcePath, row.destinationPath, row.statusCode, row.isActive, row.description || ""].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))].join("\n");
  return new NextResponse(`\uFEFF${csv}`, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=oilbar-redirects.csv" } });
}
