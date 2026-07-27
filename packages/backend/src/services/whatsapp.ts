import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  WASocket,
  ConnectionState,
  proto,
  WAMessageContent,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import path from 'path';
import { fileURLToPath } from 'url';
import { EventEmitter } from 'events';
import logger from '../lib/logger.js';
import { sse } from './sse.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const AUTH_DIR = path.join(__dirname, '..', '..', 'auth_store');

export type WhatsAppStatus = 'disconnected' | 'connecting' | 'qr' | 'connected';

export interface NormalizedMessage {
  messageId: string;
  chatId: string;
  senderJid: string;
  senderName: string | undefined;
  body: string;
  timestamp: Date;
  isGroup: boolean;
}

/**
 * WhatsAppClient wraps the Baileys library.
 *
 * It is responsible for:
 *  - Authentication & session persistence
 *  - Auto-reconnection on disconnect
 *  - Emitting normalized messages for the Rule Engine
 *  - Providing connection status & QR code for the API/UI
 *
 * Design principle: Nothing outside this module should ever
 * touch Baileys types directly. All data leaves as plain objects.
 */
class WhatsAppClient extends EventEmitter {
  private socket: WASocket | null = null;
  private _status: WhatsAppStatus = 'disconnected';
  private _qrCode: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private _suspended = false;

  get status(): WhatsAppStatus {
    return this._status;
  }

  get qrCode(): string | null {
    return this._qrCode;
  }

  get selfJid(): string | null {
    if (!this.socket?.user?.id) return null;
    return this.socket.user.id.replace(/:\d+/, '');
  }

  async sendTextMessage(jid: string, text: string): Promise<void> {
    if (!this.socket || this._status !== 'connected') {
      throw new Error('WhatsApp socket is not connected');
    }
    await this.socket.sendMessage(jid, { text });
  }

  /**
   * Start the WhatsApp connection.
   * Generates a QR code on first run; reconnects silently afterwards.
   */
  async connect(): Promise<void> {
    const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);

    const sock = makeWASocket({
      auth: state,
      printQRInTerminal: true,
      logger: logger.child({ module: 'baileys' }) as any,
      browser: ['WhatsApp Monitor', 'Desktop', '1.0.0'],
    });

    this.socket = sock;
    this._status = 'connecting';

    // ── Credential persistence ─────────────────────────────────
    sock.ev.on('creds.update', saveCreds);

    // ── Connection lifecycle ───────────────────────────────────
    sock.ev.on('connection.update', (update: Partial<ConnectionState>) => {
      this.handleConnectionUpdate(update);
    });

    // ── Incoming messages & activity ───────────────────────────
    sock.ev.on('messages.upsert', ({ messages, type }) => {
      for (const msg of messages) {
        // Emit activity for ANY message (sent or received) so the chat is discovered
        if (msg.key.remoteJid) {
          this.emit('chat.activity', {
            id: msg.key.remoteJid,
            name: msg.pushName || undefined,
          });
        }

        if (type !== 'notify') continue; // only evaluate rules on real-time messages
        if (msg.key.fromMe) continue; // ignore own messages for keyword matching
        if (this._suspended) continue; // license suspended — drop incoming messages

        const normalized = this.normalizeMessage(msg);
        if (normalized) {
          this.emit('message', normalized);
        }
      }
    });

    // ── Contact & Chat Syncing ─────────────────────────────────
    sock.ev.on('contacts.upsert', (contacts) => {
      this.emit('contacts.upsert', contacts);
    });
    sock.ev.on('chats.upsert', (chats) => {
      this.emit('chats.upsert', chats);
    });
    sock.ev.on('messaging-history.set', (history) => {
      this.emit('messaging-history.set', history);
    });
    sock.ev.on('groups.upsert', (groups) => {
      this.emit('groups.upsert', groups);
    });
  }

  /**
   * Suspend message processing without destroying the session.
   * The socket stays connected but all incoming messages are dropped.
   */
  suspend(): void {
    if (this._suspended) return;
    this._suspended = true;
    logger.warn('WhatsApp client SUSPENDED (license)');
    this.notifyStatus();
  }

  /**
   * Resume from a previous suspend().
   */
  resume(): void {
    if (!this._suspended) return;
    this._suspended = false;
    logger.info('WhatsApp client RESUMED (license restored)');
    // If the socket dropped while suspended, reconnect now
    if (this._status === 'disconnected') {
      this.connect().catch((err) => logger.error(err, 'Failed to reconnect after resume'));
    }
    this.notifyStatus();
  }

  /**
   * Gracefully disconnect from WhatsApp.
   */
  async disconnect(): Promise<void> {
    this.reconnectAttempts = this.maxReconnectAttempts; // prevent auto-reconnect
    if (this.socket) {
      await this.socket.logout();
      this.socket = null;
    }
    this._status = 'disconnected';
    this._qrCode = null;
    this._suspended = false;
    this.notifyStatus();
    logger.info('WhatsApp client disconnected');
  }

  /**
   * Get all chats that Baileys knows about.
   * Returns a plain array of { id, name, isGroup }.
   */
  async getChats(): Promise<Array<{ id: string; name: string; isGroup: boolean }>> {
    return [];
  }

  /**
   * Sync all participating groups from WhatsApp server.
   */
  async syncGroups(): Promise<void> {
    if (!this.socket || this._status !== 'connected') {
      logger.debug('Cannot sync groups: WhatsApp client not connected');
      return;
    }
    try {
      logger.info('Fetching participating groups from WhatsApp server...');
      const groups = await this.socket.groupFetchAllParticipating();
      const groupList = Object.values(groups);
      logger.info({ count: groupList.length }, 'Successfully fetched participating groups from WhatsApp');
      this.emit('groups.upsert', groupList);
    } catch (err) {
      logger.error({ error: err }, 'Failed to fetch participating groups from WhatsApp');
    }
  }

  get suspended(): boolean {
    return this._suspended;
  }

  private notifyStatus(): void {
    this.emit('status', this._status);
    sse.broadcast('status', { status: this._status, qrCode: this._qrCode, suspended: this._suspended });
  }

  private handleConnectionUpdate(update: Partial<ConnectionState>): void {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      this._qrCode = qr;
      this._status = 'qr';
      this.emit('qr', qr);
      this.notifyStatus();
      logger.info('QR code generated – scan with WhatsApp');
    }

    if (connection === 'open') {
      this._status = 'connected';
      this._qrCode = null;
      this.reconnectAttempts = 0;
      this.notifyStatus();
      logger.info('WhatsApp connection established');
      // Automatically sync participating groups from server
      setTimeout(() => this.syncGroups(), 1000);
    }

    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;
      const loggedOut = statusCode === DisconnectReason.loggedOut;

      this._status = 'disconnected';
      this.notifyStatus();

      if (loggedOut) {
        logger.warn('WhatsApp session logged out – manual re-auth required');
        this._qrCode = null;
        this.socket = null;
        return;
      }

      // Auto-reconnect with back-off
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        const delay = Math.min(1000 * this.reconnectAttempts, 10_000);
        logger.info(
          `Connection closed (code ${statusCode}). Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})…`
        );
        setTimeout(() => this.connect(), delay);
      } else {
        logger.error('Max reconnection attempts reached. Giving up.');
      }
    }
  }

  /**
   * Extract the text body from a Baileys message object.
   */
  private extractMessageBody(message: WAMessageContent | null | undefined): string | null {
    if (!message) return null;
    return (
      message.conversation ||
      message.extendedTextMessage?.text ||
      message.imageMessage?.caption ||
      message.videoMessage?.caption ||
      message.documentMessage?.caption ||
      null
    );
  }

  /**
   * Convert a raw Baileys message into our clean NormalizedMessage.
   */
  private normalizeMessage(raw: proto.IWebMessageInfo): NormalizedMessage | null {
    const body = this.extractMessageBody(raw.message);
    if (!body) return null; // skip non-text messages

    const key = raw.key;
    if (!key) return null;

    const chatId = key.remoteJid;
    if (!chatId) return null;

    const isGroup = chatId.endsWith('@g.us');
    const senderJid = isGroup ? key.participant || '' : chatId;

    return {
      messageId: key.id || '',
      chatId,
      senderJid,
      senderName: raw.pushName || undefined,
      body,
      timestamp: new Date((raw.messageTimestamp as number) * 1000),
      isGroup,
    };
  }
}

// Export a singleton so the entire backend shares one connection.
export const whatsappClient = new WhatsAppClient();
