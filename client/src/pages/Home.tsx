import { useState, useEffect, useRef } from 'react';
import type { Note } from '@/lib/types';
import { storage } from '@/lib/storage';
import { noteOperations } from '@/lib/noteOperations';
import { linkParser } from '@/lib/linkParser';
import { dateUtils } from '@/lib/dateUtils';
import { useKeyboardShortcut } from '@/hooks/useKeyboardShortcut';
import { useToast } from '@/hooks/use-toast';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { NoteEditor } from '@/components/NoteEditor';
import { BacklinksPanel } from '@/components/BacklinksPanel';
import { SearchModal } from '@/components/SearchModal';
import { GraphView } from '@/components/GraphView';
import { ConfirmDialog } from '@/components/ConfirmDialog';

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [graphOpen, setGraphOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const loadedNotes = storage.loadNotes();
    setNotes(loadedNotes);

    const settings = storage.loadSettings();
    setSidebarCollapsed(settings.sidebarCollapsed);

    if (loadedNotes.length === 0) {
      openTodayNote();
    } else if (settings.lastOpenedNote) {
      const lastNote = noteOperations.getNoteById(settings.lastOpenedNote);
      if (lastNote) {
        setCurrentNote(lastNote);
      } else {
        openTodayNote();
      }
    } else {
      openTodayNote();
    }
  }, []);

  useEffect(() => {
    if (currentNote) {
      const settings = storage.loadSettings();
      storage.saveSettings({ ...settings, lastOpenedNote: currentNote.id });
    }
  }, [currentNote?.id]);

  useEffect(() => {
    const settings = storage.loadSettings();
    storage.saveSettings({ ...settings, sidebarCollapsed });
  }, [sidebarCollapsed]);

  const refreshNotes = () => {
    const updated = storage.loadNotes();
    setNotes(updated);
    if (currentNote) {
      const updatedCurrent = updated.find(n => n.id === currentNote.id);
      setCurrentNote(updatedCurrent || null);
    }
  };

  const openTodayNote = () => {
    const today = dateUtils.getTodayString();
    const dailyNote = noteOperations.getOrCreateDailyNote(today);
    setCurrentNote(dailyNote);
    refreshNotes();
  };

  const handleNewNote = () => {
    const newNote = noteOperations.createNote('Untitled', '');
    setCurrentNote(newNote);
    refreshNotes();
  };

  const handleNoteClick = (note: Note) => {
    setCurrentNote(note);
  };

  const handleUpdateNote = (id: string, updates: Partial<Note>) => {
    noteOperations.updateNote(id, updates);
    refreshNotes();
  };

  const handleDeleteNote = (id: string) => {
    setNoteToDelete(id);
    setDeleteDialogOpen(true);
  };

  const performDelete = (id: string) => {
    noteOperations.deleteNote(id);
    
    if (currentNote?.id === id) {
      const remaining = storage.loadNotes();
      setCurrentNote(remaining[0] || null);
    }
    
    refreshNotes();
    toast({
      title: 'Note deleted',
      description: 'The note has been permanently deleted.',
    });
  };

  const handleConfirmDelete = () => {
    if (noteToDelete) {
      performDelete(noteToDelete);
      setNoteToDelete(null);
    }
  };

  const handleNavigateToNote = (title: string) => {
    let note = noteOperations.getNoteByTitle(title);
    
    if (!note) {
      note = noteOperations.createNote(title, '');
      refreshNotes();
      toast({
        title: 'Note created',
        description: `Created new note: ${title}`,
      });
    }
    
    setCurrentNote(note);
  };

  const handleNavigateToDailyNote = (dateString: string) => {
    const dailyNote = noteOperations.getOrCreateDailyNote(dateString);
    setCurrentNote(dailyNote);
    refreshNotes();
  };

  const handleExport = () => {
    const json = storage.exportNotes();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `roam-notes-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Export successful',
      description: 'Your notes have been exported.',
    });
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        storage.importNotes(json);
        refreshNotes();
        
        toast({
          title: 'Import successful',
          description: 'Your notes have been imported and merged.',
        });
      } catch (error) {
        toast({
          title: 'Import failed',
          description: 'Invalid JSON file format.',
          variant: 'destructive',
        });
      }
    };
    reader.readAsText(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleBacklinkClick = (noteId: string) => {
    const note = noteOperations.getNoteById(noteId);
    if (note) {
      setCurrentNote(note);
    }
  };

  useKeyboardShortcut('k', () => setSearchOpen(true), { meta: true });
  useKeyboardShortcut('n', handleNewNote, { meta: true });
  useKeyboardShortcut('Escape', () => {
    setSearchOpen(false);
    setDeleteDialogOpen(false);
  });

  const backlinks = currentNote
    ? linkParser.findBacklinks(currentNote.title, notes)
    : [];

  return (
    <div className="h-screen flex flex-col bg-background">
      <Navbar
        onTodayClick={openTodayNote}
        onSearchClick={() => setSearchOpen(true)}
        onGraphToggle={() => setGraphOpen(!graphOpen)}
        onExport={handleExport}
        onImport={handleImport}
        onNewNote={handleNewNote}
        graphOpen={graphOpen}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          notes={notes}
          currentNoteId={currentNote?.id || null}
          onNoteClick={handleNoteClick}
          onNewNote={handleNewNote}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {graphOpen ? (
          <div className="flex-1 p-6">
            <GraphView
              notes={notes}
              currentNoteId={currentNote?.id || null}
              onNodeClick={(noteId) => {
                const note = noteOperations.getNoteById(noteId);
                if (note) setCurrentNote(note);
              }}
            />
          </div>
        ) : (
          <>
            <NoteEditor
              note={currentNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
              onNavigateToNote={handleNavigateToNote}
              onNavigateToDailyNote={handleNavigateToDailyNote}
            />

            <BacklinksPanel
              backlinks={backlinks}
              onBacklinkClick={handleBacklinkClick}
            />
          </>
        )}
      </div>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        notes={notes}
        onSelectNote={(note) => {
          setCurrentNote(note);
          setSearchOpen(false);
        }}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setNoteToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Note"
        description={
          noteToDelete && noteOperations.getNoteById(noteToDelete)
            ? linkParser.findBacklinks(noteOperations.getNoteById(noteToDelete)!.title, notes).length > 0
              ? "This note has backlinks from other notes. Are you sure you want to delete it?"
              : "Are you sure you want to delete this note? This action cannot be undone."
            : "Are you sure you want to delete this note?"
        }
        confirmText="Delete"
        cancelText="Cancel"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
        data-testid="input-file-import"
      />
    </div>
  );
}
