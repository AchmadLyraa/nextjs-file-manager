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

    const ALLOWED_MIME_TYPES = [
      // Dokumen
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "text/markdown",
      "text/csv",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      // Gambar
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: "Tipe file tidak didukung" },
        { status: 400 },
      );
    }

    // Simpan file fisik
    const storageBase = process.env.STORAGE_BASE_PATH || "public/files";
    const filesDir = join(process.cwd(), storageBase);
    await mkdir(filesDir, { recursive: true });

    const ext =
      file.name.lastIndexOf(".") !== -1
        ? file.name.substring(file.name.lastIndexOf("."))
        : "";
    const baseName = file.name.substring(0, file.name.length - ext.length);
    const uniqueName = `${baseName}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}${ext}`;

    const filePath = join(filesDir, uniqueName);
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
        storagePath: `files/${uniqueName}`, // hanya relative path, tanpa base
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
