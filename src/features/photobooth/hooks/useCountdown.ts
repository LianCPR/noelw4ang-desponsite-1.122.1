import { useCallback, useEffect, useRef, useState } from "react";
import type { CountdownOption } from "../domain/photobooth.types";

export function useCountdown() {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const resolverRef = useRef<((completed: boolean) => void) | null>(null);
  const mountedRef = useRef(true);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resolvePending = useCallback((completed: boolean) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    resolve?.(completed);
  }, []);

  const cancelCountdown = useCallback(() => {
    clearTimer();
    if (mountedRef.current) {
      setSecondsLeft(null);
    }
    resolvePending(false);
  }, [clearTimer, resolvePending]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimer();
      resolvePending(false);
    };
  }, [clearTimer, resolvePending]);

  const startCountdown = useCallback(
    (duration: CountdownOption): Promise<boolean> => {
      cancelCountdown();

      if (duration === 0) {
        return Promise.resolve(true);
      }

      return new Promise<boolean>((resolve) => {
        resolverRef.current = resolve;
        let remaining: number = duration;
        setSecondsLeft(remaining);

        timerRef.current = window.setInterval(() => {
          remaining -= 1;
          if (remaining <= 0) {
            clearTimer();
            if (mountedRef.current) {
              setSecondsLeft(null);
            }
            resolvePending(true);
          } else if (mountedRef.current) {
            setSecondsLeft(remaining);
          }
        }, 1000);
      });
    },
    [cancelCountdown, clearTimer, resolvePending],
  );

  return {
    secondsLeft,
    isCountingDown: secondsLeft !== null,
    startCountdown,
    cancelCountdown,
  };
}
