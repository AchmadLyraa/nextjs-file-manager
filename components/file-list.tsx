"use client";
import { useState } from "react";
import { File } from "@/lib/use-file-manager";
import { Button } from "@/components/ui/button";
import {
  Trash2,
  File as FileIcon,
  FileImage,
  FileVideo,
  FileAudio,
  FileText,
  Sheet,
  Download,
  X,
} from "lucide-react";
import { formatFileSize, formatDate } from "@/lib/file-utils";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface FileListProps {
  files: File[];
  onDeleteFile: (fileId: string) => void;
}

function getFileIcon(mimeType: string | null) {
  if (!mimeType) return <FileIcon className="w-4 h-4 text-blue-500" />;
  if (mimeType.startsWith("image/"))
    return <FileImage className="w-4 h-4 text-green-500" />;
  if (mimeType.startsWith("video/"))
    return <FileVideo className="w-4 h-4 text-purple-500" />;
  if (mimeType.startsWith("audio/"))
    return <FileAudio className="w-4 h-4 text-yellow-500" />;
  if (mimeType === "application/pdf")
    return <FileText className="w-4 h-4 text-red-500" />;
  if (
    mimeType.includes("spreadsheet") ||
    mimeType.includes("excel") ||
    mimeType.includes("csv")
  )
    return <Sheet className="w-4 h-4 text-green-700" />;
  if (mimeType.includes("word") || mimeType.includes("document"))
    return <FileText className="w-4 h-4 text-blue-700" />;
  return <FileIcon className="w-4 h-4 text-blue-500" />;
}

function isPreviewable(mimeType: string | null): boolean {
  if (!mimeType) return false;
  return (
    mimeType.startsWith("image/") ||
    mimeType.startsWith("video/") ||
    mimeType.startsWith("audio/") ||
    mimeType === "application/pdf"
  );
}

function FilePreview({ file }: { file: File }) {
  const url = `/files/${file.storagePath.replace("files/", "")}`;
  const mime = file.mimeType || "";

  if (mime.startsWith("image/")) {
    return (
      <img
        src={url}
        alt={file.filename}
        className="max-w-full h-full object-contain mx-auto"
      />
    );
  }
  if (mime.startsWith("video/")) {
    return <video src={url} controls className="max-w-full h-full mx-auto" />;
  }
  if (mime.startsWith("audio/")) {
    return <audio src={url} controls className="w-full mt-4" />;
  }
  if (mime === "application/pdf") {
    return <iframe src={url} className="w-full h-full" />;
  }
  return null;
}

export function FileList({ files, onDeleteFile }: FileListProps) {
  const [previewFile, setPreviewFile] = useState<File | null>(null);

  const handleFileClick = (file: File) => {
    if (isPreviewable(file.mimeType)) {
      setPreviewFile(file);
    } else {
      // Download langsung untuk file yang tidak bisa di-preview
      const url = file.storagePath.replace("/public", "");
      const a = document.createElement("a");
      a.href = url;
      a.download = file.filename;
      a.click();
    }
  };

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
                <tr
                  key={file.id}
                  className="border-b hover:bg-muted/50 transition-colors"
                >
                  <td className="p-2">
                    <div
                      className="flex items-center gap-2 cursor-pointer hover:text-blue-500"
                      onClick={() => handleFileClick(file)}
                    >
                      {getFileIcon(file.mimeType)}
                      <span className="underline-offset-2 hover:underline">
                        {file.filename}
                      </span>
                      {!isPreviewable(file.mimeType) && (
                        <Download className="w-3 h-3 text-muted-foreground" />
                      )}
                    </div>
                  </td>
                  <td className="p-2 text-muted-foreground">
                    {formatFileSize(file.size || 0)}
                  </td>
                  <td className="p-2 text-muted-foreground">
                    {formatDate(new Date(file.updatedAt))}
                  </td>
                  <td className="p-2">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Hapus File?</AlertDialogTitle>
                          <AlertDialogDescription>
                            File <strong>{file.filename}</strong> akan terhapus
                            permanen.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction
                            autoFocus
                            className="bg-red-500 hover:bg-red-700"
                            onClick={() => onDeleteFile(file.id)}
                          >
                            Hapus
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Preview Modal */}
      <Dialog open={!!previewFile} onOpenChange={() => setPreviewFile(null)}>
        <DialogContent className="!max-w-screen-xl flex flex-col h-[95vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {previewFile && getFileIcon(previewFile.mimeType)}
              {previewFile?.filename}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto min-h-0">
            {previewFile && <FilePreview file={previewFile} />}
          </div>{" "}
          {/*<div className="flex justify-end mt-2 shrink-0">
            <a
              href={previewFile?.storagePath.replace("/public", "")}
              download={previewFile?.filename}
            >
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" />
                Download
              </Button>
            </a>
          </div>*/}
        </DialogContent>
      </Dialog>
    </div>
  );
}
