import { useState, useEffect, useCallback } from 'react';
import type { ChatResponse } from '../api/client';
import { getChats, toggleChatMonitoring, syncChats } from '../api/client';

export function useChats() {
  const [chats, setChats] = useState<ChatResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchChats = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await getChats();
      setChats(result);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  const syncFromWhatsApp = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await syncChats();
      setChats(result);
      return result;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  const toggleMonitoring = useCallback(
    async (id: string, isMonitored: boolean) => {
      const updated = await toggleChatMonitoring(id, isMonitored);
      setChats((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
    },
    []
  );

  return { chats, isLoading, toggleMonitoring, syncFromWhatsApp, refetch: fetchChats };
}
