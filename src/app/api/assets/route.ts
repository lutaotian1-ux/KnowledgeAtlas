import { NextRequest, NextResponse } from "next/server";
import { createAsset, deleteAsset, getAssetsByNote } from "@/db/queries";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const noteId = searchParams.get("noteId");
  if (noteId) {
    const assets = getAssetsByNote(noteId);
    return NextResponse.json(assets);
  }
  return NextResponse.json([]);
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const noteId = formData.get("noteId") as string;
    const file = formData.get("file") as File;

    if (!noteId || !file) {
      return NextResponse.json({ error: "Missing noteId or file" }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ["image/png", "image/jpeg", "image/gif", "image/svg+xml", "image/webp", "image/bmp"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate unique filename
    const ext = path.extname(file.name) || ".png";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const relativePath = `assets/${noteId}/${filename}`;
    const uploadDir = path.join(process.cwd(), "public", "assets", noteId);
    const filePath = path.join(uploadDir, filename);

    // Ensure directory exists
    await mkdir(uploadDir, { recursive: true });

    // Write file
    await writeFile(filePath, buffer);

    // Save to database
    const asset = createAsset({
      noteId,
      filename,
      originalName: file.name,
      mimeType: file.type,
      size: file.size,
      path: `/${relativePath}`,
    });

    return NextResponse.json({ asset, url: `/${relativePath}` });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const asset = deleteAsset(id);
  if (asset) {
    try {
      const filePath = path.join(process.cwd(), "public", asset.path);
      await unlink(filePath);
    } catch {
      // File may not exist, ignore
    }
  }
  return NextResponse.json({ success: true });
}