import type {
  ChartLine,
  ChordProDocument,
  ChordProMetadata,
  ChordProSection,
  ParserError,
  SectionType,
} from "./types";
import {parseChordSymbol} from "./transpose";

const SECTION_TYPES: Record<string, SectionType> = {
  intro: "intro",
  verse: "verse",
  pre_chorus: "pre-chorus",
  prechorus: "pre-chorus",
  chorus: "chorus",
  bridge: "bridge",
  outro: "outro",
  tag: "tag",
};

const SECTION_LABELS: Record<SectionType, string> = {
  intro: "Intro",
  verse: "Verse",
  "pre-chorus": "Pre-Chorus",
  chorus: "Chorus",
  bridge: "Bridge",
  outro: "Outro",
  tag: "Tag",
  custom: "Custom",
};

const metadataKeys = new Set(["title", "t", "artist", "a", "album", "key", "tempo", "time"]);

function createSection(index: number, label = "Intro", type: SectionType = "intro"): ChordProSection {
  return {id: `section-${index + 1}`, label, type, lines: [], source: ""};
}

function parseMetadata(key: string, value: string, metadata: ChordProMetadata): boolean {
  const normalized = key.toLowerCase();
  if (!metadataKeys.has(normalized)) return false;
  if (normalized === "title" || normalized === "t") metadata.title = value;
  if (normalized === "artist" || normalized === "a") metadata.artist = value;
  if (normalized === "album") metadata.album = value;
  if (normalized === "key") metadata.key = value;
  if (normalized === "tempo") {
    const tempo = Number(value);
    metadata.tempo = Number.isFinite(tempo) ? tempo : null;
  }
  if (normalized === "time") metadata.time = value;
  return true;
}

function parseChordLine(value: string, lineNumber: number, errors: ParserError[]): ChartLine {
  const segments: {chord?: string; lyrics: string}[] = [];
  let cursor = 0;
  const tokenPattern = /\[([^\]]*)\]/g;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(value))) {
    if (match.index > cursor) {
      const lyrics = value.slice(cursor, match.index);
      const last = segments.at(-1);
      if (last?.chord) last.lyrics += lyrics;
      else segments.push({lyrics});
    }
    const chord = match[1].trim();
    if (!chord) {
      errors.push({line: lineNumber, message: "Empty chord token."});
    } else if (!parseChordSymbol(chord)) {
      errors.push({line: lineNumber, message: `Unrecognized chord token: ${chord}.`});
      segments.push({lyrics: match[0]});
    } else {
      segments.push({chord, lyrics: ""});
    }
    cursor = match.index + match[0].length;
  }

  if (cursor < value.length) {
    const lyrics = value.slice(cursor);
    const last = segments.at(-1);
    if (last?.chord) last.lyrics += lyrics;
    else segments.push({lyrics});
  }
  if (value.includes("[") && !value.includes("]")) {
    errors.push({line: lineNumber, message: "Unclosed chord token."});
  }

  if (segments.length === 0) segments.push({lyrics: value});
  return {kind: "line", segments};
}

function appendLine(section: ChordProSection, line: ChartLine, sourceLine: string): void {
  section.lines.push(line);
  section.source = section.source ? `${section.source}\n${sourceLine}` : sourceLine;
}

export function parseChordPro(source: string): ChordProDocument {
  const metadata: ChordProMetadata = {title: "Untitled chart", artist: "", album: "", key: "", tempo: null, time: ""};
  const errors: ParserError[] = [];
  const sections: ChordProSection[] = [];
  let current = createSection(0);
  let sectionIndex = 0;

  const pushCurrent = () => {
    if (current.lines.length > 0 || current.source || sections.length === 0) {
      sections.push(current);
      sectionIndex += 1;
    }
  };

  source.split(/\r?\n/).forEach((line, index) => {
    const lineNumber = index + 1;
    const trimmed = line.trim();
    const directive = trimmed.match(/^\{\s*([\w-]+)(?::\s*(.*?))?\s*\}$/);
    if (directive) {
      const key = directive[1].toLowerCase().replaceAll("-", "_");
      const value = directive[2]?.trim() ?? "";
      if (parseMetadata(key, value, metadata)) return;
      if (key === "new_page" || key === "pagebreak" || key === "column_break") {
        appendLine(current, {kind: "pagebreak"}, line);
        return;
      }
      if (key === "comment") {
        appendLine(current, {kind: "comment", text: value}, line);
        return;
      }
      if (key === "section") {
        const type = SECTION_TYPES[value.toLowerCase().replaceAll(" ", "_")] ?? "custom";
        current.label = value || SECTION_LABELS[type];
        current.type = type;
        return;
      }
      if (key.startsWith("start_of_") || key.startsWith("startof_") || key === "start_of" || key === "startof") {
        if (current.lines.length > 0) pushCurrent();
        const sectionName = key.includes("_") && !value ? key.replace(/^start(?:_of|of)_/, "") : value;
        const type = SECTION_TYPES[sectionName.toLowerCase()] ?? "custom";
        current = createSection(sectionIndex, SECTION_LABELS[type], type);
        return;
      }
      if (key.startsWith("end_of_") || key.startsWith("endof_") || key === "end_of" || key === "endof") {
        pushCurrent();
        current = createSection(sectionIndex);
        return;
      }
      errors.push({line: lineNumber, message: `Unknown directive: ${directive[1]}.`});
      appendLine(current, {kind: "comment", text: line}, line);
      return;
    }
    if (trimmed.startsWith("#")) {
      appendLine(current, {kind: "comment", text: trimmed.slice(1).trim()}, line);
      return;
    }
    appendLine(current, parseChordLine(line, lineNumber, errors), line);
  });
  pushCurrent();

  return {metadata, sections, errors, source};
}

export function sectionTypeLabel(type: SectionType): string {
  return SECTION_LABELS[type];
}

export function sectionSource(section: ChordProSection): string {
  return section.source;
}
