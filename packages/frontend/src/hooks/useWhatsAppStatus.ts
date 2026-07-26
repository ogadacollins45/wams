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
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const result = await getWhatsAppStatus();
      setData(result);
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        setIsOnline(true);
      }
    } catch {
      // If backend is unreachable, mark as disconnected
      setData({ status: 'disconnected', qr: null });
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsOnline(false);
      }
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
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    fetchStatus();

    // Fallback poll every 15 seconds (SSE handles real-time updates)
    intervalRef.current = setInterval(fetchStatus, 15000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchStatus]);

  return {
    status: isOnline ? data.status : 'disconnected',
    qrDataUrl: isOnline ? data.qr : null,
    isLoading,
    isOnline,
    refetch: fetchStatus,
  };
}
