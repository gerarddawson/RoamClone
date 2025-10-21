// Re-export types from shared schema for consistency
export type { Note } from '@shared/schema';

export interface Settings {
  lastOpenedNote: string | null;
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
}

export interface Backlink {
  note: import('@shared/schema').Note;
  context: string;
}

export interface SearchResult {
  note: import('@shared/schema').Note;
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
