import { ResultSetHeader } from "mysql2/promise";

import { FALLBACK_SHOWCASE, PLATFORM_LABELS } from "@/lib/social-hub/constants";
import { decryptValue, encryptValue } from "@/lib/social-hub/crypto";
import { ensureSchema, getPool, QueryRow } from "@/lib/social-hub/db";
import { isoOrNull, safeJsonParse } from "@/lib/social-hub/helpers";
import {
  PlatformAccount,
  PlatformContentItem,
  PlatformKey,
  PlatformProfileSnapshot,
  ShowcaseItem,
  SyncRun,
} from "@/lib/social-hub/types";

type MemoryStore = {
  platformAccounts: PlatformAccount[];
  profileSnapshots: PlatformProfileSnapshot[];
  contentItems: PlatformContentItem[];
  showcaseItems: ShowcaseItem[];
  syncRuns: SyncRun[];
};

const memoryStore: MemoryStore = {
  platformAccounts: (["github", "linkedin", "meta", "x"] as PlatformKey[]).map(
    (platform, index) => ({
      id: index + 1,
      platform,
      displayName: PLATFORM_LABELS[platform],
      identifier: platform === "github" ? "vikaskumar7dev" : null,
      status: platform === "github" ? "connected" : "disconnected",
      accessTokenEncrypted: null,
      refreshTokenEncrypted: null,
      metadata: {},
      lastSyncAt: null,
      lastError: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
  ),
  profileSnapshots: [
    {
      id: 1,
      platform: "github",
      externalId: "vikaskumar7dev",
      displayName: "Vikas Kumar",
      headline: "AI Systems Architect",
      bio: "Building scalable backend systems, cross-platform apps, and practical AI integrations.",
      avatarUrl: null,
      profileUrl: "https://github.com/vikaskumar7dev",
      metrics: { publicRepos: 40, followers: 12 },
      raw: {},
      syncedAt: new Date().toISOString(),
    },
  ],
  contentItems: [],
  showcaseItems: [...FALLBACK_SHOWCASE],
  syncRuns: [],
};

function mapPlatformAccount(row: QueryRow): PlatformAccount {
  return {
    id: Number(row.id),
    platform: row.platform as PlatformKey,
    displayName: String(row.display_name),
    identifier: (row.identifier as string | null) ?? null,
    status: row.status as PlatformAccount["status"],
    accessTokenEncrypted: (row.access_token_encrypted as string | null) ?? null,
    refreshTokenEncrypted: (row.refresh_token_encrypted as string | null) ?? null,
    metadata: safeJsonParse(row.metadata_json, {}),
    lastSyncAt: isoOrNull(row.last_sync_at as string | null),
    lastError: (row.last_error as string | null) ?? null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

function mapProfile(row: QueryRow): PlatformProfileSnapshot {
  return {
    id: Number(row.id),
    platform: row.platform as PlatformKey,
    externalId: (row.external_id as string | null) ?? null,
    displayName: String(row.display_name),
    headline: (row.headline as string | null) ?? null,
    bio: (row.bio as string | null) ?? null,
    avatarUrl: (row.avatar_url as string | null) ?? null,
    profileUrl: (row.profile_url as string | null) ?? null,
    metrics: safeJsonParse(row.metrics_json, {}),
    raw: safeJsonParse(row.raw_json, {}),
    syncedAt: new Date(String(row.synced_at)).toISOString(),
  };
}

function mapContentItem(row: QueryRow): PlatformContentItem {
  return {
    id: Number(row.id),
    platform: row.platform as PlatformKey,
    externalId: String(row.external_id),
    kind: String(row.kind),
    title: String(row.title),
    body: (row.body as string | null) ?? null,
    excerpt: (row.excerpt as string | null) ?? null,
    url: String(row.url),
    imageUrl: (row.image_url as string | null) ?? null,
    publishedAt: isoOrNull(row.published_at as string | null),
    metrics: safeJsonParse(row.metrics_json, {}),
    raw: safeJsonParse(row.raw_json, {}),
    isHighlighted: Boolean(row.is_highlighted),
  };
}

function mapShowcaseItem(row: QueryRow): ShowcaseItem {
  return {
    id: Number(row.id),
    platform: row.platform as PlatformKey,
    sourceExternalId: String(row.source_external_id),
    title: String(row.title),
    summary: (row.summary as string | null) ?? null,
    url: String(row.url),
    imageUrl: (row.image_url as string | null) ?? null,
    badge: (row.badge as string | null) ?? null,
    metrics: safeJsonParse(row.metrics_json, {}),
    displayOrder: Number(row.display_order),
    isVisible: Boolean(row.is_visible),
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

function mapSyncRun(row: QueryRow): SyncRun {
  return {
    id: Number(row.id),
    platform: row.platform as PlatformKey,
    status: row.status as SyncRun["status"],
    errorMessage: (row.error_message as string | null) ?? null,
    summary: safeJsonParse(row.summary_json, {}),
    startedAt: new Date(String(row.started_at)).toISOString(),
    finishedAt: isoOrNull(row.finished_at as string | null),
  };
}

export async function ensureAdminUser(username: string) {
  const pool = getPool();

  if (!pool) {
    return;
  }

  await ensureSchema();
  await pool.query(
    `
      INSERT INTO admin_users (username, display_name)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE display_name = VALUES(display_name)
    `,
    [username, "Portfolio Admin"],
  );
}

export async function listPlatformAccounts() {
  const pool = getPool();

  if (!pool) {
    return memoryStore.platformAccounts;
  }

  await ensureSchema();
  const [rows] = await pool.query<QueryRow[]>(`SELECT * FROM platform_accounts ORDER BY platform`);
  return rows.map(mapPlatformAccount);
}

export async function getPlatformAccount(platform: PlatformKey) {
  const accounts = await listPlatformAccounts();
  return accounts.find((account) => account.platform === platform) || null;
}

export async function upsertPlatformAccount(input: {
  platform: PlatformKey;
  displayName: string;
  identifier: string | null;
  status: PlatformAccount["status"];
  accessToken: string | null;
  refreshToken: string | null;
  metadata: Record<string, unknown>;
  lastError?: string | null;
  lastSyncAt?: string | null;
}) {
  const pool = getPool();

  if (!pool) {
    const existing = memoryStore.platformAccounts.find(
      (account) => account.platform === input.platform,
    );
    const now = new Date().toISOString();
    const record: PlatformAccount = {
      id: existing?.id ?? memoryStore.platformAccounts.length + 1,
      platform: input.platform,
      displayName: input.displayName,
      identifier: input.identifier,
      status: input.status,
      accessTokenEncrypted: encryptValue(input.accessToken),
      refreshTokenEncrypted: encryptValue(input.refreshToken),
      metadata: input.metadata,
      lastSyncAt: input.lastSyncAt ?? existing?.lastSyncAt ?? null,
      lastError: input.lastError ?? null,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    if (existing) {
      Object.assign(existing, record);
    } else {
      memoryStore.platformAccounts.push(record);
    }

    return record;
  }

  await ensureSchema();
  await pool.query(
    `
      INSERT INTO platform_accounts (
        platform, display_name, identifier, status, access_token_encrypted,
        refresh_token_encrypted, metadata_json, last_sync_at, last_error
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        display_name = VALUES(display_name),
        identifier = VALUES(identifier),
        status = VALUES(status),
        access_token_encrypted = VALUES(access_token_encrypted),
        refresh_token_encrypted = VALUES(refresh_token_encrypted),
        metadata_json = VALUES(metadata_json),
        last_sync_at = VALUES(last_sync_at),
        last_error = VALUES(last_error)
    `,
    [
      input.platform,
      input.displayName,
      input.identifier,
      input.status,
      encryptValue(input.accessToken),
      encryptValue(input.refreshToken),
      JSON.stringify(input.metadata),
      input.lastSyncAt ? new Date(input.lastSyncAt) : null,
      input.lastError ?? null,
    ],
  );

  return getPlatformAccount(input.platform) as Promise<PlatformAccount>;
}

export async function insertProfileSnapshot(
  profile: Omit<PlatformProfileSnapshot, "id" | "syncedAt">,
) {
  const pool = getPool();

  if (!pool) {
    const record: PlatformProfileSnapshot = {
      id: memoryStore.profileSnapshots.length + 1,
      ...profile,
      syncedAt: new Date().toISOString(),
    };
    memoryStore.profileSnapshots.push(record);
    return record;
  }

  await ensureSchema();
  const [result] = await pool.query<ResultSetHeader>(
    `
      INSERT INTO platform_profile_snapshots (
        platform, external_id, display_name, headline, bio, avatar_url,
        profile_url, metrics_json, raw_json
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      profile.platform,
      profile.externalId,
      profile.displayName,
      profile.headline,
      profile.bio,
      profile.avatarUrl,
      profile.profileUrl,
      JSON.stringify(profile.metrics),
      JSON.stringify(profile.raw),
    ],
  );

  const [rows] = await pool.query<QueryRow[]>(
    `SELECT * FROM platform_profile_snapshots WHERE id = ?`,
    [result.insertId],
  );
  return mapProfile(rows[0]);
}

export async function listLatestProfiles() {
  const pool = getPool();

  if (!pool) {
    return memoryStore.profileSnapshots
      .sort((a, b) => b.syncedAt.localeCompare(a.syncedAt))
      .filter(
        (profile, index, array) =>
          array.findIndex((entry) => entry.platform === profile.platform) === index,
      );
  }

  await ensureSchema();
  const [rows] = await pool.query<QueryRow[]>(`
    SELECT p.*
    FROM platform_profile_snapshots p
    INNER JOIN (
      SELECT platform, MAX(synced_at) AS max_synced_at
      FROM platform_profile_snapshots
      GROUP BY platform
    ) latest
      ON latest.platform = p.platform
      AND latest.max_synced_at = p.synced_at
    ORDER BY p.platform
  `);

  return rows.map(mapProfile);
}

export async function replacePlatformContent(
  platform: PlatformKey,
  items: PlatformContentItem[],
) {
  const pool = getPool();

  if (!pool) {
    memoryStore.contentItems = memoryStore.contentItems.filter(
      (item) => item.platform !== platform,
    );
    items.forEach((item, index) => {
      memoryStore.contentItems.push({ ...item, id: index + 1 });
    });
    return;
  }

  await ensureSchema();
  await pool.query(`DELETE FROM platform_content_items WHERE platform = ?`, [platform]);

  for (const item of items) {
    await pool.query(
      `
        INSERT INTO platform_content_items (
          platform, external_id, kind, title, body, excerpt, url, image_url,
          published_at, metrics_json, raw_json, is_highlighted
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        item.platform,
        item.externalId,
        item.kind,
        item.title,
        item.body,
        item.excerpt,
        item.url,
        item.imageUrl,
        item.publishedAt ? new Date(item.publishedAt) : null,
        JSON.stringify(item.metrics),
        JSON.stringify(item.raw),
        item.isHighlighted ? 1 : 0,
      ],
    );
  }
}

export async function listContentItems() {
  const pool = getPool();

  if (!pool) {
    return [...memoryStore.contentItems];
  }

  await ensureSchema();
  const [rows] = await pool.query<QueryRow[]>(`
    SELECT * FROM platform_content_items
    ORDER BY COALESCE(published_at, created_at) DESC, platform ASC
  `);
  return rows.map(mapContentItem);
}

export async function upsertShowcaseItems(
  items: Array<
    Omit<ShowcaseItem, "id" | "createdAt" | "updatedAt" | "displayOrder" | "isVisible"> & {
      defaultVisible?: boolean;
      defaultOrder?: number;
    }
  >,
) {
  const pool = getPool();

  if (!pool) {
    items.forEach((item, index) => {
      const existing = memoryStore.showcaseItems.find(
        (entry) =>
          entry.platform === item.platform &&
          entry.sourceExternalId === item.sourceExternalId,
      );
      const next: ShowcaseItem = {
        id: existing?.id ?? memoryStore.showcaseItems.length + index + 1,
        platform: item.platform,
        sourceExternalId: item.sourceExternalId,
        title: item.title,
        summary: item.summary,
        url: item.url,
        imageUrl: item.imageUrl,
        badge: item.badge,
        metrics: item.metrics,
        displayOrder: existing?.displayOrder ?? item.defaultOrder ?? index,
        isVisible: existing?.isVisible ?? Boolean(item.defaultVisible),
        createdAt: existing?.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (existing) {
        Object.assign(existing, next);
      } else {
        memoryStore.showcaseItems.push(next);
      }
    });
    return;
  }

  await ensureSchema();
  for (const item of items) {
    await pool.query(
      `
        INSERT INTO showcase_items (
          platform, source_external_id, title, summary, url, image_url, badge,
          metrics_json, display_order, is_visible
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          title = VALUES(title),
          summary = VALUES(summary),
          url = VALUES(url),
          image_url = VALUES(image_url),
          badge = VALUES(badge),
          metrics_json = VALUES(metrics_json)
      `,
      [
        item.platform,
        item.sourceExternalId,
        item.title,
        item.summary,
        item.url,
        item.imageUrl,
        item.badge,
        JSON.stringify(item.metrics),
        item.defaultOrder ?? 0,
        item.defaultVisible ? 1 : 0,
      ],
    );
  }
}

export async function listShowcaseItems(visibleOnly = false) {
  const pool = getPool();

  if (!pool) {
    return [...memoryStore.showcaseItems]
      .filter((item) => (visibleOnly ? item.isVisible : true))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  await ensureSchema();
  const [rows] = await pool.query<QueryRow[]>(
    `
      SELECT * FROM showcase_items
      ${visibleOnly ? "WHERE is_visible = 1" : ""}
      ORDER BY display_order ASC, updated_at DESC
    `,
  );
  return rows.map(mapShowcaseItem);
}

export async function updateShowcaseItem(
  id: number,
  patch: Partial<Pick<ShowcaseItem, "title" | "summary" | "displayOrder" | "isVisible">>,
) {
  const pool = getPool();

  if (!pool) {
    const existing = memoryStore.showcaseItems.find((item) => item.id === id);
    if (!existing) {
      return null;
    }
    Object.assign(existing, {
      ...patch,
      updatedAt: new Date().toISOString(),
    });
    return existing;
  }

  await ensureSchema();
  const fields: string[] = [];
  const values: unknown[] = [];

  if (patch.title !== undefined) {
    fields.push("title = ?");
    values.push(patch.title);
  }
  if (patch.summary !== undefined) {
    fields.push("summary = ?");
    values.push(patch.summary);
  }
  if (patch.displayOrder !== undefined) {
    fields.push("display_order = ?");
    values.push(patch.displayOrder);
  }
  if (patch.isVisible !== undefined) {
    fields.push("is_visible = ?");
    values.push(patch.isVisible ? 1 : 0);
  }

  if (!fields.length) {
    return null;
  }

  values.push(id);
  await pool.query(`UPDATE showcase_items SET ${fields.join(", ")} WHERE id = ?`, values);

  const [rows] = await pool.query<QueryRow[]>(
    `SELECT * FROM showcase_items WHERE id = ?`,
    [id],
  );

  return rows[0] ? mapShowcaseItem(rows[0]) : null;
}

export async function createSyncRun(platform: PlatformKey) {
  const pool = getPool();

  if (!pool) {
    const run: SyncRun = {
      id: memoryStore.syncRuns.length + 1,
      platform,
      status: "running",
      errorMessage: null,
      summary: {},
      startedAt: new Date().toISOString(),
      finishedAt: null,
    };
    memoryStore.syncRuns.unshift(run);
    return run;
  }

  await ensureSchema();
  const [result] = await pool.query<ResultSetHeader>(
    `
      INSERT INTO platform_sync_runs (platform, status, summary_json)
      VALUES (?, 'running', JSON_OBJECT())
    `,
    [platform],
  );
  const [rows] = await pool.query<QueryRow[]>(
    `SELECT * FROM platform_sync_runs WHERE id = ?`,
    [result.insertId],
  );
  return mapSyncRun(rows[0]);
}

export async function finishSyncRun(
  id: number,
  input: {
    status: SyncRun["status"];
    errorMessage?: string | null;
    summary?: Record<string, unknown>;
  },
) {
  const pool = getPool();

  if (!pool) {
    const run = memoryStore.syncRuns.find((entry) => entry.id === id);
    if (!run) {
      return null;
    }
    Object.assign(run, {
      status: input.status,
      errorMessage: input.errorMessage ?? null,
      summary: input.summary ?? {},
      finishedAt: new Date().toISOString(),
    });
    return run;
  }

  await ensureSchema();
  await pool.query(
    `
      UPDATE platform_sync_runs
      SET status = ?, error_message = ?, summary_json = ?, finished_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    [input.status, input.errorMessage ?? null, JSON.stringify(input.summary ?? {}), id],
  );
}

export async function listSyncRuns(limit = 20) {
  const pool = getPool();

  if (!pool) {
    return memoryStore.syncRuns.slice(0, limit);
  }

  await ensureSchema();
  const [rows] = await pool.query<QueryRow[]>(
    `
      SELECT * FROM platform_sync_runs
      ORDER BY started_at DESC
      LIMIT ?
    `,
    [limit],
  );
  return rows.map(mapSyncRun);
}

export async function getDecryptedTokens(account: PlatformAccount) {
  return {
    accessToken: decryptValue(account.accessTokenEncrypted),
    refreshToken: decryptValue(account.refreshTokenEncrypted),
  };
}

