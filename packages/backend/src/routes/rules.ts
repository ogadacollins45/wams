import { Router, Request, Response } from 'express';
import { db } from '../lib/db.js';

const router = Router();

// GET /api/rules
// List all rules, optionally filtered by chatId
router.get('/', async (req: Request, res: Response) => {
  try {
    const { chatId } = req.query;
    const where = chatId && typeof chatId === 'string' ? { chatId } : {};
    
    const rules = await db.rule.findMany({
      where,
      include: {
        keyword: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(rules);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/rules
// Assign a keyword to a chat
router.post('/', async (req: Request, res: Response) => {
  try {
    const { chatId, keywordId } = req.body;

    if (!chatId || !keywordId) {
      res.status(400).json({ error: 'chatId and keywordId are required' });
      return;
    }

    const rule = await db.rule.create({
      data: {
        chatId,
        keywordId,
      },
    });

    res.status(201).json(rule);
  } catch (err: any) {
    // Unique constraint violation handled implicitly by Prisma (throws an error)
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/rules
// Remove a keyword from a chat
router.delete('/', async (req: Request, res: Response) => {
  try {
    const { chatId, keywordId } = req.body;

    if (!chatId || !keywordId) {
      res.status(400).json({ error: 'chatId and keywordId are required' });
      return;
    }

    await db.rule.delete({
      where: {
        chatId_keywordId: {
          chatId,
          keywordId,
        },
      },
    });

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
