import type { Note, Backlink } from './types';

const LINK_REGEX = /\[\[([^\]]+)\]\]/g;

export const linkParser = {
  extractLinks(content: string): string[] {
    const matches = Array.from(content.matchAll(LINK_REGEX));
    return matches.map(match => match[1]);
  },

  findBacklinks(noteTitle: string, allNotes: Note[]): Backlink[] {
    return allNotes
      .filter(note => {
        const links = this.extractLinks(note.content);
        return links.includes(noteTitle);
      })
      .map(note => ({
        note,
        context: this.extractContextSnippet(note.content, noteTitle),
      }));
  },

  extractContextSnippet(content: string, noteTitle: string, contextLength = 100): string {
    const linkPattern = `[[${noteTitle}]]`;
    const index = content.indexOf(linkPattern);
    
    if (index === -1) return '';
    
    const start = Math.max(0, index - contextLength);
    const end = Math.min(content.length, index + linkPattern.length + contextLength);
    
    let snippet = content.substring(start, end);
    
    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';
    
    return snippet;
  },

  renderContentWithLinks(
    content: string,
    onLinkClick: (title: string) => void
  ): (string | { type: 'link'; title: string })[] {
    const parts: (string | { type: 'link'; title: string })[] = [];
    let lastIndex = 0;
    
    const matches = Array.from(content.matchAll(LINK_REGEX));
    
    matches.forEach(match => {
      const [fullMatch, linkTitle] = match;
      const matchIndex = match.index!;
      
      if (matchIndex > lastIndex) {
        parts.push(content.substring(lastIndex, matchIndex));
      }
      
      parts.push({ type: 'link', title: linkTitle });
      lastIndex = matchIndex + fullMatch.length;
    });
    
    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }
    
    return parts;
  },
};
