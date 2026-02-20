'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getFolders(parentId: string | null = null) {
  try {
    const folders = await prisma.folder.findMany({
      where: {
        parentId: parentId === '' ? null : parentId,
      },
      orderBy: {
        name: 'asc',
      },
    })
    return { success: true, data: folders }
  } catch (error) {
    console.error('Error fetching folders:', error)
    return { success: false, error: 'Failed to fetch folders' }
  }
}

export async function getFiles(folderId: string) {
  try {
    const files = await prisma.file.findMany({
      where: {
        folderId: folderId === '' ? undefined : folderId,
      },
      orderBy: {
        filename: 'asc',
      },
    })
    return { success: true, data: files }
  } catch (error) {
    console.error('Error fetching files:', error)
    return { success: false, error: 'Failed to fetch files' }
  }
}

export async function createFolder(name: string, parentId: string | null = null) {
  try {
    if (!name || !name.trim()) {
      return { success: false, error: 'Folder name is required' }
    }

    const folder = await prisma.folder.create({
      data: {
        name: name.trim(),
        parentId: parentId === '' ? null : parentId,
      },
    })

    revalidatePath('/')
    return { success: true, data: folder }
  } catch (error) {
    console.error('Error creating folder:', error)
    return { success: false, error: 'Failed to create folder' }
  }
}

export async function createFile(
  filename: string,
  folderId: string,
  mimeType?: string,
  size?: number
) {
  try {
    if (!filename || !filename.trim()) {
      return { success: false, error: 'Filename is required' }
    }

    if (!folderId || folderId === '') {
      return { success: false, error: 'Folder ID is required' }
    }

    const file = await prisma.file.create({
      data: {
        filename: filename.trim(),
        folderId,
        mimeType: mimeType || null,
        size: size || null,
        storagePath: `/files/${folderId}/${filename}`,
      },
    })

    revalidatePath('/')
    return { success: true, data: file }
  } catch (error) {
    console.error('Error creating file:', error)
    return { success: false, error: 'Failed to create file' }
  }
}

export async function deleteFolder(folderId: string) {
  try {
    if (!folderId) {
      return { success: false, error: 'Folder ID is required' }
    }

    const deleteSubfoldersRecursive = async (id: string): Promise<void> => {
      const subfolders = await prisma.folder.findMany({
        where: { parentId: id },
      })

      for (const subfolder of subfolders) {
        await deleteSubfoldersRecursive(subfolder.id)
      }

      await prisma.file.deleteMany({
        where: { folderId: id },
      })

      await prisma.folder.delete({
        where: { id },
      })
    }

    await deleteSubfoldersRecursive(folderId)

    revalidatePath('/')
    return { success: true }
  } catch (error) {
    console.error('Error deleting folder:', error)
    return { success: false, error: 'Failed to delete folder' }
  }
}

export async function deleteFile(fileId: string) {
  try {
    if (!fileId) {
      return { success: false, error: 'File ID is required' }
    }

    await prisma.file.delete({
      where: {
        id: fileId,
      },
    })

    revalidatePath('/')
    return { success: true }
  } catch (error) {
    console.error('Error deleting file:', error)
    return { success: false, error: 'Failed to delete file' }
  }
}
