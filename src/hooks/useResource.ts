import { useCallback, useEffect, useRef, useState } from "react";

export interface Resource<T> {
  data: T | undefined;
  loading: boolean;
  error: unknown;
  reload: () => void;
}

/**
 * Runs a fetch on mount (and whenever `deps` change), always clears its loading
 * state in `finally`, and exposes a `reload` action. Responses from stale runs
 * or unmounted components are ignored.
 */
export function useResource<T>(
  fetcher: () => Promise<T>,
  deps: unknown[],
): Resource<T> {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [nonce, setNonce] = useState(0);

  const requestId = useRef(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setNonce((value) => value + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const id = requestId.current + 1;
    requestId.current = id;

    setLoading(true);
    setError(null);

    (async () => {
      try {
        const result = await fetcherRef.current();
        if (!active || id !== requestId.current) return;
        setData(result);
      } catch (err) {
        if (!active || id !== requestId.current) return;
        setError(err);
      } finally {
        if (active && id === requestId.current) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
    // `deps` is spread intentionally: callers control when the fetch re-runs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce, reload]);

  return { data, loading, error, reload };
}
