import { useState } from 'react';
import { ChevronLeft, ChevronRight, Search, PlusCircle, Calendar } from 'lucide-react';
import type { Note } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NoteListItem } from './NoteListItem';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SidebarProps {
  notes: Note[];
  currentNoteId: string | null;
  onNoteClick: (note: Note) => void;
  onNewNote: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

type SortOption = 'alphabetical' | 'modified';

export function Sidebar({
  notes,
  currentNoteId,
  onNoteClick,
  onNewNote,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const [filter, setFilter] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('modified');

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(filter.toLowerCase()) ||
    note.content.toLowerCase().includes(filter.toLowerCase())
  );

  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (sortBy === 'alphabetical') {
      return a.title.localeCompare(b.title);
    }
    return b.modified - a.modified;
  });

  if (collapsed) {
    return (
      <div className="w-16 border-r border-sidebar-border bg-sidebar flex flex-col items-center py-4 gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          data-testid="button-sidebar-expand"
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onNewNote}
          data-testid="button-new-note-collapsed"
        >
          <PlusCircle className="w-5 h-5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="w-80 border-r border-sidebar-border bg-sidebar flex flex-col h-full">
      <div className="p-4 border-b border-sidebar-border flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-sidebar-foreground" data-testid="text-notes-title">
          Notes
        </h2>
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full" data-testid="text-note-count">
            {notes.length}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            data-testid="button-sidebar-collapse"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <Button
          onClick={onNewNote}
          className="w-full"
          data-testid="button-new-note-sidebar"
        >
          <PlusCircle className="w-4 h-4" />
          New Note
        </Button>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Filter notes..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="pl-9"
            data-testid="input-filter"
          />
        </div>

        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
          <SelectTrigger data-testid="select-sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="modified" data-testid="option-sort-modified">Recently Modified</SelectItem>
            <SelectItem value="alphabetical" data-testid="option-sort-alphabetical">Alphabetical</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 overflow-y-auto px-2" data-testid="list-notes">
        {sortedNotes.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm" data-testid="text-no-notes">
            {filter ? 'No notes found' : 'No notes yet'}
          </div>
        ) : (
          <div className="space-y-1">
            {sortedNotes.map(note => (
              <NoteListItem
                key={note.id}
                note={note}
                isActive={note.id === currentNoteId}
                onClick={() => onNoteClick(note)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
