import { useState, useEffect } from 'react';
import { Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Note } from '@/lib/types';
import { useDebounce } from '@/hooks/useDebounce';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ContentPreview } from './ContentPreview';
import { dateUtils } from '@/lib/dateUtils';

interface NoteEditorProps {
  note: Note | null;
  onUpdateNote: (id: string, updates: Partial<Note>) => void;
  onDeleteNote: (id: string) => void;
  onNavigateToNote: (title: string) => void;
  onNavigateToDailyNote: (date: string) => void;
}

export function NoteEditor({
  note,
  onUpdateNote,
  onDeleteNote,
  onNavigateToNote,
  onNavigateToDailyNote,
}: NoteEditorProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const debouncedContent = useDebounce(content, 500);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    } else {
      setTitle('');
      setContent('');
    }
  }, [note?.id]);

  useEffect(() => {
    if (note && debouncedContent !== note.content) {
      setIsSaving(true);
      onUpdateNote(note.id, { content: debouncedContent });
      setTimeout(() => setIsSaving(false), 300);
    }
  }, [debouncedContent]);

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (note && newTitle.trim()) {
      onUpdateNote(note.id, { title: newTitle });
    }
  };

  const handleDelete = () => {
    if (note) {
      onDeleteNote(note.id);
    }
  };

  const handlePreviousDay = () => {
    if (note?.isDailyNote && note.date) {
      const prevDay = dateUtils.getPreviousDay(note.date);
      onNavigateToDailyNote(prevDay);
    }
  };

  const handleNextDay = () => {
    if (note?.isDailyNote && note.date) {
      const nextDay = dateUtils.getNextDay(note.date);
      onNavigateToDailyNote(nextDay);
    }
  };

  if (!note) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground p-8">
        <div className="text-center space-y-4">
          <div className="text-6xl">📝</div>
          <div className="text-lg font-medium">No note selected</div>
          <div className="text-sm">Create a new note or select one from the sidebar</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="border-b border-border px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {note.isDailyNote && note.date && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={handlePreviousDay}
                data-testid="button-prev-day"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleNextDay}
                data-testid="button-next-day"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
          <Input
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="text-2xl font-bold border-0 focus-visible:ring-0 px-0 bg-transparent"
            placeholder="Untitled"
            disabled={note.isDailyNote}
            data-testid="input-note-title"
          />
        </div>
        <div className="flex items-center gap-2">
          {isSaving ? (
            <span className="text-xs text-muted-foreground" data-testid="text-saving">
              Saving...
            </span>
          ) : (
            <span className="text-xs text-muted-foreground" data-testid="text-saved">
              Saved
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            data-testid="button-delete-note"
          >
            <Trash2 className="w-4 h-4 text-destructive" />
          </Button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-2 divide-x divide-border overflow-hidden">
        <div className="overflow-y-auto p-6">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full min-h-full font-mono text-base resize-none border-0 focus-visible:ring-0 bg-transparent"
            placeholder="Start writing... Use [[Note Title]] to link to other notes"
            data-testid="textarea-content"
          />
        </div>

        <div className="overflow-y-auto p-6">
          <ContentPreview
            content={content}
            onLinkClick={onNavigateToNote}
          />
        </div>
      </div>
    </div>
  );
}
