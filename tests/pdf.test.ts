import {describe, expect, it} from "vitest";
import {exportChartPdf} from "../lib/pdf/export";

describe("PDF export", () => {
  it("creates a selectable-text PDF from the structured chart model", async () => {
    const bytes = await exportChartPdf(
      {
        title: "PDF Signal",
        artist: "Tester",
        album: "",
        originalKey: "C",
        currentKey: "D",
        transposeSemitones: 2,
        bpm: 96,
        timeSignature: "4/4",
        chordproContent: "{start_of_verse}\n[C]A short line\n{end_of_verse}",
        notes: "**Rehearsal:** enter softly.",
      },
      {paperSize: "letter", orientation: "landscape", columns: 2, fontSize: 11, margin: 48, notesStyle: "below", accidentalPreference: "sharp"},
      "sharp",
    );
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
    expect(bytes.byteLength).toBeGreaterThan(500);
  });
});
