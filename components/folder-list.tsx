"use client";

import { Folder } from "@/lib/use-file-manager";
import { Button } from "@/components/ui/button";
import { Trash2, Folder as FolderIcon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface FolderListProps {
  folders: Folder[];
  onFolderClick: (folderId: string) => void;
  onDeleteFolder: (folderId: string) => void;
}

export function FolderList({
  folders,
  onFolderClick,
  onDeleteFolder,
}: FolderListProps) {
  return (
    <div className="space-y-2">
      {folders.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4">No folders</p>
      ) : (
        folders.map((folder) => (
          <div
            key={folder.id}
            className="flex items-center justify-between p-3 bg-card rounded-lg border hover:bg-accent transition-colors"
          >
            <button
              onClick={() => onFolderClick(folder.id)}
              className="flex items-center gap-2 flex-1 text-left hover:text-blue-500 transition-colors"
            >
              <FolderIcon className="w-5 h-5 text-yellow-500" />
              <span className="font-medium">{folder.name}</span>
            </button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Hapus Folder?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Folder <strong>{folder.name}</strong> dan semua isinya akan
                    terhapus permanen.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction
                    autoFocus
                    className="bg-red-500 hover:bg-red-700"
                    onClick={() => onDeleteFolder(folder.id)}
                  >
                    Hapus
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ))
      )}
    </div>
  );
}
