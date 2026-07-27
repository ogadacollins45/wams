import { Router } from 'express';
import os from 'os';
import axios from 'axios';
import logger from '../lib/logger.js';
// Single source of truth for DEVICE_ID — shared with the background poller
import { DEVICE_ID } from '../services/licensePoller.js';

const router = Router();

const LICENSE_SERVER_URL = process.env.LICENSE_SERVER_URL || 'http://localhost:3002/api/license/validate';

// GET /api/license/status
// Called by the frontend LicenseGuard every 15 s.
router.get('/status', async (_req, res) => {
  try {
    const payload = {
      deviceId: DEVICE_ID,
      hostname: os.hostname(),
      osPlatform: os.platform(),
      osVersion: os.release(),
      appVersion: '2.4.0',
    };

    const response = await axios.post(LICENSE_SERVER_URL, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10_000,
    });

    logger.debug({ status: response.data?.status, deviceId: DEVICE_ID }, 'Frontend license status served');
    return res.json(response.data);
  } catch (axiosError: any) {
    logger.warn({ error: axiosError.message }, 'License status: admin server unreachable');
    // Offline-allowed: keep the frontend running when admin server is down
    return res.json({ active: true, status: 'UNKNOWN', message: null });
  }
});

export default router;
