import Database from "better-sqlite3";
import {mkdirSync} from "node:fs";
import {dirname, resolve} from "node:path";
import {drizzle, type BetterSQLite3Database} from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

export type ChartDatabase = BetterSQLite3Database<typeof schema>;
type DatabaseHandle = {path: string; sqlite: Database.Database; db: ChartDatabase};
type GlobalDatabase = typeof globalThis & {__chartDatabases?: Map<string, DatabaseHandle>};

const globalDatabase = globalThis as GlobalDatabase;

function databasePath(): string {
  if (process.env.DATABASE_PATH) return process.env.DATABASE_PATH;
  return resolve(/* turbopackIgnore: true */ process.cwd(), "data", "charts.sqlite");
}

function ensureSchema(sqlite: Database.Database): void {
  sqlite.pragma("foreign_keys = ON");
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS songs (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      artist TEXT NOT NULL DEFAULT '',
      album TEXT NOT NULL DEFAULT '',
      original_key TEXT NOT NULL DEFAULT '',
      current_key TEXT NOT NULL DEFAULT '',
      transpose_semitones INTEGER NOT NULL DEFAULT 0,
      bpm INTEGER,
      time_signature TEXT NOT NULL DEFAULT '',
      duration INTEGER,
      cover_image TEXT,
      chordpro_content TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS songs_title_idx ON songs(title);
    CREATE INDEX IF NOT EXISTS songs_artist_idx ON songs(artist);
    CREATE INDEX IF NOT EXISTS songs_updated_idx ON songs(updated_at);
    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY NOT NULL,
      song_id TEXT NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
      position INTEGER NOT NULL,
      label TEXT NOT NULL,
      type TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS sections_song_position_idx ON sections(song_id, position);
  `);
}

export function getDatabase(): DatabaseHandle {
  const path = databasePath();
  globalDatabase.__chartDatabases ??= new Map();
  const existing = globalDatabase.__chartDatabases.get(path);
  if (existing) return existing;
  mkdirSync(dirname(path), {recursive: true});
  const sqlite = new Database(path);
  ensureSchema(sqlite);
  const handle = {path, sqlite, db: drizzle(sqlite, {schema})};
  globalDatabase.__chartDatabases.set(path, handle);
  return handle;
}
