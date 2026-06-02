import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { generateAltTextFromImage } from "@/lib/flat-file-cms/gemini";
import { createMedia } from "@/lib/flat-file-cms/service";
import { saveUploadedImage } from "@/lib/flat-file-cms/uploads";

export async function POST(request: Request) {
  try {
    await requireCMSAdmin();
    const formData = await request.formData();
    const file = formData.get("file");
    const context = String(formData.get("context") || "");
    const shouldGenerateAlt = String(formData.get("generateAlt") || "false") === "true";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File is required." }, { status: 400 });
    }

    const uploaded = await saveUploadedImage(file);
    let altText = String(formData.get("altText") || "");

    if (!altText && shouldGenerateAlt && file.type.startsWith("image/")) {
      const base64Data = Buffer.from(await file.arrayBuffer()).toString("base64");
      altText = await generateAltTextFromImage({
        mimeType: file.type,
        base64Data,
        context,
      });
    }

    const media = await createMedia({
      ...uploaded,
      altText,
    });

    return NextResponse.json(media, { status: 201 });
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
