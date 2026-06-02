import fs from "node:fs/promises";
import path from "node:path";

import {
  BlobPreconditionFailedError,
  get as getBlob,
  put as putBlob,
} from "@vercel/blob";

import {
  CMS_DB_ROOT,
  CMS_TABLES,
  CMS_TABLES_ROOT,
  CMS_UPLOADS_ROOT,
  getBlobTablePath,
  getDefaultTableFile,
  getTableFilePath,
  isBlobStorageEnabled,
} from "@/lib/flat-file-cms/constants";
import { createId, nowIso } from "@/lib/flat-file-cms/helpers";
import {
  CMSBaseRecord,
  CMSTableFile,
  CMSTableMap,
  CMSTableName,
} from "@/lib/flat-file-cms/types";

const fileLocks = new Map<string, Promise<void>>();
const MAX_WRITE_RETRIES = 3;

interface LoadedTableFile<T> {
  file: CMSTableFile<T>;
  etag?: string;
}

async function ensureDirectory(dirPath: string) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function writeJsonAtomic(filePath: string, data: unknown) {
  const directory = path.dirname(filePath);
  await ensureDirectory(directory);

  const tempFilePath = `${filePath}.${process.pid}.tmp`;
  await fs.writeFile(tempFilePath, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tempFilePath, filePath);
}

async function withFileLock<T>(storageKey: string, handler: () => Promise<T>) {
  const previous = fileLocks.get(storageKey) ?? Promise.resolve();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const nextLock = previous.catch(() => undefined).then(() => gate);

  fileLocks.set(storageKey, nextLock);
  await previous.catch(() => undefined);

  try {
    return await handler();
  } finally {
    release();
    if (fileLocks.get(storageKey) === nextLock) {
      fileLocks.delete(storageKey);
    }
  }
}

function parseTableFile<T>(table: CMSTableName, raw: string) {
  const parsed = JSON.parse(raw) as CMSTableFile<T>;

  if (!parsed || !Array.isArray(parsed.items)) {
    throw new Error(`Invalid table file for ${table}`);
  }

  return parsed;
}

async function getSeedTableFile<T>(table: CMSTableName): Promise<CMSTableFile<T>> {
  const localFilePath = getTableFilePath(table);

  try {
    const raw = await fs.readFile(localFilePath, "utf8");
    return parseTableFile<T>(table, raw);
  } catch {
    return getDefaultTableFile<T>();
  }
}

async function writeBlobTableFile<T>(
  table: CMSTableName,
  data: CMSTableFile<T>,
  etag?: string,
) {
  await putBlob(getBlobTablePath(table), JSON.stringify(data, null, 2), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json; charset=utf-8",
    ...(etag ? { ifMatch: etag } : {}),
  });
}

async function ensureBlobTableStorage(table: CMSTableName) {
  const pathname = getBlobTablePath(table);
  const existing = await getBlob(pathname, {
    access: "private",
    useCache: false,
  });

  if (existing?.statusCode === 200) {
    return;
  }

  await writeBlobTableFile(table, await getSeedTableFile(table));
}

export async function ensureCMSStorage() {
  if (isBlobStorageEnabled()) {
    await Promise.all(CMS_TABLES.map((table) => ensureBlobTableStorage(table)));
    return;
  }

  await ensureDirectory(CMS_DB_ROOT);
  await ensureDirectory(CMS_TABLES_ROOT);
  await ensureDirectory(CMS_UPLOADS_ROOT);

  await Promise.all(
    CMS_TABLES.map(async (table) => {
      const directory = path.join(CMS_TABLES_ROOT, table);
      const filePath = getTableFilePath(table);

      await ensureDirectory(directory);

      try {
        await fs.access(filePath);
      } catch {
        await writeJsonAtomic(filePath, getDefaultTableFile());
      }
    }),
  );
}

async function readLocalTableFile<T>(table: CMSTableName): Promise<LoadedTableFile<T>> {
  await ensureCMSStorage();
  const filePath = getTableFilePath(table);

  try {
    const raw = await fs.readFile(filePath, "utf8");
    return { file: parseTableFile<T>(table, raw) };
  } catch {
    const fallback = getDefaultTableFile<T>();
    await writeJsonAtomic(filePath, fallback);
    return { file: fallback };
  }
}

async function readBlobTableFile<T>(table: CMSTableName): Promise<LoadedTableFile<T>> {
  await ensureCMSStorage();
  const pathname = getBlobTablePath(table);

  try {
    const blob = await getBlob(pathname, {
      access: "private",
      useCache: false,
    });

    if (!blob || blob.statusCode !== 200) {
      const fallback = await getSeedTableFile<T>(table);
      await writeBlobTableFile(table, fallback);
      return { file: fallback };
    }

    const raw = await new Response(blob.stream).text();
    return {
      file: parseTableFile<T>(table, raw),
      etag: blob.blob.etag,
    };
  } catch {
    const fallback = await getSeedTableFile<T>(table);
    await writeBlobTableFile(table, fallback);
    return { file: fallback };
  }
}

async function readTableFile<T>(table: CMSTableName): Promise<LoadedTableFile<T>> {
  if (isBlobStorageEnabled()) {
    return readBlobTableFile<T>(table);
  }

  return readLocalTableFile<T>(table);
}

async function writeTableFile<T>(
  table: CMSTableName,
  data: CMSTableFile<T>,
  etag?: string,
) {
  if (isBlobStorageEnabled()) {
    await writeBlobTableFile(table, data, etag);
    return;
  }

  await writeJsonAtomic(getTableFilePath(table), data);
}

export class JSONDatabase<TableName extends CMSTableName> {
  constructor(private readonly tableName: TableName) {}

  private get storageKey() {
    return isBlobStorageEnabled()
      ? getBlobTablePath(this.tableName)
      : getTableFilePath(this.tableName);
  }

  async list() {
    const { file } = await readTableFile<CMSTableMap[TableName]>(this.tableName);
    return file.items;
  }

  async findById(id: string) {
    const items = await this.list();
    return items.find((item) => item.id === id) ?? null;
  }

  async findBy<K extends keyof CMSTableMap[TableName]>(
    key: K,
    value: CMSTableMap[TableName][K],
  ) {
    const items = await this.list();
    return items.find((item) => item[key] === value) ?? null;
  }

  async insert(
    payload: Omit<CMSTableMap[TableName], keyof CMSBaseRecord>,
  ): Promise<CMSTableMap[TableName]> {
    return this.mutate((items) => {
      const now = nowIso();
      const nextItem = {
        ...payload,
        id: createId(),
        createdAt: now,
        updatedAt: now,
      } as CMSTableMap[TableName];

      return {
        items: [nextItem, ...items],
        value: nextItem,
      };
    });
  }

  async update(
    id: string,
    patch: Partial<Omit<CMSTableMap[TableName], keyof CMSBaseRecord>>,
  ) {
    return this.mutate((items) => {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new Error(`${this.tableName} record not found`);
      }

      const nextItem = {
        ...items[index],
        ...patch,
        updatedAt: nowIso(),
      } as CMSTableMap[TableName];

      const nextItems = [...items];
      nextItems[index] = nextItem;

      return {
        items: nextItems,
        value: nextItem,
      };
    });
  }

  async remove(id: string) {
    return this.mutate((items) => {
      const existing = items.find((item) => item.id === id);
      if (!existing) {
        throw new Error(`${this.tableName} record not found`);
      }

      return {
        items: items.filter((item) => item.id !== id),
        value: existing,
      };
    });
  }

  async replaceAll(items: CMSTableMap[TableName][]) {
    return withFileLock(this.storageKey, async () => {
      for (let attempt = 0; attempt < MAX_WRITE_RETRIES; attempt += 1) {
        const current = await readTableFile<CMSTableMap[TableName]>(this.tableName);

        try {
          await writeTableFile(this.tableName, { items }, current.etag);
          return items;
        } catch (error) {
          if (
            error instanceof BlobPreconditionFailedError &&
            attempt < MAX_WRITE_RETRIES - 1
          ) {
            continue;
          }

          throw error;
        }
      }

      throw new Error(`Unable to replace ${this.tableName} records.`);
    });
  }

  private async mutate<TValue>(
    updater: (
      items: CMSTableMap[TableName][],
    ) => { items: CMSTableMap[TableName][]; value: TValue },
  ) {
    return withFileLock(this.storageKey, async () => {
      for (let attempt = 0; attempt < MAX_WRITE_RETRIES; attempt += 1) {
        const current = await readTableFile<CMSTableMap[TableName]>(this.tableName);
        const next = updater(current.file.items);

        try {
          await writeTableFile(this.tableName, { items: next.items }, current.etag);
          return next.value;
        } catch (error) {
          if (
            error instanceof BlobPreconditionFailedError &&
            attempt < MAX_WRITE_RETRIES - 1
          ) {
            continue;
          }

          throw error;
        }
      }

      throw new Error(`Unable to persist ${this.tableName} records.`);
    });
  }
}
