import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { deleteSection, getSectionById, updateSection } from "@/lib/flat-file-cms/service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const section = await getSectionById(id);

    if (!section) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }

    return NextResponse.json(section);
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
    const section = await updateSection(id, payload);
    return NextResponse.json(section);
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
    const section = await deleteSection(id);
    return NextResponse.json(section);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
