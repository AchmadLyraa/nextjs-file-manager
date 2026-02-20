'use client'

import { Folder } from '@/lib/use-file-manager'
import { Button } from '@/components/ui/button'
import { ChevronRight, Home } from 'lucide-react'

interface BreadcrumbNavProps {
  breadcrumbs: (Folder | { id: null; name: 'Home' })[]
  onNavigate: (folderId: string | null) => void
}

export function BreadcrumbNav({ breadcrumbs, onNavigate }: BreadcrumbNavProps) {
  return (
    <div className="flex items-center gap-1">
      {breadcrumbs.map((item, index) => (
        <div key={index} className="flex items-center gap-1">
          {index > 0 && <ChevronRight className="w-4 h-4 text-muted-foreground" />}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate(item.id)}
            className="gap-1"
          >
            {item.id === null ? (
              <>
                <Home className="w-4 h-4" />
                {item.name}
              </>
            ) : (
              item.name
            )}
          </Button>
        </div>
      ))}
    </div>
  )
}
