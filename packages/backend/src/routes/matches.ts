import { Router, Request, Response } from 'express';
import { db } from '../lib/db.js';

const router = Router();

// GET /api/matches
router.get('/', async (req: Request, res: Response) => {
  try {
    const { chatId, keywordId, isArchived, page, limit } = req.query;

    const where: any = {};
    if (chatId) where.chatId = String(chatId);
    if (keywordId) where.keywordId = String(keywordId);
    if (isArchived !== undefined) where.isArchived = isArchived === 'true';

    const pageNum = page ? Math.max(1, parseInt(String(page), 10) || 1) : undefined;
    const limitNum = limit ? Math.max(1, parseInt(String(limit), 10) || 50) : 100;
    const skip = pageNum ? (pageNum - 1) * limitNum : undefined;

    const [matches, total] = await Promise.all([
      db.match.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        include: {
          chat: {
            select: { name: true, isGroup: true },
          },
          keyword: {
            select: { text: true },
          },
        },
        skip,
        take: limitNum,
      }),
      db.match.count({ where }),
    ]);

    if (pageNum) {
      res.json({
        data: matches,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      });
    } else {
      res.json(matches);
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/matches/:id
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { isArchived } = req.body;

    const updated = await db.match.update({
      where: { id },
      data: {
        isArchived: typeof isArchived === 'boolean' ? isArchived : undefined,
      },
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/matches/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    await db.match.delete({ where: { id } });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/matches
router.delete('/', async (req: Request, res: Response) => {
  try {
    const result = await db.match.deleteMany();
    res.json({ success: true, count: result.count });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
