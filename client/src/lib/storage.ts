import type { Note, Settings } from './types';

const NOTES_KEY = 'roam_notes';
const SETTINGS_KEY = 'roam_settings';

export const storage = {
  saveNotes(notes: Note[]): void {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch (error) {
      console.error('Failed to save notes:', error);
    }
  },

  loadNotes(): Note[] {
    try {
      const data = localStorage.getItem(NOTES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load notes:', error);
      return [];
    }
  },

  saveSettings(settings: Settings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  },

  loadSettings(): Settings {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      return data ? JSON.parse(data) : {
        lastOpenedNote: null,
        sidebarCollapsed: false,
        theme: 'dark',
      };
    } catch (error) {
      console.error('Failed to load settings:', error);
      return {
        lastOpenedNote: null,
        sidebarCollapsed: false,
        theme: 'dark',
      };
    }
  },

  exportNotes(): string {
    const notes = this.loadNotes();
    return JSON.stringify(notes, null, 2);
  },

  importNotes(jsonData: string): Note[] {
    try {
      const importedNotes: Note[] = JSON.parse(jsonData);
      if (!Array.isArray(importedNotes)) {
        throw new Error('Invalid format: expected array');
      }
      
      const existingNotes = this.loadNotes();
      const existingIds = new Set(existingNotes.map(n => n.id));
      
      const newNotes = importedNotes.filter(note => !existingIds.has(note.id));
      const mergedNotes = [...existingNotes, ...newNotes];
      
      this.saveNotes(mergedNotes);
      return mergedNotes;
    } catch (error) {
      console.error('Failed to import notes:', error);
      throw new Error('Invalid JSON format');
    }
  },
};
