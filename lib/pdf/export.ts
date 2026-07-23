import {PDFDocument, PDFFont, PDFPage, rgb, StandardFonts} from "pdf-lib";
import {parseChordPro} from "../chordpro/parser";
import {transposeDocument} from "../chordpro/transpose";
import type {AccidentalPreference, ChordProDocument, PdfOptions} from "../chordpro/types";

type PdfChart = {
  title: string;
  artist: string;
  album: string;
  originalKey: string;
  currentKey: string;
  transposeSemitones: number;
  bpm: number | null;
  timeSignature: string;
  chordproContent: string;
  notes: string;
};

type RenderRow = {kind: "section" | "line" | "comment" | "pagebreak"; section?: string; chords?: string; lyrics?: string; comment?: string};

const dark = rgb(0.13, 0.16, 0.2);
const muted = rgb(0.39, 0.43, 0.49);
const accent = rgb(0.12, 0.34, 0.67);

function plainMarkdown(value: string): string {
  return value
    .replace(/^\s{0,3}#{1,6}\s*/gm, "")
    .replace(/[`*_~]/g, "")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .trim();
}

function documentRows(document: ChordProDocument): RenderRow[] {
  return document.sections.flatMap((section) => [
    {kind: "section", section: section.label} as RenderRow,
    ...section.lines.map((line) => {
      if (line.kind === "pagebreak") return {kind: "pagebreak"} as RenderRow;
      if (line.kind === "comment") return {kind: "comment", comment: line.text} as RenderRow;
      return {
        kind: "line",
        chords: line.segments.map((segment) => segment.chord ?? "").join("  "),
        lyrics: line.segments.map((segment) => segment.lyrics).join(""),
      } as RenderRow;
    }),
  ]);
}

function wrapText(text: string, maxWidth: number, font: PDFFont, size: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  if (current) lines.push(current);
  return lines;
}

function drawWrapped(page: PDFPage, text: string, x: number, y: number, maxWidth: number, font: PDFFont, size: number, color = dark): number {
  const lines = wrapText(text, maxWidth, font, size);
  lines.forEach((line, index) => page.drawText(line, {x, y: y - index * (size * 1.35), size, font, color}));
  return Math.max(1, lines.length) * size * 1.35;
}

export async function exportChartPdf(
  chart: PdfChart,
  options: PdfOptions,
  preference: AccidentalPreference = "sharp",
): Promise<Uint8Array> {
  const parsed = parseChordPro(chart.chordproContent);
  const document = transposeDocument(parsed, chart.transposeSemitones, preference);
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdf.embedFont(StandardFonts.Courier);
  const italic = await pdf.embedFont(StandardFonts.HelveticaOblique);
  const paper = options.paperSize === "a4" ? [595.28, 841.89] : [612, 792];
  const [baseWidth, baseHeight] = paper;
  const width = options.orientation === "landscape" ? baseHeight : baseWidth;
  const height = options.orientation === "landscape" ? baseWidth : baseHeight;
  const columnGap = options.fontSize * 2.2;
  const columns = options.columns;
  const columnWidth = (width - options.margin * 2 - columnGap * (columns - 1)) / columns;
  const headerHeight = options.fontSize * 5.8;
  const bottom = options.margin + options.fontSize * 2.4;
  const pageRows = documentRows(document);
  const pages: PDFPage[] = [];
  let page = pdf.addPage([width, height]);
  pages.push(page);
  let column = 0;
  let y = height - options.margin;
  const columnStart = () => options.margin + column * (columnWidth + columnGap);

  const newColumn = () => {
    column += 1;
    if (column >= columns) {
      page = pdf.addPage([width, height]);
      pages.push(page);
      column = 0;
    }
    y = height - options.margin;
  };

  page.drawText(chart.title || document.metadata.title, {x: options.margin, y, size: options.fontSize + 7, font: bold, color: dark});
  y -= options.fontSize * 1.55;
  const subtitle = [chart.artist, chart.album].filter(Boolean).join(" / ");
  if (subtitle) {
    page.drawText(subtitle, {x: options.margin, y, size: options.fontSize, font: regular, color: muted});
    y -= options.fontSize * 1.3;
  }
  const facts = [chart.currentKey && `Key ${chart.currentKey}`, chart.bpm && `${chart.bpm} BPM`, chart.timeSignature].filter(Boolean).join("  ·  ");
  if (facts) page.drawText(facts, {x: options.margin, y, size: options.fontSize - 1, font: bold, color: accent});
  y -= headerHeight;

  for (const row of pageRows) {
    if (row.kind === "pagebreak") {
      page = pdf.addPage([width, height]);
      pages.push(page);
      column = 0;
      y = height - options.margin;
      continue;
    }
    const rowHeight = row.kind === "section"
      ? options.fontSize * 2.25
      : row.kind === "line"
        ? options.fontSize * 2.8
        : row.kind === "comment"
          ? Math.max(1, wrapText(row.comment ?? "", columnWidth, italic, options.fontSize - 1).length) * (options.fontSize - 1) * 1.35
          : options.fontSize * 1.65;
    if (y - rowHeight < bottom) newColumn();
    const x = columnStart();
    if (row.kind === "section") {
      page.drawText(row.section ?? "", {x, y, size: options.fontSize + 1, font: bold, color: accent});
      page.drawLine({start: {x, y: y - options.fontSize * 0.45}, end: {x: x + columnWidth, y: y - options.fontSize * 0.45}, thickness: 0.6, color: rgb(0.82, 0.85, 0.9)});
    } else if (row.kind === "comment") {
      drawWrapped(page, row.comment ?? "", x, y, columnWidth, italic, options.fontSize - 1, muted);
    } else if (row.kind === "line") {
      page.drawText(row.chords ?? "", {x, y, size: options.fontSize - 1, font: mono, color: accent});
      page.drawText(row.lyrics ?? "", {x, y: y - options.fontSize * 1.2, size: options.fontSize, font: mono, color: dark});
    }
    y -= rowHeight;
  }

  if (options.notesStyle !== "hidden" && chart.notes.trim()) {
    if (y - options.fontSize * 3 < bottom) newColumn();
    const x = columnStart();
    if (options.notesStyle === "side" && columns === 2) {
      const sideColumn = Math.min(1, column);
      const sideX = options.margin + sideColumn * (columnWidth + columnGap);
      page.drawText("Notes", {x: sideX, y, size: options.fontSize, font: bold, color: accent});
      drawWrapped(page, plainMarkdown(chart.notes), sideX, y - options.fontSize * 1.35, columnWidth, regular, options.fontSize - 1, muted);
    } else {
      page.drawText("Notes", {x, y, size: options.fontSize, font: bold, color: accent});
      drawWrapped(page, plainMarkdown(chart.notes), x, y - options.fontSize * 1.35, columnWidth, regular, options.fontSize - 1, muted);
    }
  }

  pages.forEach((pdfPage, index) => {
    pdfPage.drawText(`${index + 1} / ${pages.length}`, {x: width - options.margin - 50, y: options.margin / 2, size: options.fontSize - 3, font: regular, color: muted});
  });
  return pdf.save();
}
