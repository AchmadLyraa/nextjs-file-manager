# Quick Start Guide

## 30-Second Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Setup database URL in .env.local
echo 'DATABASE_URL="postgresql://..."' > .env.local

# 3. Create tables
pnpm prisma migrate dev --name init

# 4. Run app
pnpm dev
```

Then go to `http://localhost:3000` and start using!

## Features (Do This)

### Create a Folder
1. Click "New Folder" button
2. Type folder name (e.g., "Projects")
3. Click "Create Folder"

### Navigate Into Folder
1. Click on folder name
2. Now you're inside it (see breadcrumb at top)

### Upload Files
1. Click "Upload File" button
2. Select files from computer
3. Files appear in table

### Create Nested Folders
1. Enter a folder (click on it)
2. Click "New Folder"
3. Create a folder inside
4. You can now go multiple levels deep

### Go Back
1. Click "Home" in breadcrumb OR
2. Click any folder in breadcrumb path

### Delete
1. Click trash icon next to folder/file
2. Confirm deletion
3. Items deleted (folder also deletes contents)

## File Structure

```
app/
├── page.tsx                 # Main UI
└── actions/
    └── file-manager.ts     # Database operations

components/
├── folder-list.tsx         # Folder display
├── file-list.tsx           # File table
├── folder-actions.tsx      # Create/Upload UI
└── breadcrumb-nav.tsx      # Navigation

lib/
├── use-file-manager.ts     # State management hook
├── file-utils.ts           # Helpers
└── prisma.ts              # Database client

prisma/
├── schema.prisma           # Database schema
└── migrations/             # Database changes
```

## API (Server Actions Only!)

No HTTP routes. All operations are server-side:

```typescript
// In components:
const { createFolder, createFile, deleteFolder, deleteFile } = useFileManager()

await createFolder("My Folder", parentFolderId)
await createFile("file.txt", folderId, "text/plain")
await deleteFolder(folderId)
await deleteFile(fileId)
```

## Database

PostgreSQL with Prisma ORM.

**Tables:**
- `Folder` - Folders (with parentId for nesting)
- `File` - Files (with folderId reference)

When you delete a folder, all files inside also delete (cascade).

## Environment

Create `.env.local`:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/filemanager"
```

## Commands

```bash
pnpm dev                    # Start dev server
pnpm build                  # Build for production
pnpm prisma studio         # View/edit database in GUI
pnpm prisma migrate dev    # Create/run migrations
pnpm prisma db push        # Sync schema to database
```

## Troubleshooting

**Error: DATABASE_URL not set**
→ Create `.env.local` file with your database URL

**Error: relation "Folder" does not exist**
→ Run `pnpm prisma migrate dev --name init`

**Error: Can't upload files**
→ Make sure you're inside a folder (not at root)

**Error: Connection refused**
→ PostgreSQL might not be running. Start it first.

## Key Concepts

### Server Actions
All operations happen on the server via `'use server'` functions. Client can't access database directly. Super secure.

### Nested Folders
Folders have a `parentId` field. This creates the tree structure. Root folders have `parentId = null`.

### Cascade Delete
Delete a folder = delete all subfolders and files inside. No orphaned data.

### Real-Time Updates
After any operation, `revalidatePath()` refreshes the UI automatically. No manual refresh needed.

## Next Steps

1. **Start the app** and test it
2. **Create some folders** to understand nesting
3. **Upload files** to different folders
4. **Check database** with `pnpm prisma studio`
5. **Deploy to Vercel** when ready

## Production

Before deploying:

1. Set `DATABASE_URL` in Vercel environment
2. Run migrations: `pnpm prisma migrate deploy`
3. Deploy code normally

That's it! Everything works on Vercel.

---

**Made with: Next.js 16 | React 19 | Prisma | PostgreSQL | shadcn/ui**
