import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { deleteMedia, updateMedia } from "@/lib/flat-file-cms/service";
import { deleteUploadedImageByUrl } from "@/lib/flat-file-cms/uploads";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireCMSAdmin();
    const { id } = await params;
    const payload = await request.json();
    const media = await updateMedia(id, payload);
    return NextResponse.json(media);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireCMSAdmin();
    const { id } = await params;
    const deleted = await deleteMedia(id);
    await deleteUploadedImageByUrl(deleted.url);
    return NextResponse.json(deleted);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
