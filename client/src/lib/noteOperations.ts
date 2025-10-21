import type { Note } from './types';
import { storage } from './storage';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export const noteOperations = {
  createNote(title: string, content = '', isDailyNote = false, date?: string): Note {
    const allNotes = storage.loadNotes();
    
    let uniqueTitle = title;
    let counter = 1;
    while (allNotes.some(n => n.title === uniqueTitle)) {
      uniqueTitle = `${title} (${counter})`;
      counter++;
    }
    
    const note: Note = {
      id: generateId(),
      title: uniqueTitle,
      content,
      created: Date.now(),
      modified: Date.now(),
      isDailyNote,
      date,
    };
    
    const updatedNotes = [...allNotes, note];
    storage.saveNotes(updatedNotes);
    
    return note;
  },

  updateNote(id: string, updates: Partial<Note>): Note | null {
    const allNotes = storage.loadNotes();
    const index = allNotes.findIndex(n => n.id === id);
    
    if (index === -1) return null;
    
    const updatedNote = {
      ...allNotes[index],
      ...updates,
      modified: Date.now(),
    };
    
    allNotes[index] = updatedNote;
    storage.saveNotes(allNotes);
    
    return updatedNote;
  },

  deleteNote(id: string): boolean {
    const allNotes = storage.loadNotes();
    const filteredNotes = allNotes.filter(n => n.id !== id);
    
    if (filteredNotes.length === allNotes.length) return false;
    
    storage.saveNotes(filteredNotes);
    return true;
  },

  getNoteById(id: string): Note | null {
    const allNotes = storage.loadNotes();
    return allNotes.find(n => n.id === id) || null;
  },

  getNoteByTitle(title: string): Note | null {
    const allNotes = storage.loadNotes();
    return allNotes.find(n => n.title === title) || null;
  },

  getAllNotes(): Note[] {
    return storage.loadNotes();
  },

  getOrCreateDailyNote(dateString: string): Note {
    const allNotes = storage.loadNotes();
    const existingNote = allNotes.find(
      n => n.isDailyNote && n.date === dateString
    );
    
    if (existingNote) return existingNote;
    
    return this.createNote(dateString, '', true, dateString);
  },
};
