import { NextRequest, NextResponse } from "next/server";
import { getAllSubjects, getSubjectById, createSubject, updateSubject, deleteSubject } from "@/db/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (id) {
    const subject = getSubjectById(id);
    return NextResponse.json(subject);
  }
  const all = getAllSubjects();
  return NextResponse.json(all);
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  const subject = createSubject(data);
  return NextResponse.json(subject);
}

export async function PUT(request: NextRequest) {
  const { id, ...data } = await request.json();
  const subject = updateSubject(id, data);
  return NextResponse.json(subject);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (id) deleteSubject(id);
  return NextResponse.json({ success: true });
}