import {useCallback, useEffect, useRef, useState, type RefObject} from 'react';

interface FullscreenOptions {
  /** Single-key shortcut (e.g. 'f') when focus is outside text inputs. */
  shortcutKey?: string;
}

/**
 * Manages element full-screen state: activates full-viewport layout immediately
 * on user gesture while requesting native OS Fullscreen API in parallel, so both
 * desktop Chrome and embedded webviews/iframes work without hanging promises.
 */
export function useFullscreen(targetRef: RefObject<HTMLElement | null>, options?: FullscreenOptions) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const enteredNativeRef = useRef(false);

  useEffect(() => {
    const onFullscreenChange = () => {
      const el = targetRef.current;
      const isNativeNow = Boolean(el && document.fullscreenElement === el);
      if (isNativeNow) {
        enteredNativeRef.current = true;
        setIsFullscreen(true);
      } else if (enteredNativeRef.current) {
        // User exited native OS fullscreen (e.g. browser Esc key).
        enteredNativeRef.current = false;
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, [targetRef]);

  const enter = useCallback(() => {
    const el = targetRef.current;
    if (!el) return;
    setIsFullscreen(true);
    if (document.fullscreenEnabled && typeof el.requestFullscreen === 'function') {
      try {
        void el.requestFullscreen().catch(() => {
          /* viewport fullscreen remains active */
        });
      } catch {
        /* viewport fullscreen remains active */
      }
    }
  }, [targetRef]);

  const exit = useCallback(() => {
    enteredNativeRef.current = false;
    setIsFullscreen(false);
    if (document.fullscreenElement) {
      try {
        void document.exitFullscreen().catch(() => {});
      } catch {
        /* ignore */
      }
    }
  }, []);

  const toggle = useCallback(() => {
    if (isFullscreen) exit();
    else enter();
  }, [isFullscreen, enter, exit]);

  // Lock page scroll while full screen is active and support Escape in fallback mode.
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      // Let open modal dialogs or popovers dismiss first without exiting full screen.
      if (document.querySelector('dialog[open], :popover-open, [data-open="true"]')) return;
      exit();
    };
    window.addEventListener('keydown', onKeyDown, {capture: true});
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, {capture: true});
    };
  }, [isFullscreen, exit]);

  // Optional single-key shortcut (e.g. 'F' to toggle full screen).
  const shortcutKey = options?.shortcutKey?.toLowerCase();
  useEffect(() => {
    if (!shortcutKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() !== shortcutKey) return;
      const t = e.target;
      if (
        t instanceof HTMLInputElement ||
        t instanceof HTMLTextAreaElement ||
        t instanceof HTMLSelectElement ||
        (t instanceof HTMLElement && t.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      toggle();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcutKey, toggle]);

  // Nudge WebGL / canvas resize observers after layout settles.
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
    return () => window.cancelAnimationFrame(id);
  }, [isFullscreen]);

  return {isFullscreen, enter, exit, toggle};
}
