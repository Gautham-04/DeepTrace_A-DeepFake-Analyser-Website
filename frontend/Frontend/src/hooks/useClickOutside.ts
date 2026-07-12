import { useEffect, RefObject } from 'react';

export function useClickOutside(
  ref:     RefObject<HTMLElement>,
  handler: () => void
): void {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      const el = ref.current;
      if (!el || el.contains(event.target as Node)) return;
      handler();
    };

    document.addEventListener('mousedown',  listener, { passive: true });
    document.addEventListener('touchstart', listener, { passive: true });

    return () => {
      document.removeEventListener('mousedown',  listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}