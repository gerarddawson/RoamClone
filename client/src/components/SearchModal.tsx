import { useState, useEffect } from 'react';
import { Search, X, FileText } from 'lucide-react';
import type { SearchResult } from '@/lib/types';
import { search } from '@/lib/search';
import type { Note } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  notes: Note[];
  onSelectNote: (note: Note) => void;
}

export function SearchModal({ open, onClose, notes, onSelectNote }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (query.trim()) {
      const searchResults = search.searchNotes(query, notes);
      setResults(searchResults);
      setSelectedIndex(0);
    } else {
      setResults([]);
      setSelectedIndex(0);
    }
  }, [query, notes]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      onSelectNote(results[selectedIndex].note);
      onClose();
    }
  };

  const handleSelectResult = (result: SearchResult) => {
    onSelectNote(result.note);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl p-0" data-testid="modal-search">
        <div className="p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search notes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="pl-9 pr-9"
              autoFocus
              data-testid="input-search"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                data-testid="button-clear-search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
            <span>Use ↑↓ to navigate, Enter to select</span>
            <kbd className="px-2 py-1 bg-muted rounded text-xs">⌘K</kbd>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto p-2" data-testid="search-results">
          {query && results.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="text-no-results">
              No notes found
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((result, index) => (
                <button
                  key={result.note.id}
                  onClick={() => handleSelectResult(result)}
                  className={`
                    w-full text-left p-3 rounded-md transition-colors
                    hover-elevate active-elevate-2
                    ${index === selectedIndex ? 'bg-secondary' : ''}
                  `}
                  data-testid={`search-result-${index}`}
                >
                  <div className="flex items-start gap-3">
                    <FileText className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm mb-1" data-testid={`result-title-${index}`}>
                        {result.note.title}
                      </div>
                      <div className="text-xs text-muted-foreground line-clamp-2" data-testid={`result-snippet-${index}`}>
                        {result.snippet}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
