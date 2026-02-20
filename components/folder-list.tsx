'use client'

import { Folder } from '@/lib/use-file-manager'
import { Button } from '@/components/ui/button'
import { Trash2, Folder as FolderIcon } from 'lucide-react'

interface FolderListProps {
  folders: Folder[]
  onFolderClick: (folderId: string) => void
  onDeleteFolder: (folderId: string) => void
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
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDeleteFolder(folder.id)}
              className="text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))
      )}
    </div>
  )
}
