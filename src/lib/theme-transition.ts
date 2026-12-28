import { flushSync } from "react-dom";

interface ViewTransitionLike {
  finished: Promise<unknown>;
}

interface DocumentWithViewTransition {
  startViewTransition?: (cb: () => void) => ViewTransitionLike;
}

let transitionSeq = 0;

/**
 * Runs a theme update inside the View Transitions API with a smooth
 * top-to-bottom wipe, falling back cleanly when unsupported or when
 * prefers-reduced-motion is active.
 */
export function runThemeTransition(applyTheme: () => void): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    applyTheme();
    return;
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const startViewTransition = (document as DocumentWithViewTransition)
    .startViewTransition;

  if (reduced || typeof startViewTransition !== "function") {
    applyTheme();
    return;
  }

  const seq = ++transitionSeq;
  const root = document.documentElement;
  root.classList.add("theme-transitioning");

  const transition = startViewTransition.call(document, () => {
    flushSync(() => {
      applyTheme();
    });
  });

  Promise.resolve(transition.finished)
    .catch(() => {})
    .finally(() => {
      if (seq === transitionSeq) {
        root.classList.remove("theme-transitioning");
      }
    });
}
