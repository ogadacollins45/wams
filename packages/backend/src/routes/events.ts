import { Router, Request, Response } from 'express';
import { sse } from '../services/sse.js';
import crypto from 'crypto';

const router = Router();

// GET /api/events
// Server-Sent Events endpoint for real-time status and match alerts
router.get('/', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  const clientId = crypto.randomUUID();
  sse.addClient(clientId, res);

  // Send keep-alive comment every 30 seconds to prevent timeout
  const keepAlive = setInterval(() => {
    res.write(': keep-alive\n\n');
  }, 30000);

  req.on('close', () => {
    clearInterval(keepAlive);
    sse.removeClient(clientId);
  });
});

export default router;
