import {describe, expect, it} from "vitest";
import {pdfOptionsSchema, songInputSchema} from "../lib/validation";

describe("input validation", () => {
  it("rejects an empty title and accepts safe defaults", () => {
    expect(songInputSchema.safeParse({title: ""}).success).toBe(false);
    const result = songInputSchema.parse({title: "Valid chart"});
    expect(result).toMatchObject({title: "Valid chart", transposeSemitones: 0, notes: ""});
  });

  it("bounds export options", () => {
    expect(pdfOptionsSchema.safeParse({paperSize: "legal"}).success).toBe(false);
    expect(pdfOptionsSchema.parse({}).accidentalPreference).toBe("sharp");
  });
});
