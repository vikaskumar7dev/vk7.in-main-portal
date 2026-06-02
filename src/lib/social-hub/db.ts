import mysql, { Pool, RowDataPacket } from "mysql2/promise";

let pool: Pool | null = null;
let schemaReady = false;

export function hasDatabaseConfig() {
  return Boolean(
    process.env.DATABASE_URL ||
      process.env.MARIADB_URL ||
      (process.env.DB_HOST &&
        process.env.DB_USER &&
        process.env.DB_NAME),
  );
}

export function getPool() {
  if (!hasDatabaseConfig()) {
    return null;
  }

  if (!pool) {
    if (process.env.DATABASE_URL || process.env.MARIADB_URL) {
      pool = mysql.createPool({
        uri: process.env.DATABASE_URL || process.env.MARIADB_URL,
        connectionLimit: 10,
      });
    } else {
      pool = mysql.createPool({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        connectionLimit: 10,
      });
    }
  }

  return pool;
}

export async function ensureSchema() {
  const activePool = getPool();

  if (!activePool || schemaReady) {
    return;
  }

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      username VARCHAR(191) NOT NULL UNIQUE,
      display_name VARCHAR(191) NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS platform_accounts (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      platform VARCHAR(32) NOT NULL UNIQUE,
      display_name VARCHAR(191) NOT NULL,
      identifier VARCHAR(191) NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'disconnected',
      access_token_encrypted TEXT NULL,
      refresh_token_encrypted TEXT NULL,
      metadata_json JSON NULL,
      last_sync_at DATETIME NULL,
      last_error TEXT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS platform_sync_runs (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      platform VARCHAR(32) NOT NULL,
      status VARCHAR(32) NOT NULL,
      error_message TEXT NULL,
      summary_json JSON NULL,
      started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      finished_at DATETIME NULL
    )
  `);

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS platform_profile_snapshots (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      platform VARCHAR(32) NOT NULL,
      external_id VARCHAR(191) NULL,
      display_name VARCHAR(191) NOT NULL,
      headline VARCHAR(255) NULL,
      bio TEXT NULL,
      avatar_url TEXT NULL,
      profile_url TEXT NULL,
      metrics_json JSON NULL,
      raw_json JSON NULL,
      synced_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_profile_platform_synced_at (platform, synced_at)
    )
  `);

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS platform_content_items (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      platform VARCHAR(32) NOT NULL,
      external_id VARCHAR(191) NOT NULL,
      kind VARCHAR(64) NOT NULL,
      title VARCHAR(255) NOT NULL,
      body TEXT NULL,
      excerpt TEXT NULL,
      url TEXT NOT NULL,
      image_url TEXT NULL,
      published_at DATETIME NULL,
      metrics_json JSON NULL,
      raw_json JSON NULL,
      is_highlighted TINYINT(1) NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_platform_external_id (platform, external_id)
    )
  `);

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS showcase_items (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      platform VARCHAR(32) NOT NULL,
      source_external_id VARCHAR(191) NOT NULL,
      title VARCHAR(255) NOT NULL,
      summary TEXT NULL,
      url TEXT NOT NULL,
      image_url TEXT NULL,
      badge VARCHAR(191) NULL,
      metrics_json JSON NULL,
      display_order INT NOT NULL DEFAULT 0,
      is_visible TINYINT(1) NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_showcase_source (platform, source_external_id)
    )
  `);

  schemaReady = true;
}

export interface QueryRow extends RowDataPacket {
  [key: string]: unknown;
}

