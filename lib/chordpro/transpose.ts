import type {AccidentalPreference, ChordProDocument} from "./types";

const naturalPitches: Record<string, number> = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
const sharpNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const flatNames = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

export type ParsedChord = {
  root: string;
  suffix: string;
  bass?: string;
};

function pitchFor(value: string): number | null {
  const root = value.toUpperCase();
  const natural = naturalPitches[root[0]];
  if (natural === undefined) return null;
  const accidental = root[1] === "#" ? 1 : root[1] === "B" ? -1 : 0;
  return (natural + accidental + 12) % 12;
}

export function parseChordSymbol(value: string): ParsedChord | null {
  const match = value.trim().match(/^([A-Ga-g](?:#|b)?)([^/]*)?(?:\/([A-Ga-g](?:#|b)?))?$/);
  if (!match || pitchFor(match[1]) === null) return null;
  if (match[3] && pitchFor(match[3]) === null) return null;
  return {root: match[1], suffix: match[2] ?? "", bass: match[3]};
}

function displayPitch(pitch: number, preference: AccidentalPreference): string {
  return (preference === "flat" ? flatNames : sharpNames)[(pitch + 12) % 12];
}

export function transposeChord(value: string, semitones: number, preference: AccidentalPreference = "sharp"): string {
  const parsed = parseChordSymbol(value);
  if (!parsed) return value;
  const rootPitch = pitchFor(parsed.root);
  if (rootPitch === null) return value;
  const bassPitch = parsed.bass ? pitchFor(parsed.bass) : null;
  const root = displayPitch(rootPitch + semitones, preference);
  const bass = bassPitch === null ? "" : `/${displayPitch(bassPitch + semitones, preference)}`;
  return `${root}${parsed.suffix}${bass}`;
}

export function transposeKey(value: string, semitones: number, preference: AccidentalPreference = "sharp"): string {
  const match = value.trim().match(/^([A-Ga-g](?:#|b)?)(.*)$/);
  if (!match || pitchFor(match[1]) === null) return value;
  return `${displayPitch(pitchFor(match[1])! + semitones, preference)}${match[2]}`;
}

export function transposeDocument(document: ChordProDocument, semitones: number, preference: AccidentalPreference): ChordProDocument {
  return {
    ...document,
    sections: document.sections.map((section) => ({
      ...section,
      lines: section.lines.map((line) =>
        line.kind === "line"
          ? {...line, segments: line.segments.map((segment) => ({...segment, chord: segment.chord ? transposeChord(segment.chord, semitones, preference) : undefined}))}
          : line,
      ),
    })),
  };
}
