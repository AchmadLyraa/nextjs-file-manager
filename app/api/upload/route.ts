import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as globalThis.File;
    const folderId = formData.get("folderId") as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 },
      );
    }

    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, error: "Ukuran file maksimal 10MB" },
        { status: 400 },
      );
    }

    // Simpan file fisik
    const filesDir = join(process.cwd(), "public", "files");
    await mkdir(filesDir, { recursive: true });
    const filePath = join(filesDir, file.name);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    // Simpan metadata ke DB
    const actualFolderId = !folderId || folderId === "root" ? null : folderId;
    const dbFile = await prisma.file.create({
      data: {
        filename: file.name,
        folderId: actualFolderId,
        mimeType: file.type || null,
        size: file.size || null,
        storagePath: `/public/files/${file.name}`,
      },
    });

    return NextResponse.json({ success: true, data: dbFile });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload file" },
      { status: 500 },
    );
  }
}
