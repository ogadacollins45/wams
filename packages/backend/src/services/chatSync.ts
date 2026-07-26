import { whatsappClient } from './whatsapp.js';
import { db } from '../lib/db.js';
import logger from '../lib/logger.js';
import type { Contact, Chat, GroupMetadata } from '@whiskeysockets/baileys';

/**
 * Update the name of an existing chat record ONLY.
 * Never creates a new record for passive address-book contacts.
 */
async function updateContactName(id: string, name?: string | null) {
  if (!id || id === 'status@broadcast' || id.endsWith('@broadcast') || id.endsWith('@call')) {
    return;
  }

  if (!name || !name.trim()) return;

  try {
    const existing = await db.chat.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!existing) {
      // Do not create new chat records for address-book contacts who aren't active conversations
      return;
    }

    await db.chat.update({
      where: { id },
      data: { name: name.trim() },
    });
  } catch (err) {
    logger.error({ error: err, chatId: id }, 'Failed to update contact name');
  }
}

/**
 * Upsert an ACTIVE chat or group conversation.
 * Creates the chat record if it does not exist yet.
 */
async function upsertActiveChat(id: string, name?: string | null) {
  if (!id || id === 'status@broadcast' || id.endsWith('@broadcast') || id.endsWith('@call')) {
    return;
  }

  const isGroup = id.endsWith('@g.us');

  try {
    const existing = await db.chat.findUnique({
      where: { id },
      select: { name: true },
    });

    const updatedName = name && name.trim().length > 0 ? name.trim() : existing?.name ?? null;

    await db.chat.upsert({
      where: { id },
      update: {
        name: updatedName,
      },
      create: {
        id,
        name: updatedName,
        isGroup,
        isMonitored: false,
      },
    });
  } catch (err) {
    logger.error({ error: err, chatId: id }, 'Failed to upsert active chat record');
  }
}

export function initChatSync() {
  // ── 1. Contacts (only update names for chats already in DB) ───────
  whatsappClient.on('contacts.upsert', async (contacts: Contact[]) => {
    logger.debug({ count: contacts.length }, 'Received contacts.upsert event');

    for (const contact of contacts) {
      if (!contact.id) continue;
      const name = contact.name || contact.notify || contact.verifiedName || null;
      await updateContactName(contact.id, name);
    }
  });

  // ── 2. Active Chats (chat list from Baileys session or reconnect) ─
  whatsappClient.on('chats.upsert', async (chats: Chat[]) => {
    logger.debug({ count: chats.length }, 'Received chats.upsert event');

    for (const chat of chats) {
      if (!chat.id) continue;
      const name = (chat as any).name || (chat as any).subject || null;
      await upsertActiveChat(chat.id, name);
    }
  });

  // ── 3. Groups (participating groups from WA server) ───────────────
  whatsappClient.on('groups.upsert', async (groups: GroupMetadata[]) => {
    logger.debug({ count: groups.length }, 'Received groups.upsert event');

    for (const group of groups) {
      if (!group.id) continue;
      const name = group.subject || null;
      await upsertActiveChat(group.id, name);
    }
  });

  // ── 4. Messaging History (initial sync on login / restore) ────────
  whatsappClient.on('messaging-history.set', async (history: { chats?: Chat[]; contacts?: Contact[] }) => {
    const chatCount = history?.chats?.length || 0;
    const contactCount = history?.contacts?.length || 0;
    logger.info({ chatCount, contactCount }, 'Received messaging-history.set event');

    if (history?.chats) {
      for (const chat of history.chats) {
        if (!chat.id) continue;
        const name = (chat as any).name || (chat as any).subject || null;
        await upsertActiveChat(chat.id, name);
      }
    }

    if (history?.contacts) {
      for (const contact of history.contacts) {
        if (!contact.id) continue;
        const name = contact.name || contact.notify || contact.verifiedName || null;
        await updateContactName(contact.id, name);
      }
    }
  });

  // ── 5. Incoming Messages & Activity (auto-discover active conversations)
  whatsappClient.on('message', async (msg) => {
    await upsertActiveChat(msg.chatId, msg.isGroup ? undefined : msg.senderName);
  });

  whatsappClient.on('chat.activity', async ({ id, name }: { id: string; name?: string }) => {
    await upsertActiveChat(id, name);
  });

  logger.info('Chat sync service initialized with strict active-chat filtering');
}
