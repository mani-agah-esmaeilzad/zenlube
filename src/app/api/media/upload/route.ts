import { NextResponse } from "next/server";
import { saveFile } from "@/lib/storage";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { getAppSession } from "@/lib/session";
import { optimizeAndStoreImage } from "@/lib/media-optimization";

export const runtime = "nodejs";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_MEDIA_SIZE = 80 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const session = await getAppSession();
    const role = (session as { user?: { role?: string } } | null)?.user?.role;
    if (!role || !["ADMIN", "CONTENT_MANAGER", "OPERATIONS_MANAGER"].includes(role)) {
      return NextResponse.json({ success: false, message: "دسترسی آپلود رسانه مجاز نیست." }, { status: 403 });
    }
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ success: false, message: "فایل ارسال نشد." }, { status: 400 });
    }

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    const isAudio = file.type.startsWith("audio/");
    if (!isImage && !isVideo && !isAudio) {
      return NextResponse.json({ success: false, message: "فرمت فایل باید تصویر، ویدیو یا صوت باشد." }, { status: 400 });
    }

    const maxSize = isImage ? MAX_IMAGE_SIZE : MAX_MEDIA_SIZE;
    if (file.size > maxSize) {
      return NextResponse.json({ success: false, message: isImage ? "حجم تصویر نباید بیش از ۵ مگابایت باشد." : "حجم فایل رسانه نباید بیش از ۸۰ مگابایت باشد." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const optimized = isImage
      ? await optimizeAndStoreImage({ buffer, originalName: file.name, quality: Number(formData.get("quality") ?? 82) })
      : { primary: await saveFile({ buffer, contentType: file.type, originalName: file.name }), original: await saveFile({ buffer, contentType: file.type, originalName: `original-${file.name}` }), variants: {}, width: null, height: null, sizeBytes: file.size };
    const media = await prisma.mediaAsset.create({ data: { url: optimized.primary.url, originalUrl: optimized.original.url, fileName: file.name, mimeType: isImage ? "image/webp" : file.type, sizeBytes: optimized.sizeBytes, width: optimized.width, height: optimized.height, variants: optimized.variants, optimizationStatus: isImage ? "READY" : "NOT_APPLICABLE", optimizationQuality: isImage ? Number(formData.get("quality") ?? 82) : null } });

    return NextResponse.json({ success: true, url: optimized.primary.url, key: optimized.primary.key, mediaId: media.id, originalUrl: optimized.original.url, variants: optimized.variants });
  } catch (error) {
    const message = error instanceof Error ? error.message : "آپلود فایل با خطا مواجه شد.";
    logger.error("Media upload failed", { error: message });
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
