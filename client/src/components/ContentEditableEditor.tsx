import { useEffect, useRef } from 'react';
import { linkParser } from '@/lib/linkParser';

interface ContentEditableEditorProps {
  content: string;
  onChange: (newContent: string) => void;
  onLinkClick: (title: string) => void;
  placeholder?: string;
}

export function ContentEditableEditor({
  content,
  onChange,
  onLinkClick,
  placeholder = 'Start writing...',
}: ContentEditableEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<string>(content);

  useEffect(() => {
    if (!editorRef.current) return;

    // Only re-render if content actually changed
    if (contentRef.current !== content) {
      contentRef.current = content;
      renderContent(content);
    }
  }, [content]);

  const renderContent = (text: string) => {
    if (!editorRef.current) return;

    // Save cursor position
    const selection = window.getSelection();
    let cursorOffset = 0;

    if (selection && selection.rangeCount > 0 && editorRef.current.contains(selection.anchorNode)) {
      const range = selection.getRangeAt(0);
      cursorOffset = getAbsoluteCursorPosition(editorRef.current, range);
    }

    // Parse and render content with links
    const parts = linkParser.renderContentWithLinks(text, onLinkClick);
    const fragment = document.createDocumentFragment();
    
    parts.forEach((part) => {
      if (typeof part === 'string') {
        const lines = part.split('\n');
        lines.forEach((line, i) => {
          if (i > 0) {
            fragment.appendChild(document.createElement('br'));
          }
          if (line) {
            fragment.appendChild(document.createTextNode(line));
          }
        });
      } else {
        // Create link span
        const linkEl = document.createElement('span');
        linkEl.className = 'note-link text-primary font-medium underline underline-offset-2 cursor-pointer hover:text-primary/80';
        linkEl.textContent = part.title;
        linkEl.contentEditable = 'false';
        linkEl.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          onLinkClick(part.title);
        };
        fragment.appendChild(linkEl);
      }
    });

    // Update DOM
    editorRef.current.innerHTML = '';
    editorRef.current.appendChild(fragment);

    // Restore cursor position
    if (cursorOffset > 0) {
      restoreCursorPosition(editorRef.current, cursorOffset);
    }
  };

  const getAbsoluteCursorPosition = (parent: Node, range: Range): number => {
    let offset = 0;
    const walker = document.createTreeWalker(
      parent,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      null
    );

    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (node === range.startContainer) {
        return offset + range.startOffset;
      }
      
      if (node.nodeType === Node.TEXT_NODE) {
        offset += node.textContent?.length || 0;
      } else if ((node as HTMLElement).tagName === 'BR') {
        offset += 1;
      } else if ((node as HTMLElement).classList?.contains('note-link')) {
        // Count the link itself plus [[]] brackets
        offset += (node.textContent?.length || 0) + 4;
      }

      if (node.contains(range.startContainer)) {
        continue;
      }
    }

    return offset;
  };

  const restoreCursorPosition = (parent: HTMLElement, targetOffset: number) => {
    let currentOffset = 0;
    const walker = document.createTreeWalker(
      parent,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      null
    );

    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.TEXT_NODE) {
        const textLength = node.textContent?.length || 0;
        if (currentOffset + textLength >= targetOffset) {
          try {
            const range = document.createRange();
            const offset = Math.min(targetOffset - currentOffset, textLength);
            range.setStart(node, offset);
            range.collapse(true);
            
            const selection = window.getSelection();
            selection?.removeAllRanges();
            selection?.addRange(range);
            return;
          } catch (e) {
            // Fallback to end if there's an error
            console.warn('Could not restore cursor', e);
          }
        }
        currentOffset += textLength;
      } else if ((node as HTMLElement).tagName === 'BR') {
        currentOffset += 1;
      } else if ((node as HTMLElement).classList?.contains('note-link')) {
        // Account for link + [[]] brackets
        const textLength = (node.textContent?.length || 0) + 4;
        if (currentOffset + textLength >= targetOffset) {
          // Place cursor after the link
          try {
            const range = document.createRange();
            range.setStartAfter(node);
            range.collapse(true);
            
            const selection = window.getSelection();
            selection?.removeAllRanges();
            selection?.addRange(range);
            return;
          } catch (e) {
            console.warn('Could not place cursor after link', e);
          }
        }
        currentOffset += textLength;
      }
    }

    // Fallback: place cursor at the end
    try {
      const range = document.createRange();
      range.selectNodeContents(parent);
      range.collapse(false);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    } catch (e) {
      console.warn('Could not place cursor at end', e);
    }
  };

  const getTextContent = (element: HTMLElement): string => {
    let text = '';
    
    element.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent || '';
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        if (el.classList.contains('note-link')) {
          text += `[[${el.textContent}]]`;
        } else if (el.tagName === 'BR') {
          text += '\n';
        } else {
          text += getTextContent(el);
        }
      }
    });
    
    return text;
  };

  const handleInput = () => {
    if (!editorRef.current) return;
    
    const newContent = getTextContent(editorRef.current);
    onChange(newContent);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    
    const selection = window.getSelection();
    if (!selection?.rangeCount) return;
    
    selection.deleteFromDocument();
    selection.getRangeAt(0).insertNode(document.createTextNode(text));
    selection.collapseToEnd();
    
    handleInput();
  };

  const handleBeforeInput = (e: Event) => {
    const inputEvent = e as InputEvent;
    
    // Check if user is typing a bracket
    if (inputEvent.data === '[') {
      const selection = window.getSelection();
      if (!selection || !selection.rangeCount) return;
      
      const range = selection.getRangeAt(0);
      const container = range.startContainer;
      
      // Check if the previous character is also '['
      if (container.nodeType === Node.TEXT_NODE) {
        const textBefore = container.textContent?.substring(0, range.startOffset) || '';
        
        if (textBefore.endsWith('[')) {
          // Prevent default input
          e.preventDefault();
          
          // Insert '[]]' (the second [ and the closing ]])
          const textNode = document.createTextNode('[]]');
          range.insertNode(textNode);
          
          // Move cursor to position 1 (after '[', before ']]')
          const newRange = document.createRange();
          newRange.setStart(textNode, 1);
          newRange.collapse(true);
          
          selection.removeAllRanges();
          selection.addRange(newRange);
          
          // Trigger input event to update content
          if (editorRef.current) {
            const newContent = getTextContent(editorRef.current);
            onChange(newContent);
          }
        }
      }
    }
  };

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.addEventListener('beforeinput', handleBeforeInput);
    return () => {
      editor.removeEventListener('beforeinput', handleBeforeInput);
    };
  }, [content]);

  return (
    <div
      ref={editorRef}
      contentEditable
      onInput={handleInput}
      onPaste={handlePaste}
      className="w-full min-h-full font-mono text-base outline-none whitespace-pre-wrap break-words"
      data-placeholder={placeholder}
      data-testid="editor-content"
      suppressContentEditableWarning
    />
  );
}
