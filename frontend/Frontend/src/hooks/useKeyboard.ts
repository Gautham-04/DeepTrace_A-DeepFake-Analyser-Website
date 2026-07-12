import { useEffect } from 'react';

interface UseKeyboardOptions {
  enabled?: boolean;
  target?:  'window' | 'document';
}

export function useKeyboard(
  keyMap:   Record<string, (e: KeyboardEvent) => void>,
  options?: UseKeyboardOptions
): void {
  const { enabled = true, target = 'window' } = options ?? {};

  useEffect(() => {
    if (!enabled) return;

    const handler = (e: KeyboardEvent) => {
      const action = keyMap[e.key];
      if (action) {
        action(e);
      }
    };

    const el: Window | Document =
      target === 'document' ? document : window;

    el.addEventListener('keydown', handler as EventListener);
    return () =>
      el.removeEventListener('keydown', handler as EventListener);
  }, [keyMap, enabled, target]);
}