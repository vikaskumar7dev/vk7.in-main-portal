import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const dbRoot = path.join(root, "db");
const tablesRoot = path.join(dbRoot, "tables");
const uploadsRoot = path.join(root, "public", "uploads", "images");
const tables = ["blogs", "pages", "sections", "users", "settings", "media", "menus", "projects"];

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function ensureFile(filePath, data) {
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
  }
}

await ensureDir(dbRoot);
await ensureDir(tablesRoot);
await ensureDir(uploadsRoot);

for (const table of tables) {
  const directory = path.join(tablesRoot, table);
  await ensureDir(directory);
  await ensureFile(path.join(directory, "data.json"), { items: [] });
}

await ensureFile(path.join(uploadsRoot, ".gitkeep"), "");

console.log("Flat-file CMS storage initialized.");
