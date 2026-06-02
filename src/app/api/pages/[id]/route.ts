import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { deletePage, getPageById, updatePage } from "@/lib/flat-file-cms/service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const page = await getPageById(id);

    if (!page) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireCMSAdmin();
    const { id } = await params;
    const payload = await request.json();
    const page = await updatePage(id, payload);
    return NextResponse.json(page);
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
    const page = await deletePage(id);
    return NextResponse.json(page);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
