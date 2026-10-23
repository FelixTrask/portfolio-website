import { useCallback, useEffect, useRef, useState } from 'react';
import { load, save } from '../lib/util';

// Stale-while-revalidate over localStorage: show the cached copy instantly,
// refetch when it's older than `ttl`, and keep the cache if the network fails
// (GitHub's unauthenticated rate limit is 60 requests an hour per IP).
export function useCachedFetch(key, fetcher, ttl) {
  const cached = useRef(load(key, null)).current;
  const [state, setState] = useState(() => ({
    data: cached?.data ?? null,
    fetchedAt: cached?.fetchedAt ?? null,
    status: cached ? 'ready' : 'loading',
    error: null,
  }));
  const inflight = useRef(false);

  const refresh = useCallback(async () => {
    if (inflight.current) return;
    inflight.current = true;
    setState((s) => ({ ...s, status: s.data ? 'refreshing' : 'loading', error: null }));
    try {
      const data = await fetcher();
      const fetchedAt = Date.now();
      save(key, { data, fetchedAt });
      setState({ data, fetchedAt, status: 'ready', error: null });
    } catch (error) {
      setState((s) => ({ ...s, status: s.data ? 'ready' : 'error', error: error.message }));
    } finally {
      inflight.current = false;
    }
  }, [key, fetcher]);

  useEffect(() => {
    if (!cached || Date.now() - cached.fetchedAt > ttl) refresh();
  }, [cached, ttl, refresh]);

  return { ...state, refresh };
}

export async function getJSON(url) {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const limited = res.status === 403 || res.status === 429;
    throw new Error(limited ? 'rate-limited' : `HTTP ${res.status}`);
  }
  return res.json();
}
