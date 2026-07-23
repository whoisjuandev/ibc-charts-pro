import {NextRequest, NextResponse} from "next/server";
import {getSong} from "@/lib/db/repository";
import {exportChartPdf} from "@/lib/pdf/export";
import {pdfOptionsSchema} from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: NextRequest, context: {params: Promise<{id: string}>}) {
  const {id} = await context.params;
  const song = getSong(id);
  if (!song) return NextResponse.json({error: "Chart not found."}, {status: 404});
  try {
    const parsed = pdfOptionsSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({error: "Invalid PDF options."}, {status: 400});
    const bytes = await exportChartPdf(song, parsed.data, parsed.data.accidentalPreference);
    return new NextResponse(bytes as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${song.title.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "chart"}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({error: "Could not export the chart."}, {status: 500});
  }
}
