import { Response } from 'express';
import logger from '../lib/logger.js';

type SSEClient = {
  id: string;
  res: Response;
};

class SSEManager {
  private clients: Map<string, SSEClient> = new Map();

  public addClient(id: string, res: Response) {
    this.clients.set(id, { id, res });
    res.write(`data: ${JSON.stringify({ type: 'connected', id })}\n\n`);
    logger.debug({ clientId: id, totalClients: this.clients.size }, 'SSE client connected');
  }

  public removeClient(id: string) {
    this.clients.delete(id);
    logger.debug({ clientId: id, totalClients: this.clients.size }, 'SSE client disconnected');
  }

  public broadcast(type: string, payload: any) {
    const data = JSON.stringify({ type, payload });
    for (const client of this.clients.values()) {
      try {
        client.res.write(`data: ${data}\n\n`);
      } catch (err: any) {
        logger.warn({ clientId: client.id, error: err.message }, 'Failed to send SSE message, removing client');
        this.removeClient(client.id);
      }
    }
  }
}

export const sse = new SSEManager();
