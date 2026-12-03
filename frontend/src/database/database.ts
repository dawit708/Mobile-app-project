
import type { SQLiteDatabase } from "expo-sqlite";
import { runMigrations } from "./migrations";

export async function initializeDatabase(
  db: SQLiteDatabase
): Promise<void> {
  await db.execAsync("PRAGMA journal_mode = WAL;");
  await db.execAsync("PRAGMA foreign_keys = ON;");

  await runMigrations(db);

  console.log("Local database initialized successfully.");
}
