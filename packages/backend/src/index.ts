import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import os from 'os';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import logger from './lib/logger.js';
import whatsappRoutes from './routes/whatsapp.js';
import chatsRoutes from './routes/chats.js';
import keywordsRoutes from './routes/keywords.js';
import rulesRoutes from './routes/rules.js';
import matchesRoutes from './routes/matches.js';
import settingsRoutes from './routes/settings.js';
import eventsRoutes from './routes/events.js';
import licenseRoutes from './routes/license.js';
import { whatsappClient } from './services/whatsapp.js';
import { initChatSync } from './services/chatSync.js';
import { initRuleEngine } from './services/ruleEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3001;
app.use(cors());
app.use(express.json({ limit: '20mb' }));

// ── Health check ───────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'WhatsApp Monitor Backend is running' });
});

// ── Debug endpoint ──────────────────────────────────────────────
app.get('/api/health/debug', async (req, res) => {
  try {
    const { db } = await import('./lib/db.js');
    const { whatsappClient } = await import('./services/whatsapp.js');

    const monitoredChats = await db.chat.findMany({
      where: { isMonitored: true },
      include: { rules: { include: { keyword: true } } },
    });
    const allKeywords = await db.keyword.findMany();
    const recentMatches = await db.match.findMany({
      orderBy: { timestamp: 'desc' },
      take: 5,
      include: { chat: { select: { name: true } }, keyword: { select: { text: true } } },
    });

    res.json({
      waStatus: whatsappClient.status,
      monitoredChats: monitoredChats.map((c) => ({
        id: c.id,
        name: c.name,
        isMonitored: c.isMonitored,
        rules: c.rules.map((r) => ({ keyword: r.keyword.text })),
      })),
      allKeywords: allKeywords.map((k) => ({ id: k.id, text: k.text })),
      recentMatches,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ── Routes ─────────────────────────────────────────────────────
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/chats', chatsRoutes);
app.use('/api/keywords', keywordsRoutes);
app.use('/api/rules', rulesRoutes);
app.use('/api/matches', matchesRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/license', licenseRoutes);

// ── Serve Frontend Production Build (if available) ─────────────
const possibleFrontendDirs = [
  // When running as packaged Electron app — RESOURCES_PATH points to the extraResources dir on disk
  ...(process.env.RESOURCES_PATH ? [path.join(process.env.RESOURCES_PATH, 'frontend/dist')] : []),
  path.resolve(__dirname, '../../frontend/dist'),
  path.resolve(__dirname, '../../../frontend/dist'),
];
const frontendDist = possibleFrontendDirs.find((dir) => fs.existsSync(dir));

if (frontendDist) {
  logger.info(`Serving static frontend assets from ${frontendDist}`);
  app.use(express.static(frontendDist));
  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}


// ── Start server & connect WhatsApp ────────────────────────────
app.listen(port, async () => {
  logger.info(`Server is running on http://localhost:${port}`);

  // Verify database schema & seed tables before running services
  const { verifyDatabaseSchema } = await import('./lib/db.js');
  await verifyDatabaseSchema();

  // Initialize services
  initChatSync();
  initRuleEngine();

  // Server-side license check before starting WhatsApp
  let isRevoked = false;
  try {
    const LICENSE_SERVER_URL = process.env.LICENSE_SERVER_URL || 'http://localhost:3002/api/license/validate';

    // Derive a stable device ID: prefer env var, then hash machine hostname+platform
    const rawDeviceId = process.env.DEVICE_ID
      || crypto.createHash('sha256').update(`${os.hostname()}-${os.platform()}-${os.arch()}`).digest('hex').slice(0, 32);

    const payload = {
      deviceId: rawDeviceId,
      hostname: os.hostname(),
      osPlatform: os.platform(),
      osVersion: os.release(),
      appVersion: '2.4.0',
    };

    logger.info({ url: LICENSE_SERVER_URL, deviceId: rawDeviceId }, 'Checking license with admin server…');

    const { default: axios } = await import('axios');
    const response = await axios.post(LICENSE_SERVER_URL, payload, { timeout: 10000 });

    if (response.data?.active === false) {
      isRevoked = true;
      logger.error({ status: response.data.status, message: response.data.message }, 'LICENSE REVOKED — WhatsApp will not connect.');
    } else {
      logger.info({ status: response.data?.status }, 'License check passed.');
    }
  } catch (err: any) {
    logger.warn({ error: err.message }, 'License server unreachable — proceeding in offline-allowed mode.');
    // Do NOT fail-closed if the server is simply offline; allow the app to start.
    // Change this to `isRevoked = true` if you want hard fail-closed behaviour.
  }

  // Auto-connect to WhatsApp on startup if not revoked
  if (!isRevoked) {
    try {
      await whatsappClient.connect();
    } catch (err) {
      logger.error(err, 'Failed to connect to WhatsApp on startup');
    }
  } else {
    logger.warn('WhatsApp auto-connect aborted due to revoked license.');
  }
});
