import { useEffect } from 'react';

type KeyHandler = () => void;

export function useKeyboardShortcut(
  key: string,
  handler: KeyHandler,
  modifiers: {
    ctrl?: boolean;
    meta?: boolean;
    shift?: boolean;
    alt?: boolean;
  } = {}
) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const metaOrCtrl = modifiers.ctrl || modifiers.meta;
      const isMetaOrCtrl = event.ctrlKey || event.metaKey;
      
      if (
        event.key.toLowerCase() === key.toLowerCase() &&
        (!metaOrCtrl || isMetaOrCtrl) &&
        (!modifiers.shift || event.shiftKey) &&
        (!modifiers.alt || event.altKey)
      ) {
        event.preventDefault();
        handler();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [key, handler, modifiers]);
}
