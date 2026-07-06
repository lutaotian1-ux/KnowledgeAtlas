import { NextRequest, NextResponse } from "next/server";
import { getAllTags, getTagsByNote, createTag, addTagToNote, removeTagFromNote } from "@/db/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const noteId = searchParams.get("noteId");
  if (noteId) {
    const tags = getTagsByNote(noteId);
    return NextResponse.json(tags);
  }
  const all = getAllTags();
  return NextResponse.json(all);
}

export async function POST(request: NextRequest) {
  const { action, noteId, tagId, name, color } = await request.json();
  if (action === "addToNote" && noteId && tagId) {
    addTagToNote(noteId, tagId);
    return NextResponse.json({ success: true });
  }
  if (action === "removeFromNote" && noteId && tagId) {
    removeTagFromNote(noteId, tagId);
    return NextResponse.json({ success: true });
  }
  const tag = createTag(name, color);
  return NextResponse.json(tag);
}