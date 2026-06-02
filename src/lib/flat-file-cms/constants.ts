import path from "node:path";

import { CMSTableName, CMSSettings, CMSTableFile } from "@/lib/flat-file-cms/types";

export const CMS_DB_ROOT = path.join(process.cwd(), "db");
export const CMS_TABLES_ROOT = path.join(CMS_DB_ROOT, "tables");
export const CMS_UPLOADS_ROOT = path.join(
  process.cwd(),
  "public",
  "uploads",
  "images",
);
export const CMS_BLOB_PREFIX = "cms";
export const CMS_BLOB_TABLES_ROOT = `${CMS_BLOB_PREFIX}/tables`;
export const CMS_BLOB_UPLOADS_ROOT = `${CMS_BLOB_PREFIX}/uploads/images`;

export const CMS_TABLES: CMSTableName[] = [
  "blogs",
  "pages",
  "sections",
  "users",
  "settings",
  "media",
  "menus",
];

export const DEFAULT_SETTINGS: Omit<CMSSettings, "id" | "createdAt" | "updatedAt"> =
  {
    siteName: "Vikas Kumar CMS",
    siteDescription:
      "Flat-file CMS powered by JSON storage and Gemini-assisted content workflows.",
    logoUrl: null,
    socialLinks: [
      { platform: "GitHub", url: "https://github.com/vikaskumar7dev" },
      { platform: "LinkedIn", url: "https://www.linkedin.com/in/vikaskumar7dev/" },
    ],
    contactEmail: process.env.PUBLIC_CONTACT_EMAIL || "vikas@example.com",
  };

export function getTableFilePath(table: CMSTableName) {
  return path.join(CMS_TABLES_ROOT, table, "data.json");
}

export function getBlobTablePath(table: CMSTableName) {
  return `${CMS_BLOB_TABLES_ROOT}/${table}/data.json`;
}

export function getBlobUploadPath(filename: string) {
  return `${CMS_BLOB_UPLOADS_ROOT}/${filename}`;
}

export function isBlobStorageEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function getDefaultTableFile<T>(): CMSTableFile<T> {
  return { items: [] };
}
