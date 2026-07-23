import {NextRequest, NextResponse} from "next/server";
import {deleteSong, getSong, updateSong} from "@/lib/db/repository";
import {songInputSchema} from "@/lib/validation";

export const runtime = "nodejs";

type RouteContext = {params: Promise<{id: string}>};

export async function GET(_request: NextRequest, context: RouteContext) {
  const {id} = await context.params;
  const song = getSong(id);
  return song ? NextResponse.json({song}) : NextResponse.json({error: "Chart not found."}, {status: 404});
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const {id} = await context.params;
  try {
    const parsed = songInputSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({error: "Validation failed", details: parsed.error.flatten()}, {status: 400});
    const song = updateSong(id, parsed.data);
    return song ? NextResponse.json({song}) : NextResponse.json({error: "Chart not found."}, {status: 404});
  } catch {
    return NextResponse.json({error: "Could not update the chart."}, {status: 500});
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const {id} = await context.params;
  return deleteSong(id) ? NextResponse.json({ok: true}) : NextResponse.json({error: "Chart not found."}, {status: 404});
}
