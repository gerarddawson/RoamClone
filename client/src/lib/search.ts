import type { Note, SearchResult } from './types';

export const search = {
  searchNotes(query: string, notes: Note[]): SearchResult[] {
    if (!query.trim()) return [];
    
    const lowerQuery = query.toLowerCase();
    const results: SearchResult[] = [];
    
    notes.forEach(note => {
      const titleMatch = note.title.toLowerCase().includes(lowerQuery);
      const contentMatch = note.content.toLowerCase().includes(lowerQuery);
      
      if (titleMatch) {
        results.push({
          note,
          snippet: this.highlightMatch(note.title, query),
          matchType: 'title',
        });
      } else if (contentMatch) {
        results.push({
          note,
          snippet: this.extractSearchSnippet(note.content, query),
          matchType: 'content',
        });
      }
    });
    
    return results;
  },

  extractSearchSnippet(content: string, query: string, contextLength = 80): string {
    const lowerContent = content.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const index = lowerContent.indexOf(lowerQuery);
    
    if (index === -1) return content.substring(0, contextLength) + '...';
    
    const start = Math.max(0, index - contextLength / 2);
    const end = Math.min(content.length, index + query.length + contextLength / 2);
    
    let snippet = content.substring(start, end);
    
    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';
    
    return snippet;
  },

  highlightMatch(text: string, query: string): string {
    return text;
  },
};
