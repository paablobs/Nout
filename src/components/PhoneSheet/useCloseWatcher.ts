import { useEffect, useEffectEvent } from "react";

interface CloseWatcherLike {
  onclose: (() => void) | null;
  destroy: () => void;
}

declare global {
  interface Window {
    // Not available in every browser.
    CloseWatcher?: new () => CloseWatcherLike;
  }
}

// Lets the Android back button or gesture close a sheet instead of navigating.
export const useCloseWatcher = (open: boolean, onClose: () => void) => {
  const handleClose = useEffectEvent(onClose);

  useEffect(() => {
    if (!open || !window.CloseWatcher) return;
    const watcher = new window.CloseWatcher();
    watcher.onclose = () => handleClose();
    return () => watcher.destroy();
  }, [open]);
};
