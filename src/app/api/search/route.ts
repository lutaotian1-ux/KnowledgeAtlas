import { NextRequest, NextResponse } from "next/server";
import { searchNotes } from "@/db/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const results = searchNotes(q);
  return NextResponse.json(results);
}