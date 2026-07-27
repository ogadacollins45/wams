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
  const deviceInfo = {
    deviceId:   DEVICE_ID,
    hostname:   os.hostname(),
    osPlatform: os.platform(),
    osVersion:  os.release(),
    appVersion: '2.4.0',
  };

  try {
    const response = await axios.post(LICENSE_SERVER_URL, deviceInfo, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10_000,
    });

    logger.debug({ status: response.data?.status, deviceId: DEVICE_ID }, 'Frontend license status served');
    // Merge admin-server response with local device info so the frontend always
    // has the full picture (deviceId, hostname, OS, version) even on first load.
    return res.json({ ...deviceInfo, ...response.data });
  } catch (axiosError: any) {
    logger.warn({ error: axiosError.message }, 'License status: admin server unreachable');
    return res.json({ active: true, status: 'UNKNOWN', message: null, ...deviceInfo });
  }
});

export default router;
