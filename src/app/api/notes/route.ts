import { NextRequest, NextResponse } from "next/server";
import { getNoteById, createNote, updateNote, deleteNote, toggleFavorite } from "@/db/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (id) {
    const note = getNoteById(id);
    return NextResponse.json(note);
  }
  return NextResponse.json(null);
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  const note = createNote(data);
  return NextResponse.json(note);
}

export async function PUT(request: NextRequest) {
  const { id, action, ...data } = await request.json();
  if (action === "toggleFavorite") {
    const note = toggleFavorite(id);
    return NextResponse.json(note);
  }
  const note = updateNote(id, data);
  return NextResponse.json(note);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (id) deleteNote(id);
  return NextResponse.json({ success: true });
}