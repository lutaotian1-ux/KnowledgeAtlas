import { NextRequest, NextResponse } from "next/server";
import { exportAllData, importAllData } from "@/db/queries";

export async function GET() {
  const data = exportAllData();
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  try {
    importAllData(data);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Import failed" }, { status: 400 });
  }
}