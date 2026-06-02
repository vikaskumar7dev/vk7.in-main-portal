import fs from "node:fs/promises";
import path from "node:path";

import { del, put } from "@vercel/blob";

import {
  CMS_UPLOADS_ROOT,
  getBlobUploadPath,
  isBlobStorageEnabled,
} from "@/lib/flat-file-cms/constants";
import { sanitizeFilename } from "@/lib/flat-file-cms/helpers";

export async function saveUploadedImage(file: File) {
  const filename = sanitizeFilename(file.name || "upload.png");
  const mimeType = file.type || "application/octet-stream";

  if (isBlobStorageEnabled()) {
    const blob = await put(getBlobUploadPath(filename), file, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: mimeType,
    });

    return {
      filename: path.basename(blob.pathname),
      url: blob.url,
      size: file.size,
      mimeType,
      originalName: file.name || filename,
    };
  }

  await fs.mkdir(CMS_UPLOADS_ROOT, { recursive: true });

  const bytes = Buffer.from(await file.arrayBuffer());
  const destination = path.join(CMS_UPLOADS_ROOT, filename);

  await fs.writeFile(destination, bytes);

  return {
    filename,
    url: `/uploads/images/${filename}`,
    size: bytes.byteLength,
    mimeType,
    originalName: file.name || filename,
  };
}

export async function deleteUploadedImageByUrl(url: string) {
  if (isBlobStorageEnabled() && /^https?:\/\//i.test(url)) {
    try {
      await del(url);
    } catch {
      return false;
    }

    return true;
  }

  const normalized = url.replace(/^\/+/, "");
  const destination = path.join(process.cwd(), "public", normalized);

  try {
    await fs.unlink(destination);
  } catch {
    return false;
  }

  return true;
}
