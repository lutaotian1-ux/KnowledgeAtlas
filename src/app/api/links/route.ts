import { NextRequest, NextResponse } from "next/server";
import { getLinkedNotes, addNoteLink, removeNoteLink } from "@/db/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const noteId = searchParams.get("noteId");
  if (noteId) {
    const links = getLinkedNotes(noteId);
    return NextResponse.json(links);
  }
  return NextResponse.json([]);
}

export async function POST(request: NextRequest) {
  const { action, sourceNoteId, targetNoteId, linkId } = await request.json();
  if (action === "add" && sourceNoteId && targetNoteId) {
    const link = addNoteLink(sourceNoteId, targetNoteId);
    return NextResponse.json(link);
  }
  if (action === "remove" && linkId) {
    removeNoteLink(linkId);
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ error: "invalid action" }, { status: 400 });
}