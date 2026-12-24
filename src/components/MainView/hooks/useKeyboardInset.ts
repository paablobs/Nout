import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const viewport = window.visualViewport;
  viewport?.addEventListener("resize", onChange);
  viewport?.addEventListener("scroll", onChange);
  return () => {
    viewport?.removeEventListener("resize", onChange);
    viewport?.removeEventListener("scroll", onChange);
  };
};

const getInset = () => {
  const viewport = window.visualViewport;
  // A pinch zoom also shrinks the visual viewport, so ignore it.
  if (!viewport || viewport.scale > 1.01) return 0;
  return Math.max(
    0,
    Math.round(window.innerHeight - viewport.height - viewport.offsetTop),
  );
};

// Height the on-screen keyboard covers at the bottom of the page.
export const useKeyboardInset = () => useSyncExternalStore(subscribe, getInset);
