import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getBrandOnlyRedirect } from "@/lib/brand-filter-redirect";
export async function GET(request: NextRequest) { const brandSlugs = new Set((await prisma.brand.findMany({ select: { slug: true } })).map((row) => row.slug.toLowerCase())); const redirect = getBrandOnlyRedirect(request.nextUrl.searchParams.get("pathname") ?? "", request.nextUrl.searchParams.get("search") ?? "", brandSlugs); return NextResponse.json({ redirect, statusCode: redirect ? 301 : null }); }
