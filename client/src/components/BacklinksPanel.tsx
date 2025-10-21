import { Link2 } from 'lucide-react';
import type { Backlink } from '@/lib/types';
import { Card } from '@/components/ui/card';

interface BacklinksPanelProps {
  backlinks: Backlink[];
  onBacklinkClick: (noteId: string) => void;
}

export function BacklinksPanel({ backlinks, onBacklinkClick }: BacklinksPanelProps) {
  return (
    <div className="w-80 border-l border-border bg-background p-4 overflow-y-auto">
      <div className="flex items-center gap-2 mb-4">
        <Link2 className="w-4 h-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold" data-testid="text-backlinks-title">
          Backlinks
        </h3>
        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full" data-testid="text-backlinks-count">
          {backlinks.length}
        </span>
      </div>

      {backlinks.length === 0 ? (
        <div className="text-sm text-muted-foreground text-center py-8" data-testid="text-no-backlinks">
          No backlinks yet
        </div>
      ) : (
        <div className="space-y-3" data-testid="list-backlinks">
          {backlinks.map((backlink, index) => (
            <Card
              key={backlink.note.id}
              className="p-3 cursor-pointer hover-elevate active-elevate-2"
              onClick={() => onBacklinkClick(backlink.note.id)}
              data-testid={`backlink-${index}`}
            >
              <div className="text-sm font-medium mb-2" data-testid={`backlink-title-${index}`}>
                {backlink.note.title}
              </div>
              <div className="text-xs text-muted-foreground line-clamp-2" data-testid={`backlink-context-${index}`}>
                {backlink.context}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
