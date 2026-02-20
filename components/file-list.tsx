'use client'

import { File } from '@/lib/use-file-manager'
import { Button } from '@/components/ui/button'
import { Trash2, File as FileIcon } from 'lucide-react'
import { formatFileSize, formatDate } from '@/lib/file-utils'

interface FileListProps {
  files: File[]
  onDeleteFile: (fileId: string) => void
}

export function FileList({ files, onDeleteFile }: FileListProps) {
  return (
    <div className="space-y-2">
      {files.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4">No files</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted">
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Size</th>
                <th className="text-left p-2">Modified</th>
                <th className="text-left p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => (
                <tr key={file.id} className="border-b hover:bg-muted/50 transition-colors">
                  <td className="p-2">
                    <div className="flex items-center gap-2">
                      <FileIcon className="w-4 h-4 text-blue-500" />
                      <span>{file.filename}</span>
                    </div>
                  </td>
                  <td className="p-2 text-muted-foreground">
                    {formatFileSize(file.size || 0)}
                  </td>
                  <td className="p-2 text-muted-foreground">
                    {formatDate(new Date(file.updatedAt))}
                  </td>
                  <td className="p-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeleteFile(file.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
