"use client";

import { useCallback } from "react";
import { useFileManager, Folder } from "@/lib/use-file-manager";
import { FolderList } from "@/components/folder-list";
import { FileList } from "@/components/file-list";
import { FolderActions } from "@/components/folder-actions";
import { BreadcrumbNav } from "@/components/breadcrumb-nav";

export default function Home() {
  const {
    folders,
    files,
    currentFolderId,
    loading,
    error,
    createFolder,
    createFile,
    deleteFolder,
    deleteFile,
    navigateToFolder,
    breadcrumbs,
  } = useFileManager();

  const handleCreateFolder = useCallback(
    async (name: string) => {
      await createFolder(name, currentFolderId);
    },
    [createFolder, currentFolderId],
  );

  const handleCreateFile = useCallback(
    async (filename: string) => {
      const targetFolderId = currentFolderId || "root";
      await createFile(filename, targetFolderId, "application/octet-stream");
    },
    [createFile, currentFolderId],
  );

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">File Manager</h1>
          <BreadcrumbNav
            breadcrumbs={breadcrumbs}
            onNavigate={navigateToFolder}
          />
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 rounded-md">
            Error: {error}
          </div>
        )}

        <div className="mb-6">
          <FolderActions
            onCreateFolder={handleCreateFolder}
            onCreateFile={handleCreateFile}
          />
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">
            Loading...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <h2 className="text-lg font-semibold mb-4">Folders</h2>
              <FolderList
                folders={folders}
                onFolderClick={navigateToFolder}
                onDeleteFolder={deleteFolder}
              />
            </div>

            <div className="lg:col-span-2">
              <h2 className="text-lg font-semibold mb-4">Files</h2>
              <FileList files={files} onDeleteFile={deleteFile} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
