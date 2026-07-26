import { Router, Request, Response } from 'express';
import { db } from '../lib/db.js';
import { sendMobileNotifications } from '../services/ruleEngine.js';

const router = Router();

const DEFAULT_SETTINGS: Record<string, any> = {
  desktopNotifications: true,
  notificationSound: true,
  autoReconnect: true,
  pollingIntervalMs: 3000,
};

// GET /api/settings
// Returns a key-value map of all app settings with defaults merged
router.get('/', async (req: Request, res: Response) => {
  try {
    const settingsRows = await db.setting.findMany();
    const settings: Record<string, any> = { ...DEFAULT_SETTINGS };

    for (const row of settingsRows) {
      try {
        settings[row.key] = JSON.parse(row.value);
      } catch {
        settings[row.key] = row.value;
      }
    }

    res.json(settings);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/settings/:key
// Upserts a setting key with a JSON value
router.put('/:key', async (req: Request, res: Response) => {
  try {
    const key = String(req.params.key);
    const { value } = req.body;

    if (value === undefined) {
      res.status(400).json({ error: 'Value is required' });
      return;
    }

    const serialized = JSON.stringify(value);

    const updated = await db.setting.upsert({
      where: { key },
      create: {
        key,
        value: serialized,
      },
      update: {
        value: serialized,
      },
    });

    res.json({ key: updated.key, value });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/settings/test-notification
// Sends a sample mobile push alert using current settings
router.post('/test-notification', async (req: Request, res: Response) => {
  try {
    await sendMobileNotifications(
      'WA Monitor: Test Alert',
      '🔔 Your mobile push notifications are working correctly! You will receive alerts here whenever a keyword match is detected.',
      { forceTest: true }
    );
    res.json({ success: true, message: 'Test notification sent!' });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to send test notification' });
  }
});

export default router;
