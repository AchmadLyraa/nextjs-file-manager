"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getFolders(parentId: string | null = null) {
  try {
    const folders = await prisma.folder.findMany({
      where: {
        parentId: parentId === "" ? null : parentId,
      },
      orderBy: {
        name: "asc",
      },
    });
    return { success: true, data: folders };
  } catch (error) {
    console.error("Error fetching folders:", error);
    return { success: false, error: "Failed to fetch folders" };
  }
}

export async function getFiles(folderId: string | null) {
  try {
    const files = await prisma.file.findMany({
      where: {
        folderId: folderId === "root" || !folderId ? null : folderId,
      },
      orderBy: {
        filename: "asc",
      },
    });
    return { success: true, data: files };
  } catch (error) {
    console.error("Error fetching files:", error);
    return { success: false, error: "Failed to fetch files" };
  }
}

export async function createFolder(
  name: string,
  parentId: string | null = null,
) {
  try {
    if (!name || !name.trim()) {
      return { success: false, error: "Folder name is required" };
    }

    const folder = await prisma.folder.create({
      data: {
        name: name.trim(),
        parentId: parentId === "" ? null : parentId,
      },
    });

    revalidatePath("/");
    return { success: true, data: folder };
  } catch (error) {
    console.error("Error creating folder:", error);
    return { success: false, error: "Failed to create folder" };
  }
}

export async function createFile(
  filename: string,
  folderId?: string,
  mimeType?: string,
  size?: number,
) {
  try {
    if (!filename || !filename.trim()) {
      return { success: false, error: "Filename is required" };
    }

    const trimmedFilename = filename.trim();
    // Use null for root folder, otherwise use the provided folderId
    const actualFolderId = folderId === "root" || !folderId ? null : folderId;

    const file = await prisma.file.create({
      data: {
        filename: trimmedFilename,
        folderId: actualFolderId,
        mimeType: mimeType || null,
        size: size || null,
        storagePath: `/public/files/${trimmedFilename}`,
      },
    });

    revalidatePath("/");
    return { success: true, data: file };
  } catch (error) {
    console.error("Error creating file:", error);
    return { success: false, error: "Failed to create file" };
  }
}

export async function uploadFileContent(
  filename: string,
  folderId: string,
  fileData: string | Buffer,
) {
  try {
    if (!filename || !filename.trim()) {
      return { success: false, error: "Filename is required" };
    }

    const { writeFile, mkdir } = await import("fs/promises");
    const { join } = await import("path");

    // Create public/files directory if it doesn't exist
    const filesDir = join(process.cwd(), "public", "files");
    await mkdir(filesDir, { recursive: true });

    // Write file to public/files
    const filePath = join(filesDir, filename.trim());
    const buffer = Buffer.from(fileData as string, "base64");
    await writeFile(filePath, buffer);

    return { success: true, path: `/public/files/${filename.trim()}` };
  } catch (error) {
    console.error("Error uploading file:", error);
    return { success: false, error: "Failed to upload file" };
  }
}

export async function deleteFolder(folderId: string) {
  try {
    if (!folderId) {
      return { success: false, error: "Folder ID is required" };
    }

    // 1. Kumpulkan semua folder descendant (recursive)
    async function getAllDescendantFolderIds(
      parentId: string,
    ): Promise<string[]> {
      const children = await prisma.folder.findMany({
        where: { parentId },
        select: { id: true },
      });

      let ids: string[] = [];

      for (const child of children) {
        ids.push(child.id);
        const subIds = await getAllDescendantFolderIds(child.id);
        ids = ids.concat(subIds);
      }

      return ids;
    }

    const descendantIds = await getAllDescendantFolderIds(folderId);
    const allFolderIds = [folderId, ...descendantIds];

    // 2. Ambil semua file dari seluruh subtree
    const files = await prisma.file.findMany({
      where: {
        folderId: {
          in: allFolderIds,
        },
      },
    });

    // 3. Hapus file fisik
    const { unlink } = await import("fs/promises");
    const { join } = await import("path");

    for (const file of files) {
      try {
        const storageBase = process.env.STORAGE_BASE_PATH || "public/files";
        const filePath = join(
          process.cwd(),
          storageBase,
          file.storagePath.replace("files/", ""),
        );
        await unlink(filePath);
      } catch {
        // abaikan kalau file fisik tidak ada
      }
    }

    // 4. Hapus folder root saja
    // Subfolder & file metadata otomatis cascade di DB
    await prisma.folder.delete({
      where: { id: folderId },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Error deleting folder:", error);
    return { success: false, error: "Failed to delete folder" };
  }
}

export async function deleteFile(fileId: string) {
  try {
    if (!fileId) {
      return { success: false, error: "File ID is required" };
    }

    // Ambil data file dulu untuk dapat storagePath
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      return { success: false, error: "File not found" };
    }

    // Hapus metadata dari DB
    await prisma.file.delete({
      where: { id: fileId },
    });

    // Hapus file fisik
    try {
      const { unlink } = await import("fs/promises");
      const { join } = await import("path");

      const storageBase = process.env.STORAGE_BASE_PATH || "public/files";
      const filePath = join(
        process.cwd(),
        storageBase,
        file.storagePath.replace("files/", ""),
      );

      await unlink(filePath);
    } catch (fsError) {
      // File fisik tidak ada tidak masalah, metadata sudah terhapus
      console.warn("File fisik tidak ditemukan:", fsError);
    }

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Error deleting file:", error);
    return { success: false, error: "Failed to delete file" };
  }
}

export async function getFolderById(folderId: string) {
  try {
    const folder = await prisma.folder.findUnique({
      where: { id: folderId },
    });
    return { success: true, data: folder };
  } catch (error) {
    return { success: false, error: "Failed to fetch folder" };
  }
}
