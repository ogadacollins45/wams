/**
 * licensePoller — runs in the backend process.
 *
 * Every POLL_INTERVAL ms it re-validates this device's license against the
 * admin server.  When the status changes it:
 *  - Broadcasts a `license_status` SSE event → the frontend LicenseGuard
 *    picks this up and shows the lock screen immediately.
 *  - Suspends or resumes WhatsApp accordingly (without destroying credentials).
 */
import os from 'os';
import crypto from 'crypto';
import axios from 'axios';
import logger from '../lib/logger.js';
import { sse } from './sse.js';
import { whatsappClient } from './whatsapp.js';

const POLL_INTERVAL_MS = 15_000; // 15 seconds (dev-friendly; raise in production)

const LICENSE_SERVER_URL =
  process.env.LICENSE_SERVER_URL || 'http://localhost:3002/api/license/validate';

export const DEVICE_ID =
  process.env.DEVICE_ID ||
  crypto
    .createHash('sha256')
    .update(`${os.hostname()}-${os.platform()}-${os.arch()}`)
    .digest('hex')
    .slice(0, 32);

type LicenseStatus = 'ACTIVE' | 'SUSPENDED' | 'REVOKED' | 'UNKNOWN';

let currentStatus: LicenseStatus = 'UNKNOWN';
let pollTimer: ReturnType<typeof setTimeout> | null = null;

async function checkLicense(): Promise<{ active: boolean; status: LicenseStatus; message: string | null }> {
  const payload = {
    deviceId: DEVICE_ID,
    hostname: os.hostname(),
    osPlatform: os.platform(),
    osVersion: os.release(),
    appVersion: '2.4.0',
  };

  const response = await axios.post(LICENSE_SERVER_URL, payload, { timeout: 10_000 });
  return {
    active: response.data?.active ?? true,
    status: (response.data?.status as LicenseStatus) ?? 'UNKNOWN',
    message: response.data?.message ?? null,
  };
}

async function poll() {
  try {
    const result = await checkLicense();
    const newStatus = result.status;

    logger.info({ status: newStatus, prev: currentStatus, active: result.active }, 'License poll tick');

    if (newStatus !== currentStatus) {
      logger.info({ prev: currentStatus, next: newStatus }, 'License status changed — acting');
      const prevStatus = currentStatus;
      currentStatus = newStatus;

      // Always push to frontend so it can update its UI
      sse.broadcast('license_status', { active: result.active, status: newStatus, message: result.message });

      if (newStatus === 'REVOKED') {
        // Suspend (not logout) so credentials survive — admin can reactivate without re-scan
        logger.error('License REVOKED — suspending WhatsApp (credentials preserved).');
        whatsappClient.suspend();
      } else if (newStatus === 'SUSPENDED') {
        logger.warn('License SUSPENDED — suspending WhatsApp.');
        whatsappClient.suspend();
      } else if (newStatus === 'ACTIVE' && (prevStatus === 'SUSPENDED' || prevStatus === 'REVOKED')) {
        logger.info('License restored to ACTIVE — resuming WhatsApp.');
        whatsappClient.resume();
      }
    }
  } catch (err: any) {
    logger.warn({ error: err.message }, 'License poll: admin server unreachable, keeping current state.');
  }

  pollTimer = setTimeout(poll, POLL_INTERVAL_MS);
}

export function startLicensePoller() {
  logger.info(
    { intervalMs: POLL_INTERVAL_MS, deviceId: DEVICE_ID, url: LICENSE_SERVER_URL },
    'License poller started.',
  );
  poll(); // first check immediately, then schedules itself
}

export function stopLicensePoller() {
  if (pollTimer) {
    clearTimeout(pollTimer);
    pollTimer = null;
  }
}
