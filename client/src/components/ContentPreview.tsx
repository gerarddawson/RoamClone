import { linkParser } from '@/lib/linkParser';

interface ContentPreviewProps {
  content: string;
  onLinkClick: (title: string) => void;
}

export function ContentPreview({ content, onLinkClick }: ContentPreviewProps) {
  if (!content.trim()) {
    return (
      <div className="text-muted-foreground italic" data-testid="text-preview-empty">
        Preview will appear here...
      </div>
    );
  }

  const parts = linkParser.renderContentWithLinks(content, onLinkClick);

  return (
    <div className="prose prose-sm max-w-none dark:prose-invert" data-testid="preview-content">
      {parts.map((part, index) => {
        if (typeof part === 'string') {
          return part.split('\n').map((line, i) => (
            <span key={`${index}-${i}`}>
              {line}
              {i < part.split('\n').length - 1 && <br />}
            </span>
          ));
        }
        
        return (
          <button
            key={index}
            onClick={() => onLinkClick(part.title)}
            className="text-primary underline underline-offset-2 hover:text-primary/80 cursor-pointer font-medium"
            data-testid={`link-${part.title}`}
          >
            {part.title}
          </button>
        );
      })}
    </div>
  );
}
