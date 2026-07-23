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
