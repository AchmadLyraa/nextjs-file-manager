"use client";

import { useState, useCallback, useEffect } from "react";
import {
  getFolders,
  getFiles,
  getFolderById,
  uploadFileContent,
  createFolder as serverCreateFolder,
  createFile as serverCreateFile,
  deleteFolder as serverDeleteFolder,
  deleteFile as serverDeleteFile,
} from "@/app/actions/file-manager";

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface File {
  id: string;
  filename: string;
  storagePath: string;
  mimeType: string | null;
  size: number | null;
  folderId: string;
  createdAt: string;
  updatedAt: string;
}

export function useFileManager() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<
    (Folder | { id: null; name: string })[]
  >([{ id: null, name: "Home" }]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch folders and build path
  const fetchFoldersAndBuildPath = useCallback(
    async (parentId: string | null = null) => {
      setLoading(true);
      setError(null);
      try {
        const result = await getFolders(parentId);
        if (result.success) {
          setFolders(result.data as Folder[]);
        } else {
          setError(result.error || "Failed to fetch folders");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Fetch files
  const fetchFiles = useCallback(async (folderId: string | null) => {
    setLoading(true);
    setError(null);
    try {
      const result = await getFiles(folderId);
      if (result.success) {
        setFiles(result.data as File[]);
      } else {
        setError(result.error || "Failed to fetch files");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  // Build breadcrumb path
  // const buildBreadcrumbsForFolder = useCallback(
  //   async (
  //     folderId: string | null,
  //   ): Promise<(Folder | { id: null; name: string })[]> => {
  //     if (!folderId) {
  //       return [{ id: null, name: "Home" }];
  //     }

  //     const path: Folder[] = [];
  //     let currentId: string | null = folderId;
  //     const allFoldersMap = new Map<string, Folder>();

  //     // Fetch root folders to build map
  //     const rootResult = await getFolders(null);
  //     if (rootResult.success) {
  //       const rootFolders = rootResult.data as Folder[];
  //       rootFolders.forEach((f) => allFoldersMap.set(f.id, f));
  //     }

  //     // Walk up the tree
  //     while (currentId && allFoldersMap.has(currentId)) {
  //       const folder = allFoldersMap.get(currentId)!;
  //       path.unshift(folder);
  //       currentId = folder.parentId;

  //       // If we need a parent that's not loaded, fetch it
  //       if (currentId && !allFoldersMap.has(currentId)) {
  //         const parentResult = await getFolders(null);
  //         if (parentResult.success) {
  //           const parentFolders = parentResult.data as Folder[];
  //           parentFolders.forEach((f) => allFoldersMap.set(f.id, f));
  //         }
  //       }
  //     }

  //     return [{ id: null, name: "Home" }, ...path];
  //   },
  //   [],
  // );
  const buildBreadcrumbsForFolder = useCallback(
    async (
      folderId: string | null,
    ): Promise<(Folder | { id: null; name: string })[]> => {
      if (!folderId) {
        return [{ id: null, name: "Home" }];
      }

      const path: Folder[] = [];
      let currentId: string | null = folderId;

      while (currentId) {
        const result = await getFolderById(currentId);
        if (result.success && result.data) {
          path.unshift(result.data as Folder);
          currentId = (result.data as Folder).parentId;
        } else {
          break;
        }
      }

      return [{ id: null, name: "Home" }, ...path];
    },
    [],
  );

  // Create folder
  const createFolder = useCallback(
    async (name: string, parentId: string | null = null) => {
      setError(null);
      try {
        const result = await serverCreateFolder(name, parentId);
        if (result.success) {
          const newFolder = result.data as Folder;
          setFolders((prev) => [...prev, newFolder]);
          return newFolder;
        } else {
          setError(result.error || "Failed to create folder");
          return null;
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Unknown error";
        setError(errorMsg);
        return null;
      }
    },
    [],
  );

  // Create file
  const createFile = useCallback(
    async (file: globalThis.File, folderId?: string) => {
      setError(null);
      try {
        // Baca file jadi ArrayBuffer lalu convert ke base64
        const arrayBuffer = await file.arrayBuffer();
        const base64 = btoa(
          Array.from(new Uint8Array(arrayBuffer))
            .map((b) => String.fromCharCode(b))
            .join(""),
        );

        const uploadResult = await uploadFileContent(
          file.name,
          folderId || "root",
          base64, // string only, no Uint8Array
        );

        if (!uploadResult.success) {
          setError(uploadResult.error || "Failed to upload file");
          return null;
        }

        // Simpan metadata ke DB
        const result = await serverCreateFile(
          file.name,
          folderId,
          file.type || "application/octet-stream",
          file.size,
        );

        if (result.success) {
          const newFile = result.data as File;
          setFiles((prev) => [...prev, newFile]);
          return newFile;
        } else {
          setError(result.error || "Failed to create file");
          return null;
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Unknown error";
        setError(errorMsg);
        return null;
      }
    },
    [],
  );

  // Delete folder
  const deleteFolder = useCallback(async (folderId: string) => {
    setError(null);
    try {
      const result = await serverDeleteFolder(folderId);
      if (result.success) {
        setFolders((prev) => prev.filter((f) => f.id !== folderId));
        return true;
      } else {
        setError(result.error || "Failed to delete folder");
        return false;
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Unknown error";
      setError(errorMsg);
      return false;
    }
  }, []);

  // Delete file
  const deleteFile = useCallback(async (fileId: string) => {
    setError(null);
    try {
      const result = await serverDeleteFile(fileId);
      if (result.success) {
        setFiles((prev) => prev.filter((f) => f.id !== fileId));
        return true;
      } else {
        setError(result.error || "Failed to delete file");
        return false;
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Unknown error";
      setError(errorMsg);
      return false;
    }
  }, []);

  // Navigate to folder
  const navigateToFolder = useCallback(
    async (folderId: string | null) => {
      setCurrentFolderId(folderId);
      await fetchFoldersAndBuildPath(folderId);

      const crumbs = await buildBreadcrumbsForFolder(folderId);
      setBreadcrumbs(crumbs);

      // Always fetch files, including root folder (pass null)
      await fetchFiles(folderId);
    },
    [fetchFoldersAndBuildPath, buildBreadcrumbsForFolder, fetchFiles],
  );

  // Initialize with root folder
  useEffect(() => {
    navigateToFolder(null);
  }, []);

  return {
    folders,
    files,
    currentFolderId,
    breadcrumbs,
    loading,
    error,
    createFolder,
    createFile,
    deleteFolder,
    deleteFile,
    navigateToFolder,
  };
}
