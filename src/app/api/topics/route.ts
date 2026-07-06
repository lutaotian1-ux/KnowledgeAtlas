import { NextRequest, NextResponse } from "next/server";
import { getTopicsBySubject, getTopicById, createTopic, updateTopic, deleteTopic } from "@/db/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const subjectId = searchParams.get("subjectId");
  if (id) {
    const topic = getTopicById(id);
    return NextResponse.json(topic);
  }
  if (subjectId) {
    const topics = getTopicsBySubject(subjectId);
    return NextResponse.json(topics);
  }
  return NextResponse.json([]);
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  const topic = createTopic(data);
  return NextResponse.json(topic);
}

export async function PUT(request: NextRequest) {
  const { id, ...data } = await request.json();
  const topic = updateTopic(id, data);
  return NextResponse.json(topic);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (id) deleteTopic(id);
  return NextResponse.json({ success: true });
}