import type { TransitionFunction } from 'torreo';
import { createTheme } from 'torreo/controller';
import { defineToggle } from 'torreo/toggle';

const DURATION = 760;
const SNAPSHOTS =
  '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}';

/**
 * The sign switches over: the old theme's tubes cut out with one sputter, then
 * the new theme fades in as they relight. That is two flashes at most, under
 * the three a second that WCAG 2.3.1 allows for the whole screen. Torreo skips
 * the animation under reduced motion and where View Transitions are missing.
 */
export const neonSwitch: TransitionFunction = ({ ready, signal, addStyles }) => {
  addStyles(SNAPSHOTS);
  void ready.then(() => {
    if (signal.aborted) return;
    const root = document.documentElement;
    const options = { duration: DURATION, fill: 'both' } as const;
    const cutOut = root.animate(
      [
        { offset: 0, filter: 'brightness(1)' },
        { offset: 0.12, filter: 'brightness(0.3)' },
        { offset: 0.24, filter: 'brightness(0.65)' },
        { offset: 0.4, filter: 'brightness(0.1)' },
        { offset: 1, filter: 'brightness(0.1)' },
      ],
      { ...options, pseudoElement: '::view-transition-old(root)' },
    );
    const relight = root.animate(
      [
        { offset: 0, opacity: 0 },
        { offset: 0.5, opacity: 0, easing: 'ease-out' },
        { offset: 1, opacity: 1 },
      ],
      { ...options, pseudoElement: '::view-transition-new(root)' },
    );
    signal.addEventListener(
      'abort',
      () => {
        cutOut.cancel();
        relight.cancel();
      },
      { once: true },
    );
  });
};

/** Page background per theme, for the browser's own chrome. Keep in step with --bg. */
const BACKGROUND = { light: '#CBE5EA', dark: '#120C2B' } as const;

/** Keep the browser colour and tab icon in sync with the reader's theme choice. */
export function setUpTheme(): void {
  const theme = createTheme({ transition: neonSwitch });
  defineToggle({ theme });
  const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
  const icons = document.querySelectorAll<HTMLLinkElement>('link[rel="icon"][media]');
  const paint = (effective: 'light' | 'dark'): void => {
    for (const meta of metas) meta.content = BACKGROUND[effective];
    for (const icon of icons) icon.href = effective === 'light' ? '/favicon-light.svg' : '/favicon.svg';
  };
  paint(theme.effective);
  theme.subscribe(({ effective }) => paint(effective));
}
