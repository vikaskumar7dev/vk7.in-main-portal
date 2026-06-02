import { NextResponse } from "next/server";

import { handleCMSRouteError, requireCMSAdmin } from "@/lib/flat-file-cms/api";
import { deleteBlog, getBlogById, updateBlog } from "@/lib/flat-file-cms/service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const blog = await getBlogById(id);

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    return NextResponse.json(blog);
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
    const blog = await updateBlog(id, payload);
    return NextResponse.json(blog);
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
    const blog = await deleteBlog(id);
    return NextResponse.json(blog);
  } catch (error) {
    return handleCMSRouteError(error);
  }
}
