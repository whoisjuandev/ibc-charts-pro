import {NextRequest, NextResponse} from "next/server";
import {duplicateSong} from "@/lib/db/repository";

export const runtime = "nodejs";

export async function POST(_request: NextRequest, context: {params: Promise<{id: string}>}) {
  const {id} = await context.params;
  const song = duplicateSong(id);
  return song ? NextResponse.json({song}, {status: 201}) : NextResponse.json({error: "Chart not found."}, {status: 404});
}
