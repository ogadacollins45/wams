import { useState, useEffect, useCallback, useRef } from 'react';
import type { WhatsAppStatusResponse } from '../api/client';
import { getWhatsAppStatus } from '../api/client';
import { useSSE } from './useSSE';

export function useWhatsAppStatus() {
  const [data, setData] = useState<WhatsAppStatusResponse>({
    status: 'disconnected',
    qr: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const result = await getWhatsAppStatus();
      setData(result);
    } catch {
      // If backend is unreachable, mark as disconnected
      setData({ status: 'disconnected', qr: null });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useSSE(
    useCallback((type: string, payload: any) => {
      if (type === 'status' && payload) {
        setData({
          status: payload.status,
          qr: payload.qrCode || null,
        });
      }
    }, [])
  );

  useEffect(() => {
    fetchStatus();

    // Fallback poll every 15 seconds (SSE handles real-time updates)
    intervalRef.current = setInterval(fetchStatus, 15000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchStatus]);

  return {
    status: data.status,
    qrDataUrl: data.qr,
    isLoading,
    refetch: fetchStatus,
  };
}
