import {mkdtempSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {afterEach, describe, expect, it} from "vitest";
import {createSong, getSong, listSongs, updateSong} from "../lib/db/repository";

const originalPath = process.env.DATABASE_PATH;
let temporaryPath = "";

afterEach(() => {
  if (originalPath) process.env.DATABASE_PATH = originalPath;
  else delete process.env.DATABASE_PATH;
  if (temporaryPath) rmSync(temporaryPath, {recursive: true, force: true});
  temporaryPath = "";
});

describe("SQLite chart persistence", () => {
  it("persists metadata and preserves ordered sections", () => {
    temporaryPath = mkdtempSync(join(tmpdir(), "local-chart-studio-"));
    process.env.DATABASE_PATH = join(temporaryPath, "charts.sqlite");
    const source = `{title: Order test}\n{start_of_chorus}\n[C]Chorus\n{end_of_chorus}\n{start_of_verse}\n[G]Verse\n{end_of_verse}`;
    const song = createSong({title: "Order test", artist: "Tester", album: "", originalKey: "C", currentKey: "C", transposeSemitones: 0, bpm: 100, timeSignature: "4/4", duration: null, coverImage: null, chordproContent: source, notes: "**Cue**"});
    expect(getSong(song.id)?.sections.map((section) => section.label)).toEqual(["Chorus", "Verse"]);
    expect(listSongs("order")[0]).toMatchObject({title: "Order test", artist: "Tester", sectionCount: 2});

    const updated = updateSong(song.id, {...song, title: "Updated order", chordproContent: `{start_of_bridge}\n[D]Bridge\n{end_of_bridge}\n{start_of_verse}\n[G]Verse\n{end_of_verse}`});
    expect(updated?.sections.map((section) => section.label)).toEqual(["Bridge", "Verse"]);
    expect(getSong(song.id)?.notes).toBe("**Cue**");
  });
});
