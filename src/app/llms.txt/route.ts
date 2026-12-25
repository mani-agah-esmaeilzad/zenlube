import { NextResponse } from "next/server";
import { getPublicTextSetting } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await getPublicTextSetting("seo.llms");
  return new NextResponse(content ?? "# Oilbar", { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" } });
}
