export interface Note {
  id: string;
  title: string;
  content: string;
  created: number;
  modified: number;
  isDailyNote: boolean;
  date?: string;
}

export interface Settings {
  lastOpenedNote: string | null;
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
}

export interface Backlink {
  note: Note;
  context: string;
}

export interface SearchResult {
  note: Note;
  snippet: string;
  matchType: 'title' | 'content';
}

export interface GraphNode {
  id: string;
  title: string;
  x?: number;
  y?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
}
