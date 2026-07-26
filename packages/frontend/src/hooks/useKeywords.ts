import { useState, useEffect, useCallback } from 'react';
import { getKeywords, createKeyword, deleteKeyword, updateKeyword } from '../api/client';
import type { KeywordResponse } from '../api/client';

export function useKeywords() {
  const [keywords, setKeywords] = useState<KeywordResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchKeywords = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await getKeywords();
      setKeywords(result);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKeywords();
  }, [fetchKeywords]);

  const addKeyword = useCallback(
    async (data: {
      text: string;
      isCaseSensitive?: boolean;
      isWholeWord?: boolean;
    }) => {
      const created = await createKeyword(data);
      setKeywords((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const editKeyword = useCallback(
    async (
      id: string,
      data: Partial<{ text: string; isCaseSensitive: boolean; isWholeWord: boolean }>
    ) => {
      const updated = await updateKeyword(id, data);
      setKeywords((prev) => prev.map((k) => (k.id === id ? updated : k)));
      return updated;
    },
    []
  );

  const removeKeyword = useCallback(async (id: string) => {
    await deleteKeyword(id);
    setKeywords((prev) => prev.filter((k) => k.id !== id));
  }, []);

  return { keywords, isLoading, addKeyword, editKeyword, removeKeyword, refetch: fetchKeywords };
}
