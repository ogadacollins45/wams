import { Router, Request, Response } from 'express';
import { db } from '../lib/db.js';

const router = Router();

// GET /api/keywords
router.get('/', async (req: Request, res: Response) => {
  try {
    const keywords = await db.keyword.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(keywords);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/keywords
router.post('/', async (req: Request, res: Response) => {
  try {
    const { text, isCaseSensitive, isWholeWord } = req.body;

    if (!text) {
      res.status(400).json({ error: 'Text is required' });
      return;
    }

    const keyword = await db.keyword.create({
      data: {
        text,
        isCaseSensitive: isCaseSensitive ?? false,
        isWholeWord: isWholeWord ?? false,
      },
    });

    res.status(201).json(keyword);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/keywords/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    await db.keyword.delete({ where: { id } });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/keywords/:id
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { text, isCaseSensitive, isWholeWord } = req.body;

    const data: any = {};
    if (text !== undefined) data.text = text;
    if (isCaseSensitive !== undefined) data.isCaseSensitive = isCaseSensitive;
    if (isWholeWord !== undefined) data.isWholeWord = isWholeWord;

    const updated = await db.keyword.update({
      where: { id },
      data,
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
