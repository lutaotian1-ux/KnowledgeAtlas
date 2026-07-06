import { searchNotes } from "@/db/queries";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") || "";
  const results = searchNotes(q);
  return NextResponse.json(results);
}