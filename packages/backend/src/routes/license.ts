import { Router } from 'express';
import os from 'os';
import crypto from 'crypto';
import logger from '../lib/logger.js';
import axios from 'axios';

const router = Router();

const LICENSE_SERVER_URL = process.env.LICENSE_SERVER_URL || 'http://localhost:3002/api/license/validate';

// Derive a stable device ID: prefer env var, then hash machine hostname+platform
const DEVICE_ID = process.env.DEVICE_ID
  || crypto.createHash('sha256').update(`${os.hostname()}-${os.platform()}-${os.arch()}`).digest('hex').slice(0, 32);

// GET /api/license/status — frontend polls this to know the current license state
router.get('/status', async (_req, res) => {
  try {
    const payload = {
      deviceId: DEVICE_ID,
      hostname: os.hostname(),
      osPlatform: os.platform(),
      osVersion: os.release(),
      appVersion: '2.4.0',
    };

    logger.info({ url: LICENSE_SERVER_URL, deviceId: DEVICE_ID }, 'Validating license with admin server');

    const response = await axios.post(LICENSE_SERVER_URL, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000,
    });

    return res.json(response.data);
  } catch (axiosError: any) {
    logger.warn({ error: axiosError.message }, 'Failed to reach license server');
    // Offline-allowed: return active=true so UI is not blocked when server is down
    return res.json({ active: true, status: 'UNKNOWN', message: null });
  }
});

export default router;
