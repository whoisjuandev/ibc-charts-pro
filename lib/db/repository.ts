import {asc, desc, eq, like, or} from "drizzle-orm";
import {parseChordPro} from "../chordpro/parser";
import type {SectionType} from "../chordpro/types";
import type {SongInput} from "../validation";
import {getDatabase} from "./client";
import {sections, songs, type SectionRow, type SongRow} from "./schema";

export type SongSummary = Omit<SongRow, "chordproContent" | "notes" | "coverImage"> & {sectionCount: number};
export type SongDetails = SongRow & {sections: SectionRow[]};

const seedSource = `{title: Morning Signal}\n{artist: Local Chart Studio}\n{key: G}\n{tempo: 96}\n{time: 4/4}\n{start_of_verse}\n[G]First light finds the [D]room\n[Em]Quiet strings begin to [C]ring\n{end_of_verse}\n{start_of_chorus}\n[C]Make a simple [G]space\n[D]Let the steady [Em]pattern sing\n{end_of_chorus}`;

function toSummary(row: SongRow, sectionCount: number): SongSummary {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    album: row.album,
    originalKey: row.originalKey,
    currentKey: row.currentKey,
    transposeSemitones: row.transposeSemitones,
    bpm: row.bpm,
    timeSignature: row.timeSignature,
    duration: row.duration,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    sectionCount,
  };
}

function sectionRows(songId: string, source: string): Omit<SectionRow, never>[] {
  return parseChordPro(source).sections.map((section, position) => ({
    id: `${songId}-${section.id}`,
    songId,
    position,
    label: section.label,
    type: section.type,
    content: section.source,
  }));
}

export function bootstrapDatabase(): void {
  const {sqlite} = getDatabase();
  const count = sqlite.prepare("SELECT COUNT(*) AS count FROM songs").get() as {count: number};
  if (count.count > 0) return;
  createSong({
    title: "Morning Signal",
    artist: "Local Chart Studio",
    album: "",
    originalKey: "G",
    currentKey: "G",
    transposeSemitones: 0,
    bpm: 96,
    timeSignature: "4/4",
    duration: null,
    coverImage: null,
    chordproContent: seedSource,
    notes: "A short original seed chart for testing the studio.",
  });
}

export function listSongs(search = "", sort: "title" | "modified" | "created" = "modified"): SongSummary[] {
  bootstrapDatabase();
  const {db} = getDatabase();
  const normalizedSearch = search.trim();
  const where = normalizedSearch
    ? or(like(songs.title, `%${normalizedSearch}%`), like(songs.artist, `%${normalizedSearch}%`), like(songs.album, `%${normalizedSearch}%`))
    : undefined;
  const orderBy = sort === "title" ? asc(songs.title) : sort === "created" ? asc(songs.createdAt) : desc(songs.updatedAt);
  const rows = db.select().from(songs).where(where).orderBy(orderBy).all();
  return rows.map((row) => {
    const sectionCount = db.select({id: sections.id}).from(sections).where(eq(sections.songId, row.id)).all().length;
    return toSummary(row, sectionCount);
  });
}

export function getSong(id: string): SongDetails | null {
  bootstrapDatabase();
  const {db} = getDatabase();
  const song = db.select().from(songs).where(eq(songs.id, id)).get();
  if (!song) return null;
  return {...song, sections: db.select().from(sections).where(eq(sections.songId, id)).orderBy(asc(sections.position)).all()};
}

export function createSong(input: SongInput): SongDetails {
  const {db, sqlite} = getDatabase();
  const parsed = parseChordPro(input.chordproContent);
  const now = Date.now();
  const id = crypto.randomUUID();
  const currentKey = input.currentKey || input.originalKey || parsed.metadata.key;
  const song = {
    id,
    title: input.title,
    artist: input.artist || parsed.metadata.artist,
    album: input.album || parsed.metadata.album,
    originalKey: input.originalKey || parsed.metadata.key,
    currentKey,
    transposeSemitones: input.transposeSemitones,
    bpm: input.bpm ?? parsed.metadata.tempo,
    timeSignature: input.timeSignature || parsed.metadata.time,
    duration: input.duration,
    coverImage: input.coverImage,
    chordproContent: input.chordproContent,
    notes: input.notes,
    createdAt: now,
    updatedAt: now,
  };
  const rows = sectionRows(id, input.chordproContent);
  sqlite.transaction(() => {
    db.insert(songs).values(song).run();
    if (rows.length > 0) db.insert(sections).values(rows).run();
  })();
  return getSong(id)!;
}

export function updateSong(id: string, input: SongInput): SongDetails | null {
  const existing = getSong(id);
  if (!existing) return null;
  const {db, sqlite} = getDatabase();
  const now = Date.now();
  const rows = sectionRows(id, input.chordproContent);
  sqlite.transaction(() => {
    db.update(songs).set({...input, updatedAt: now}).where(eq(songs.id, id)).run();
    db.delete(sections).where(eq(sections.songId, id)).run();
    if (rows.length > 0) db.insert(sections).values(rows).run();
  })();
  return getSong(id);
}

export function deleteSong(id: string): boolean {
  const {db} = getDatabase();
  return db.delete(songs).where(eq(songs.id, id)).run().changes > 0;
}

export function duplicateSong(id: string): SongDetails | null {
  const existing = getSong(id);
  if (!existing) return null;
  return createSong({
    title: `${existing.title} copy`,
    artist: existing.artist,
    album: existing.album,
    originalKey: existing.originalKey,
    currentKey: existing.currentKey,
    transposeSemitones: existing.transposeSemitones,
    bpm: existing.bpm,
    timeSignature: existing.timeSignature,
    duration: existing.duration,
    coverImage: existing.coverImage,
    chordproContent: existing.chordproContent,
    notes: existing.notes,
  });
}

export function createEmptySong(): SongDetails {
  return createSong({
    title: "Untitled chart",
    artist: "",
    album: "",
    originalKey: "",
    currentKey: "",
    transposeSemitones: 0,
    bpm: null,
    timeSignature: "",
    duration: null,
    coverImage: null,
    chordproContent: "{start_of_verse}\n\n{end_of_verse}",
    notes: "",
  });
}

export function normalizeSectionType(value: string): SectionType {
  const allowed: SectionType[] = ["intro", "verse", "pre-chorus", "chorus", "bridge", "outro", "tag", "custom"];
  return allowed.includes(value as SectionType) ? (value as SectionType) : "custom";
}
