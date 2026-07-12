/**
 * Lightweight class-name utility — no dependencies.
 * Filters out all falsy values and joins the rest with a space.
 *
 * @example
 * cn('base', isActive && 'active', undefined, false, 'extra')
 * // → 'base active extra'
 */
export function cn(
  ...classes: (string | undefined | null | false | 0)[]
): string {
  return classes.filter(Boolean).join(' ');
}