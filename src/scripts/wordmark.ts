import type { IgniteStep } from 'glyph-nitor';
import type { NitorText } from 'glyph-nitor/elements';

/**
 * The wordmark's ignition, on every page load: only the p is lit at first;
 * "mcintosh" flickers on while the p goes dark; then the p comes back and the
 * whole sign settles. Under reduced motion it shows lit at once.
 */
const STEPS: IgniteStep[] = [
  { letters: [0], pattern: [1] },
  { letters: [1, 2, 3, 4, 5, 6, 7, 8], at: 600, stagger: 60 },
  { letters: [0], at: 600, pattern: [1, 0, 1, 0, 0] },
  { letters: [0], at: 1600, pattern: [0, 1, 0, 1, 1] },
];

export function igniteWordmark(): void {
  const wordmark = document.getElementById('wordmark') as NitorText | null;
  void wordmark?.ignite?.(STEPS);
}
