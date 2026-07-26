import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from '../lib/db.js';
import { sendMobileNotifications } from '../services/ruleEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const storageDir = path.resolve(__dirname, '../../storage');
if (!fs.existsSync(storageDir)) {
  fs.mkdirSync(storageDir, { recursive: true });
}

const router = Router();

const DEFAULT_SETTINGS: Record<string, any> = {
  desktopNotifications: true,
  notificationSound: true,
  autoReconnect: true,
  pollingIntervalMs: 3000,
  soundType: 'default',
  soundName: 'bell',
  soundDurationSec: 3,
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

// POST /api/settings/sound/upload
// Receives base64 audio and saves it to storage/custom_sound.audio
router.post('/sound/upload', async (req: Request, res: Response) => {
  try {
    const { base64Data, filename } = req.body;
    if (!base64Data) {
      res.status(400).json({ error: 'Audio data is required' });
      return;
    }
    const ext = path.extname(filename || '.mp3') || '.mp3';
    const filePath = path.join(storageDir, `custom_sound${ext}`);

    const existingFiles = fs.readdirSync(storageDir).filter(f => f.startsWith('custom_sound'));
    for (const file of existingFiles) {
      try { fs.unlinkSync(path.join(storageDir, file)); } catch {}
    }

    const buffer = Buffer.from(base64Data.replace(/^data:audio\/[^;]+;base64,/, ''), 'base64');
    fs.writeFileSync(filePath, buffer);

    const val = `custom_sound${ext}`;
    await db.setting.upsert({
      where: { key: 'customSoundFile' },
      create: { key: 'customSoundFile', value: JSON.stringify(val) },
      update: { value: JSON.stringify(val) },
    });

    await db.setting.upsert({
      where: { key: 'soundType' },
      create: { key: 'soundType', value: JSON.stringify('custom') },
      update: { value: JSON.stringify('custom') },
    });

    await db.setting.upsert({
      where: { key: 'soundName' },
      create: { key: 'soundName', value: JSON.stringify('custom') },
      update: { value: JSON.stringify('custom') },
    });

    res.json({ success: true, filename: val });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to upload sound file' });
  }
});

// GET /api/settings/sound/custom
// Serves the uploaded audio file from storage
router.get('/sound/custom', async (req: Request, res: Response) => {
  try {
    const files = fs.existsSync(storageDir)
      ? fs.readdirSync(storageDir).filter(f => f.startsWith('custom_sound'))
      : [];
    if (files.length === 0) {
      res.status(404).json({ error: 'No custom sound file uploaded' });
      return;
    }
    const filename = files[0];
    const filePath = path.join(storageDir, filename);
    const ext = path.extname(filename).toLowerCase();
    const mimeMap: Record<string, string> = {
      '.mp3': 'audio/mpeg',
      '.wav': 'audio/wav',
      '.ogg': 'audio/ogg',
      '.m4a': 'audio/mp4',
    };
    res.setHeader('Content-Type', mimeMap[ext] || 'audio/mpeg');
    fs.createReadStream(filePath).pipe(res);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to serve audio file' });
  }
});

export default router;
