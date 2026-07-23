import {z} from "zod";

export const songInputSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  artist: z.string().trim().max(200).default(""),
  album: z.string().trim().max(200).default(""),
  originalKey: z.string().trim().max(20).default(""),
  currentKey: z.string().trim().max(20).default(""),
  transposeSemitones: z.number().int().min(-24).max(24).default(0),
  bpm: z.number().int().min(0).max(400).nullable().default(null),
  timeSignature: z.string().trim().max(20).default(""),
  duration: z.number().int().min(0).max(86400).nullable().default(null),
  coverImage: z.string().max(2_000_000).nullable().default(null),
  chordproContent: z.string().max(1_000_000).default(""),
  notes: z.string().max(1_000_000).default(""),
});

export const pdfOptionsSchema = z.object({
  paperSize: z.enum(["a4", "letter"]).default("a4"),
  orientation: z.enum(["portrait", "landscape"]).default("portrait"),
  columns: z.union([z.literal(1), z.literal(2)]).default(1),
  fontSize: z.number().min(7).max(24).default(11),
  margin: z.number().min(20).max(100).default(48),
  notesStyle: z.enum(["side", "below", "hidden"]).default("below"),
  accidentalPreference: z.enum(["sharp", "flat"]).default("sharp"),
});

export type SongInput = z.infer<typeof songInputSchema>;
export type PdfOptionsInput = z.infer<typeof pdfOptionsSchema>;
