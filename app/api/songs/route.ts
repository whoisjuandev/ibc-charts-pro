import {NextRequest, NextResponse} from "next/server";
import {createSong, listSongs} from "@/lib/db/repository";
import {songInputSchema} from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams.get("search") ?? "";
  const sortParam = request.nextUrl.searchParams.get("sort") ?? "modified";
  const sort = sortParam === "title" || sortParam === "created" ? sortParam : "modified";
  return NextResponse.json({songs: listSongs(search, sort)});
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = songInputSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({error: "Validation failed", details: parsed.error.flatten()}, {status: 400});
    return NextResponse.json({song: createSong(parsed.data)}, {status: 201});
  } catch {
    return NextResponse.json({error: "Could not create the chart."}, {status: 500});
  }
}
