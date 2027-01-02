import { useCallback, useEffect, useState } from "react";

function read(name: string): string {
  return new URLSearchParams(window.location.search).get(name) ?? "";
}

/**
 * One query-string parameter as state: it survives a reload and can be shared as a link.
 * `push` adds a history entry (sections); the default replaces it (typing in a filter).
 */
export function useUrlParam(name: string, push = false): [string, (value: string) => void] {
  const [value, setValue] = useState(() => read(name));

  useEffect(() => {
    const onPop = () => setValue(read(name));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [name]);

  const update = useCallback(
    (next: string) => {
      const params = new URLSearchParams(window.location.search);
      if (next) params.set(name, next);
      else params.delete(name);
      const query = params.toString();
      const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
      if (push) window.history.pushState(null, "", url);
      else window.history.replaceState(null, "", url);
      setValue(next);
    },
    [name, push],
  );

  return [value, update];
}
