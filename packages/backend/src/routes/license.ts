import { Router } from 'express';
import logger from '../lib/logger.js';
import axios from 'axios';

const router = Router();

// Retrieve remote license server URL from env or use a fallback for testing
const LICENSE_SERVER_URL = process.env.LICENSE_SERVER_URL || 'http://localhost:3000/api/license/validate';

router.post('/validate', async (req, res) => {
  try {
    const deviceId = process.env.DEVICE_ID || 'unknown-device';
    const osPlatform = process.env.OS_PLATFORM || 'unknown';
    const osVersion = process.env.OS_VERSION || 'unknown';
    const hostname = process.env.HOSTNAME || 'unknown';
    // Use an arbitrary version or read it from somewhere
    const appVersion = '2.4.0';

    const payload = {
      deviceId,
      hostname,
      osPlatform,
      osVersion,
      appVersion
    };

    logger.info({ payload }, 'Validating license with remote server');
    
    try {
      const response = await axios.post(LICENSE_SERVER_URL, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000 // 10 second timeout
      });
      
      // We expect the server to return { active: boolean, message: string, ... }
      return res.json(response.data);
    } catch (axiosError: any) {
      logger.error({ error: axiosError.message }, 'Failed to reach remote license server');
      
      // Fail-closed mechanism: if we cannot reach the admin server, we block the app
      // because we cannot guarantee the license is valid.
      return res.status(503).json({
        active: false,
        status: 'UNKNOWN',
        message: 'Unable to connect to the licensing server. Please check your internet connection.'
      });
    }

  } catch (error: any) {
    logger.error(error, 'License validation error');
    res.status(500).json({ error: error.message });
  }
});

export default router;
