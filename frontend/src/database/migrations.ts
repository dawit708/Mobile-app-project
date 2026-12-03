
import type { SQLiteDatabase } from "expo-sqlite";

const DATABASE_VERSION = 1;

export async function runMigrations(
  db: SQLiteDatabase
): Promise<void> {
  const result = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version"
  );

  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) {
    return;
  }

  await db.withTransactionAsync(async () => {
    if (currentVersion < 1) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS cached_records (
          resource_type TEXT NOT NULL,
          record_id TEXT NOT NULL,
          payload_json TEXT NOT NULL,
          cached_at TEXT NOT NULL,
          PRIMARY KEY (resource_type, record_id)
        );

        CREATE INDEX IF NOT EXISTS idx_cached_records_resource
        ON cached_records(resource_type);

        CREATE TABLE IF NOT EXISTS sync_queue (
          operation_id TEXT PRIMARY KEY NOT NULL,
          entity_type TEXT NOT NULL,
          action TEXT NOT NULL,
          payload_json TEXT NOT NULL,
          created_at TEXT NOT NULL,
          attempt_count INTEGER NOT NULL DEFAULT 0,
          last_error TEXT
        );

        CREATE INDEX IF NOT EXISTS idx_sync_queue_created
        ON sync_queue(created_at);
      `);
    }

    await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
  });
}
