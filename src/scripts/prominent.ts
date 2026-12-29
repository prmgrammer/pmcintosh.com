/** Devices whose main pointer can't hover, such as phones and tablets. */
const NO_HOVER = '(hover: none)';
/** Where the focal line sits, as a share of the viewport's height from the top. */
const LINE = 0.4;
/** Where it ends up at the very bottom of the page. */
const END = 0.9;
/** Set on the item that's crossing the line, so CSS can light it as hover does. */
const MARK = 'data-prominent';

export interface ProminentOptions {
  /** A frame that glows (Nitor's `hot`) while it crosses the line. */
  frame: string;
  /** Items, such as rows and projects, of which the one crossing the line is marked. */
  items: string;
}

/**
 * Where nothing hovers, light what's in view instead. A focal line 40% down
 * the screen picks the frame and the item it crosses, and they get the effects
 * the pointer gives them on desktop: the frame's glow, and `data-prominent` on
 * the item. Over the last half-screen of scrolling the line moves down to 90%,
 * so the items near the end of the page can still reach it.
 *
 * Runs only while `(hover: none)` matches, and follows it if it changes.
 * Returns a function that stops it and clears every mark.
 */
export function lightProminent({ frame: frameSelector, items: itemSelector }: ProminentOptions): () => void {
  const media = window.matchMedia(NO_HOVER);
  const frame = document.querySelector<HTMLElement>(frameSelector);
  const items = [...document.querySelectorAll<HTMLElement>(itemSelector)];
  let current: HTMLElement | null = null;
  let frameOn = false;
  let frameRequest = 0;
  let running = false;

  /** The focal line, in viewport pixels. */
  const lineY = (): number => {
    const height = window.innerHeight;
    const stretch = height * (END - LINE);
    const maxScroll = document.documentElement.scrollHeight - height;
    const t = stretch > 0 ? Math.min(1, Math.max(0, (window.scrollY - (maxScroll - stretch)) / stretch)) : 0;
    return height * (LINE + (END - LINE) * t);
  };

  const crosses = (el: Element, y: number): boolean => {
    const box = el.getBoundingClientRect();
    return box.top <= y && y < box.bottom;
  };

  const setFrame = (on: boolean): void => {
    if (on === frameOn) return;
    frameOn = on;
    frame?.toggleAttribute('hot', on);
  };

  const setCurrent = (next: HTMLElement | null): void => {
    if (next === current) return;
    current?.removeAttribute(MARK);
    next?.setAttribute(MARK, '');
    current = next;
  };

  const update = (): void => {
    frameRequest = 0;
    const y = lineY();
    setFrame(frame !== null && crosses(frame, y));
    setCurrent(items.find((item) => crosses(item, y)) ?? null);
  };

  const schedule = (): void => {
    if (!frameRequest) frameRequest = requestAnimationFrame(update);
  };

  const start = (): void => {
    if (running) return;
    running = true;
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
  };

  const stop = (): void => {
    if (!running) return;
    running = false;
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    if (frameRequest) cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    setFrame(false);
    setCurrent(null);
  };

  const follow = (): void => (media.matches ? start() : stop());
  media.addEventListener('change', follow);
  follow();

  return () => {
    media.removeEventListener('change', follow);
    stop();
  };
}
