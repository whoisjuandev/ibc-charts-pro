export type SectionType =
  | "intro"
  | "verse"
  | "pre-chorus"
  | "chorus"
  | "bridge"
  | "outro"
  | "tag"
  | "custom";

export type ParserError = {
  line: number;
  message: string;
};

export type ChartSegment = {
  chord?: string;
  lyrics: string;
};

export type ChartLine =
  | {kind: "line"; segments: ChartSegment[]}
  | {kind: "comment"; text: string}
  | {kind: "pagebreak"};

export type ChordProSection = {
  id: string;
  label: string;
  type: SectionType;
  lines: ChartLine[];
  source: string;
};

export type ChordProMetadata = {
  title: string;
  artist: string;
  album: string;
  key: string;
  tempo: number | null;
  time: string;
};

export type ChordProDocument = {
  metadata: ChordProMetadata;
  sections: ChordProSection[];
  errors: ParserError[];
  source: string;
};

export type AccidentalPreference = "sharp" | "flat";

export type PdfOptions = {
  paperSize: "a4" | "letter";
  orientation: "portrait" | "landscape";
  columns: 1 | 2;
  fontSize: number;
  margin: number;
  notesStyle: "side" | "below" | "hidden";
  accidentalPreference: AccidentalPreference;
};
