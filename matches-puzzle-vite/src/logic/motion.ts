// Motion that shows what changed. The game works the same without it.

// Things arrive with a soft stop (the same curve as --ease-out in index.css).
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

// Plays the keyframes on the element, unless the player has reduced motion set in the system.
export function play(element: Element | null, keyframes: PropertyIndexedKeyframes, duration: number, delay = 0) {
  if (!element?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  return element.animate(keyframes, { duration, delay, easing: EASE_OUT, fill: 'backwards' });
}
