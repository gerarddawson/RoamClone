import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import type { Note } from '@shared/schema';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { linkParser } from '@/lib/linkParser';
import { dateUtils } from '@/lib/dateUtils';
import { useKeyboardShortcut } from '@/hooks/useKeyboardShortcut';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { NoteEditor } from '@/components/NoteEditor';
import { BacklinksPanel } from '@/components/BacklinksPanel';
import { SearchModal } from '@/components/SearchModal';
import { GraphView } from '@/components/GraphView';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Button } from '@/components/ui/button';

export default function Home() {
  const { user, logout } = useAuth();
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [graphOpen, setGraphOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const { toast } = useToast();
  const autoCreatedNotesRef = useRef<Set<string>>(new Set());

  // Fetch all notes
  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: ['/api/notes'],
    enabled: !!user,
  });

  // Create note mutation
  const createMutation = useMutation({
    mutationFn: async (noteData: { id: string; title: string; content: string; created: number; modified: number; isDailyNote: boolean; date?: string }) => {
      const res = await apiRequest('POST', '/api/notes', noteData);
      return await res.json() as Note;
    },
    onSuccess: (newNote: Note) => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      setCurrentNote(newNote);
    },
  });

  // Update note mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Note> }) => {
      const res = await apiRequest('PATCH', `/api/notes/${id}`, updates);
      return await res.json() as Note;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
    },
  });

  // Delete note mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest('DELETE', `/api/notes/${id}`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
    },
  });

  // Initialize - open today's note or last opened note
  useEffect(() => {
    if (!notes || notes.length === 0 || currentNote) return;

    const today = dateUtils.getTodayString();
    const dailyNote = notes.find(n => n.isDailyNote && n.date === today);
    
    if (dailyNote) {
      setCurrentNote(dailyNote);
    } else if (notes.length > 0) {
      setCurrentNote(notes[0]);
    } else {
      // Create today's note
      const newNote = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: today,
        content: '',
        created: Date.now(),
        modified: Date.now(),
        isDailyNote: true,
        date: today,
      };
      createMutation.mutate(newNote);
    }
  }, [notes.length, currentNote]);

  // Auto-create linked notes when typing [[Note Title]]
  useEffect(() => {
    if (!currentNote || !notes) return;

    const linkedTitles = linkParser.extractLinks(currentNote.content);
    const existingTitles = new Set(notes.map(n => n.title));

    linkedTitles.forEach(title => {
      // Skip if note already exists or was already auto-created
      if (existingTitles.has(title) || autoCreatedNotesRef.current.has(title)) {
        return;
      }

      // Mark as auto-created to prevent duplicates
      autoCreatedNotesRef.current.add(title);

      // Create the note silently
      const newNote = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title,
        content: '',
        created: Date.now(),
        modified: Date.now(),
        isDailyNote: false,
      };
      createMutation.mutate(newNote);
    });
  }, [currentNote?.content, notes]);

  const openTodayNote = () => {
    const today = dateUtils.getTodayString();
    const dailyNote = notes.find(n => n.isDailyNote && n.date === today);
    
    if (dailyNote) {
      setCurrentNote(dailyNote);
    } else {
      const newNote = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: today,
        content: '',
        created: Date.now(),
        modified: Date.now(),
        isDailyNote: true,
        date: today,
      };
      createMutation.mutate(newNote);
    }
  };

  const handleNewNote = () => {
    const newNote = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: 'Untitled',
      content: '',
      created: Date.now(),
      modified: Date.now(),
      isDailyNote: false,
    };
    createMutation.mutate(newNote);
  };

  const handleNoteClick = (note: Note) => {
    setCurrentNote(note);
  };

  const handleUpdateNote = (id: string, updates: Partial<Note>) => {
    updateMutation.mutate({ id, updates });
  };

  const handleDeleteNote = (id: string) => {
    setNoteToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (noteToDelete) {
      deleteMutation.mutate(noteToDelete);
      
      if (currentNote?.id === noteToDelete) {
        const remaining = notes.filter(n => n.id !== noteToDelete);
        setCurrentNote(remaining[0] || null);
      }
      
      toast({
        title: 'Note deleted',
        description: 'The note has been permanently deleted.',
      });
      
      setNoteToDelete(null);
      setDeleteDialogOpen(false);
    }
  };

  const handleNavigateToNote = (title: string) => {
    const note = notes.find(n => n.title === title);
    
    if (note) {
      setCurrentNote(note);
    }
    // If note doesn't exist, it's being auto-created by the useEffect above
  };

  const handleNavigateToDailyNote = (dateString: string) => {
    const dailyNote = notes.find(n => n.isDailyNote && n.date === dateString);
    
    if (dailyNote) {
      setCurrentNote(dailyNote);
    } else {
      const newNote = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: dateString,
        content: '',
        created: Date.now(),
        modified: Date.now(),
        isDailyNote: true,
        date: dateString,
      };
      createMutation.mutate(newNote);
    }
  };

  const handleExport = () => {
    const json = JSON.stringify(notes, null, 2);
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
    toast({
      title: 'Import not available',
      description: 'Import functionality is not available when using database storage.',
      variant: 'destructive',
    });
  };

  const handleBacklinkClick = (noteId: string) => {
    const note = notes.find(n => n.id === noteId);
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

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p>Loading your notes...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <p>Please log in to access your notes</p>
          <Button onClick={() => window.location.href = '/api/login'}>Log In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      <Navbar
        onTodayClick={openTodayNote}
        onSearchClick={() => setSearchOpen(true)}
        onGraphToggle={() => setGraphOpen(!graphOpen)}
        onExport={handleExport}
        onImport={handleImport}
        onNewNote={handleNewNote}
        onLogout={logout}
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
                const note = notes.find(n => n.id === noteId);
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
          noteToDelete && notes.find(n => n.id === noteToDelete)
            ? linkParser.findBacklinks(notes.find(n => n.id === noteToDelete)!.title, notes).length > 0
              ? "This note has backlinks from other notes. Are you sure you want to delete it?"
              : "Are you sure you want to delete this note? This action cannot be undone."
            : "Are you sure you want to delete this note?"
        }
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
}
