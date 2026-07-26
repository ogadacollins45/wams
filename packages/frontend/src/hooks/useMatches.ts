import { useState, useEffect, useCallback, useRef } from 'react';
import type { MatchResponse, MatchesQueryParams, PaginatedMatchesResponse } from '../api/client';
import { getMatches, updateMatch, deleteMatch } from '../api/client';
import { useSSE } from './useSSE';

export function useMatches(params?: MatchesQueryParams) {
  const [matches, setMatches] = useState<MatchResponse[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 50,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Stringify params for useCallback dependency
  const paramsKey = JSON.stringify(params || {});

  const fetchMatches = useCallback(async () => {
    try {
      const parsedParams: MatchesQueryParams = JSON.parse(paramsKey);
      const result = await getMatches(parsedParams);

      if (Array.isArray(result)) {
        setMatches(result);
        setPagination({
          total: result.length,
          page: 1,
          limit: result.length || 50,
          totalPages: 1,
        });
      } else {
        const paginated = result as PaginatedMatchesResponse;
        setMatches(paginated.data);
        setPagination({
          total: paginated.total,
          page: paginated.page,
          limit: paginated.limit,
          totalPages: paginated.totalPages,
        });
      }
    } catch {
      // ignore error
    } finally {
      setIsLoading(false);
    }
  }, [paramsKey]);

  useSSE(
    useCallback(
      (type: string, payload: any) => {
        if (type === 'match' && payload) {
          if (params?.isArchived === true) return;
          setMatches((prev) => [payload, ...prev]);
          setPagination((prev) => ({
            ...prev,
            total: prev.total + 1,
          }));
        }
      },
      [params?.isArchived]
    )
  );

  useEffect(() => {
    setIsLoading(true);
    fetchMatches();

    // Fallback poll every 30 seconds (SSE handles real-time updates)
    intervalRef.current = setInterval(fetchMatches, 30000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchMatches]);

  const archiveMatch = useCallback(async (id: string, isArchived: boolean) => {
    const updated = await updateMatch(id, { isArchived });
    setMatches((prev) => prev.map((m) => (m.id === id ? updated : m)));
    return updated;
  }, []);

  const removeMatch = useCallback(async (id: string) => {
    await deleteMatch(id);
    setMatches((prev) => prev.filter((m) => m.id !== id));
    setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
  }, []);

  return {
    matches,
    pagination,
    isLoading,
    archiveMatch,
    removeMatch,
    refetch: fetchMatches,
  };
}
