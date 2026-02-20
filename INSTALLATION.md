# File Manager - Installation & Setup Guide

## Overview
This is a full-stack file manager application built with:
- **Frontend**: Next.js 16 with React 19
- **Backend**: Server Actions (no API routes)
- **Database**: PostgreSQL with Prisma ORM
- **UI**: shadcn/ui components

## Features
✅ Nested folder structure (folders within folders)
✅ File upload support
✅ Delete folders (cascade deletes)
✅ Delete files
✅ Breadcrumb navigation
✅ Full database persistence

## Prerequisites
- Node.js 18+ and pnpm
- PostgreSQL database (local or cloud)

## Setup Steps

### 1. Install Dependencies
```bash
pnpm install
```
This will automatically install:
- `@prisma/client` - Database ORM
- `@prisma/cli` - Prisma tooling
- All other dependencies

### 2. Setup Environment Variables
Create a `.env.local` file in the root directory:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/filemanager"
```

Replace with your actual PostgreSQL connection string.

### 3. Setup Database
Run the Prisma migration to create tables:
```bash
pnpm prisma migrate dev --name init
```

Or if migration already exists:
```bash
pnpm prisma db push
```

### 4. Start Development Server
```bash
pnpm dev
```

The app will be available at `http://localhost:3000`

## Database Schema

### Folders Table
- `id`: UUID (primary key)
- `name`: String (folder name)
- `parentId`: UUID (nullable, self-reference for nesting)
- `createdAt`: DateTime
- `updatedAt`: DateTime

### Files Table
- `id`: UUID (primary key)
- `filename`: String
- `storagePath`: String
- `mimeType`: String (nullable)
- `size`: Integer (nullable)
- `folderId`: UUID (foreign key to Folders)
- `createdAt`: DateTime
- `updatedAt`: DateTime

## How It Works

### Architecture
```
app/
├── page.tsx                 # Main client component
├── actions/
│   └── file-manager.ts     # All server actions (no API routes!)
└── layout.tsx              # Layout with metadata

components/
├── folder-list.tsx         # Display folders
├── file-list.tsx           # Display files in table
├── folder-actions.tsx      # Create folder & upload files
├── breadcrumb-nav.tsx      # Navigation breadcrumbs

lib/
├── use-file-manager.ts     # Custom hook with full state management
├── file-utils.ts           # Utility functions
└── prisma.ts               # Prisma client singleton
```

### Server Actions Flow
1. **Client Component** calls hook function (e.g., `createFolder()`)
2. **Hook** calls Server Action (e.g., `serverCreateFolder()`)
3. **Server Action** validates input and performs database operation
4. **Prisma** executes SQL on PostgreSQL
5. **revalidatePath('/')** refreshes UI automatically
6. **Hook** updates local state for instant feedback

### Folder Nesting
- Root folders have `parentId = null`
- Nested folders have `parentId = parent_folder_id`
- Cascade delete: Deleting a folder deletes all children and files

## Features Explained

### Create Folders
- Click "New Folder" button
- Enter folder name
- Creates folder in current location (or root if at root)

### Upload Files
- Click "Upload File" button
- Select one or multiple files
- Files are created with metadata (name, size, MIME type)

### Navigate Folders
- Click on folder to enter it
- Breadcrumb shows your path: `Home > Folder1 > Folder2`
- Click on breadcrumb to navigate back

### Delete
- Click trash icon to delete folder or file
- Folders delete with all contents (cascade)
- Files delete immediately

## Troubleshooting

### "DATABASE_URL not set"
- Add `.env.local` file with `DATABASE_URL`
- Restart dev server with `pnpm dev`

### "Could not find DATABASE_URL"
- Check `.env.local` exists in root directory
- Verify connection string is correct
- Test connection: `pnpm prisma db execute --stdin < /dev/null`

### "relation \"Folder\" does not exist"
- Run migrations: `pnpm prisma migrate dev --name init`
- Or reset database: `pnpm prisma migrate reset` (⚠️ deletes data!)

### "File upload not working"
- Make sure you're in a folder (not at root)
- Check browser console for errors
- Verify `currentFolderId` is set

## Production Deployment

1. Set `DATABASE_URL` environment variable in Vercel
2. Run migrations before deployment:
   ```bash
   pnpm prisma migrate deploy
   ```
3. Deploy to Vercel (all code is compatible)

## Useful Commands

```bash
# View database in Prisma Studio
pnpm prisma studio

# Reset database (⚠️ deletes all data!)
pnpm prisma migrate reset

# Check database schema
pnpm prisma db execute --stdin

# Generate Prisma Client
pnpm prisma generate
```

## No API Routes!
This project uses **Server Actions** exclusively. No `/api/` directory exists. All database operations are secure server-side functions that cannot be called directly from client.

## Security Notes
- All operations are server-side validated
- Database operations use Prisma (prevents SQL injection)
- Cascade delete prevents orphaned files
- Proper error handling for all operations
