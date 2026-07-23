import {describe, expect, it} from "vitest";
import {parseChordPro} from "../lib/chordpro/parser";
import {transposeChord, transposeDocument, transposeKey} from "../lib/chordpro/transpose";

describe("ChordPro parser", () => {
  it("reads metadata, sections, comments, page breaks, and chord tokens", () => {
    const document = parseChordPro(`{title: Signal}\n{artist: Example}\n{key: Am}\n{tempo: 92}\n{time: 6/8}\n{start_of_verse}\n# Lift softly\n[Am7/G]Follow the [C]light\n{new_page}\n{end_of_verse}`);
    expect(document.metadata).toMatchObject({title: "Signal", artist: "Example", key: "Am", tempo: 92, time: "6/8"});
    expect(document.sections[0].label).toBe("Verse");
    expect(document.sections[0].lines[1]).toEqual({kind: "line", segments: [{chord: "Am7/G", lyrics: "Follow the "}, {chord: "C", lyrics: "light"}]});
    expect(document.sections[0].lines[2]).toEqual({kind: "pagebreak"});
    expect(document.errors).toHaveLength(0);
  });

  it("keeps malformed source useful and reports a non-fatal error", () => {
    const document = parseChordPro("[CUnclosed lyric");
    expect(document.sections[0].lines[0].kind).toBe("line");
    expect(document.errors[0].message).toContain("Unclosed");
  });

  it("keeps unknown directives visible in the section source", () => {
    const document = parseChordPro("{start_of_verse}\n{custom_directive: value}\n[C]Line\n{end_of_verse}");
    expect(document.sections[0].source).toContain("{custom_directive: value}");
    expect(document.sections[0].lines[0]).toEqual({kind: "comment", text: "{custom_directive: value}"});
    expect(document.errors[0].message).toContain("Unknown directive");
  });
});

describe("Chord transposition", () => {
  it("transposes slash chords, sevenths, and minor suffixes", () => {
    expect(transposeChord("Am7/G", 2, "sharp")).toBe("Bm7/A");
    expect(transposeChord("Bb7", 2, "sharp")).toBe("C7");
    expect(transposeChord("C#dim", 1, "flat")).toBe("Ddim");
  });

  it("supports sharp and flat display preferences while preserving suffixes", () => {
    expect(transposeChord("C", 1, "sharp")).toBe("C#");
    expect(transposeChord("C", 1, "flat")).toBe("Db");
    expect(transposeKey("Am", 2, "flat")).toBe("Bm");
  });

  it("transposes a document without modifying the source", () => {
    const source = "{key: C}\n[C]Keep this source";
    const parsed = parseChordPro(source);
    const transposed = transposeDocument(parsed, 1, "sharp");
    expect(parsed.source).toBe(source);
    expect(parsed.sections[0].lines[0]).toEqual({kind: "line", segments: [{chord: "C", lyrics: "Keep this source"}]});
    expect(transposed.sections[0].lines[0]).toEqual({kind: "line", segments: [{chord: "C#", lyrics: "Keep this source"}]});
  });
});
