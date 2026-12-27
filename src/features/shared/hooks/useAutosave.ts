import { useCallback, useEffect, useRef, useState } from "react";

export type AutosaveStatus = "idle" | "dirty" | "saving" | "saved" | "error";

/**
 * Debounced, serialized autosave for editors.
 *
 * - `markDirty()` after every user edit schedules a save `delayMs` later.
 * - Saves never overlap; an edit made during a save triggers another save afterwards.
 * - Pending edits are flushed when the editor unmounts or the tab is hidden/closed, so
 *   leaving the page does not lose work.
 * - `save` is read through a ref, so it always sees the latest editor state.
 */
export function useAutosave(save: () => Promise<void>, delayMs = 400) {
  const saveRef = useRef(save);
  saveRef.current = save;
  const timer = useRef<number | undefined>(undefined);
  const dirty = useRef(false);
  const running = useRef<Promise<void> | null>(null);
  const [status, setStatus] = useState<AutosaveStatus>("idle");
  const [error, setError] = useState<unknown>(null);

  const run = useCallback(async (): Promise<void> => {
    if (running.current) await running.current;
    if (!dirty.current) return;
    dirty.current = false;
    setStatus("saving");
    const attempt = (async () => {
      try {
        await saveRef.current();
        setError(null);
        setStatus(dirty.current ? "dirty" : "saved");
      } catch (saveError) {
        dirty.current = true;
        setError(saveError);
        setStatus("error");
      }
    })();
    running.current = attempt;
    await attempt;
    running.current = null;
  }, []);

  const markDirty = useCallback(() => {
    dirty.current = true;
    setStatus((current) => (current === "saving" ? current : "dirty"));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      void run().then(() => {
        // Edits made while saving are picked up by the next round.
        if (dirty.current && !running.current) {
          timer.current = window.setTimeout(() => void run(), delayMs);
        }
      });
    }, delayMs);
  }, [delayMs, run]);

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    await run();
  }, [run]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") void run();
    };
    const onPageHide = () => void run();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
      window.clearTimeout(timer.current);
      void run();
    };
  }, [run]);

  return { status, error, markDirty, flush };
}
