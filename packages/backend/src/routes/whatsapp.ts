import { Router, Request, Response } from 'express';
import { whatsappClient } from '../services/whatsapp.js';
import QRCode from 'qrcode';

const router = Router();

/**
 * GET /api/whatsapp/status
 * Returns the current connection status and QR code (if available).
 */
router.get('/status', async (req: Request, res: Response) => {
  const status = whatsappClient.status;
  let qrDataUrl: string | null = null;

  if (status === 'qr' && whatsappClient.qrCode) {
    try {
      qrDataUrl = await QRCode.toDataURL(whatsappClient.qrCode);
    } catch (err) {
      // If QR generation fails, just return null
      qrDataUrl = null;
    }
  }

  res.json({
    status,
    qr: qrDataUrl,
  });
});

/**
 * POST /api/whatsapp/connect
 * Trigger a connection attempt.
 */
router.post('/connect', async (req: Request, res: Response) => {
  if (whatsappClient.status === 'connected') {
    res.json({ message: 'Already connected' });
    return;
  }

  try {
    await whatsappClient.connect();
    res.json({ message: 'Connection initiated – check /status for QR code' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/whatsapp/disconnect
 * Disconnect and logout from WhatsApp.
 */
router.post('/disconnect', async (req: Request, res: Response) => {
  try {
    await whatsappClient.disconnect();
    res.json({ message: 'Disconnected' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
