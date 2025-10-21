import { Calendar, FileText } from 'lucide-react';
import type { Note } from '@/lib/types';
import { dateUtils } from '@/lib/dateUtils';

interface NoteListItemProps {
  note: Note;
  isActive: boolean;
  onClick: () => void;
}

export function NoteListItem({ note, isActive, onClick }: NoteListItemProps) {
  const formattedDate = new Date(note.modified).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left p-3 rounded-md transition-colors
        hover-elevate active-elevate-2
        ${isActive ? 'bg-sidebar-accent border-l-2 border-primary' : ''}
      `}
      data-testid={`note-item-${note.id}`}
    >
      <div className="flex items-start gap-2">
        {note.isDailyNote ? (
          <Calendar className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
        ) : (
          <FileText className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm truncate text-sidebar-foreground" data-testid={`note-title-${note.id}`}>
            {note.title}
          </div>
          <div className="text-xs text-muted-foreground mt-1" data-testid={`note-date-${note.id}`}>
            {formattedDate}
          </div>
        </div>
      </div>
    </button>
  );
}
