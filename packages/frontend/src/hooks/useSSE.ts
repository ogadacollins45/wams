import { useEffect } from 'react';

type SSEListener = (type: string, payload: any) => void;

class SSEClient {
  private es: EventSource | null = null;
  private listeners: Set<SSEListener> = new Set();
  private reconnectTimer: any = null;

  public subscribe(listener: SSEListener) {
    this.listeners.add(listener);
    if (!this.es) {
      this.connect();
    }
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.disconnect();
      }
    };
  }

  private connect() {
    try {
      this.es = new EventSource('/api/events');

      this.es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data && data.type) {
            this.listeners.forEach((l) => l(data.type, data.payload));
          }
        } catch {
          // ignore parse error
        }
      };

      this.es.onerror = () => {
        this.es?.close();
        this.es = null;
        if (!this.reconnectTimer) {
          this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            if (this.listeners.size > 0) this.connect();
          }, 5000);
        }
      };
    } catch {
      // EventSource not supported or failed
    }
  }

  private disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.es?.close();
    this.es = null;
  }
}

export const sseClient = new SSEClient();

export function useSSE(onEvent: (type: string, payload: any) => void) {
  useEffect(() => {
    return sseClient.subscribe(onEvent);
  }, [onEvent]);
}
