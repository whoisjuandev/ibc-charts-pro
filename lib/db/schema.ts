import {index, integer, sqliteTable, text} from "drizzle-orm/sqlite-core";

export const songs = sqliteTable(
  "songs",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    artist: text("artist").notNull().default(""),
    album: text("album").notNull().default(""),
    originalKey: text("original_key").notNull().default(""),
    currentKey: text("current_key").notNull().default(""),
    transposeSemitones: integer("transpose_semitones").notNull().default(0),
    bpm: integer("bpm"),
    timeSignature: text("time_signature").notNull().default(""),
    duration: integer("duration"),
    coverImage: text("cover_image"),
    chordproContent: text("chordpro_content").notNull().default(""),
    notes: text("notes").notNull().default(""),
    createdAt: integer("created_at", {mode: "number"}).notNull(),
    updatedAt: integer("updated_at", {mode: "number"}).notNull(),
  },
  (table) => ({
    titleIndex: index("songs_title_idx").on(table.title),
    artistIndex: index("songs_artist_idx").on(table.artist),
    updatedIndex: index("songs_updated_idx").on(table.updatedAt),
  }),
);

export const sections = sqliteTable(
  "sections",
  {
    id: text("id").primaryKey(),
    songId: text("song_id").notNull().references(() => songs.id, {onDelete: "cascade"}),
    position: integer("position").notNull(),
    label: text("label").notNull(),
    type: text("type").notNull(),
    content: text("content").notNull().default(""),
  },
  (table) => ({
    songPositionIndex: index("sections_song_position_idx").on(table.songId, table.position),
  }),
);

export type SongRow = typeof songs.$inferSelect;
export type SectionRow = typeof sections.$inferSelect;
