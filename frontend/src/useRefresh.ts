import { useEffect, useRef } from "react";

// Calls refresh every few seconds while active, and skips a turn when the tab is hidden.
export function useRefresh(refresh: () => void, active: boolean, everyMs = 10_000) {
  const latest = useRef(refresh);
  latest.current = refresh;

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") latest.current();
    }, everyMs);
    return () => clearInterval(timer);
  }, [active, everyMs]);
}
