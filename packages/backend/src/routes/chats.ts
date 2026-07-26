import { Router, Request, Response } from 'express';
import { db } from '../lib/db.js';
import { whatsappClient } from '../services/whatsapp.js';

const router = Router();

// GET /api/chats
router.get('/', async (req: Request, res: Response) => {
  try {
    let chats = await db.chat.findMany({
      orderBy: { name: 'asc' },
      include: {
        rules: {
          select: { keywordId: true },
        },
      },
    });

    const groupCount = chats.filter((c) => c.isGroup).length;

    // If database has 0 groups and WhatsApp is connected, automatically sync participating groups from WhatsApp
    if (groupCount === 0 && whatsappClient.status === 'connected') {
      await whatsappClient.syncGroups();
      chats = await db.chat.findMany({
        orderBy: { name: 'asc' },
        include: {
          rules: {
            select: { keywordId: true },
          },
        },
      });
    }

    res.json(chats);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/chats/sync
router.post('/sync', async (req: Request, res: Response) => {
  try {
    if (whatsappClient.status !== 'connected') {
      res.status(400).json({ error: 'WhatsApp is not connected' });
      return;
    }
    // 1. Sync participating groups from WhatsApp servers
    await whatsappClient.syncGroups();

    const chats = await db.chat.findMany({
      orderBy: { name: 'asc' },
      include: {
        rules: {
          select: { keywordId: true },
        },
      },
    });
    res.json(chats);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/chats/:id
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { isMonitored } = req.body;

    if (typeof isMonitored !== 'boolean') {
      res.status(400).json({ error: 'isMonitored must be a boolean' });
      return;
    }

    const updated = await db.chat.update({
      where: { id },
      data: { isMonitored },
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
