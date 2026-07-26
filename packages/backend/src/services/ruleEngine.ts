import { whatsappClient, NormalizedMessage } from './whatsapp.js';
import { db } from '../lib/db.js';
import logger from '../lib/logger.js';
import notifier from 'node-notifier';
import { sse } from './sse.js';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const possibleIconPaths = [
  path.resolve(__dirname, '../../../../frontend/src/assets/WAMSlogo.png'),
  path.resolve(__dirname, '../../../frontend/src/assets/WAMSlogo.png'),
  path.resolve(__dirname, '../../frontend/dist/WAMSlogo.png'),
  path.resolve(process.cwd(), 'icon.png'),
  path.resolve(process.cwd(), 'packages/electron/icon.png'),
];
const iconPath = possibleIconPaths.find((p) => fs.existsSync(p));

export function initRuleEngine() {
  whatsappClient.on('message', async (message: NormalizedMessage) => {
    try {
      // 1. Check if the chat is monitored
      const chat = await db.chat.findUnique({
        where: { id: message.chatId },
        include: {
          rules: {
            include: {
              keyword: true,
            },
          },
        },
      });

      if (!chat || !chat.isMonitored) {
        return; // Chat is not monitored
      }

      const activeRules = chat.rules;
      if (activeRules.length === 0) return;

      // 2. Evaluate rules
      for (const rule of activeRules) {
        const keyword = rule.keyword;
        const isMatch = checkMatch(message.body, keyword.text, keyword.isCaseSensitive, keyword.isWholeWord);

        if (isMatch) {
          logger.info({ messageId: message.messageId, keyword: keyword.text }, 'Keyword match found!');

          // 3. Save match to DB
          const matchRecord = await db.match.create({
            data: {
              messageId: message.messageId,
              chatId: message.chatId,
              keywordId: keyword.id,
              timestamp: message.timestamp,
              messageBody: message.body,
              senderName: message.senderName,
              senderJid: message.senderJid,
            },
            include: {
              chat: {
                select: { name: true, isGroup: true },
              },
              keyword: {
                select: { text: true },
              },
            },
          });

          // Broadcast real-time match event via SSE
          sse.broadcast('match', matchRecord);

          // 4. Trigger desktop notification
          const sender = message.senderName ? message.senderName : (chat.name || 'Someone');
          const title = chat.isGroup ? `WhatsApp: ${sender} in ${chat.name}` : `WhatsApp: ${sender}`;
          
          notifier.notify({
            title: title,
            message: `Matched keyword: "${keyword.text}"\n\n${message.body}`,
            icon: iconPath,
            appID: 'WhatsApp Monitor',
            sound: true,
            wait: false,
          });

          // 5. Trigger mobile notifications (ntfy, Telegram, or WhatsApp Self-Alert)
          await sendMobileNotifications(title, `Matched keyword: "${keyword.text}"\n\n${message.body}`);

          // If multiple keywords match the same message, we can choose to record all of them or just the first.
          // For now, let's record all matches.
        }
      }
    } catch (err) {
      logger.error({ error: err, messageId: message.messageId }, 'Error evaluating message rules');
    }
  });

  logger.info('Rule Engine initialized');
}

/**
 * Helper to determine if the message text contains the keyword based on rules.
 */
function checkMatch(text: string, keyword: string, isCaseSensitive: boolean, isWholeWord: boolean): boolean {
  let targetText = text;
  let searchWord = keyword;

  if (!isCaseSensitive) {
    targetText = targetText.toLowerCase();
    searchWord = searchWord.toLowerCase();
  }

  if (isWholeWord) {
    // Basic regex for whole word boundaries. 
    // Note: JS \b works on word characters (a-zA-Z0-9_), which might not be perfect for all languages.
    // Escape the search keyword for regex safety.
    const escapedSearchWord = searchWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedSearchWord}\\b`, isCaseSensitive ? '' : 'i');
    return regex.test(text); // use original text with regex 'i' flag if case insensitive
  }

  return targetText.includes(searchWord);
}

/**
 * Send real-time push alerts to user's mobile devices via configured channels
 */
export async function sendMobileNotifications(
  title: string,
  body: string,
  options: { forceTest?: boolean } = {}
) {
  const { forceTest = false } = options;
  try {
    const rows = await db.setting.findMany();
    const settings: Record<string, any> = {};
    for (const row of rows) {
      try {
        settings[row.key] = JSON.parse(row.value);
      } catch {
        settings[row.key] = row.value;
      }
    }

    let sentCount = 0;

    // 1. ntfy.sh push notification (Free iOS & Android App)
    if ((settings.ntfyEnabled !== false || forceTest) && settings.ntfyTopic) {
      try {
        const url = `https://ntfy.sh/${encodeURIComponent(String(settings.ntfyTopic).trim())}`;
        await fetch(url, {
          method: 'POST',
          headers: {
            'Title': title,
            'Priority': 'high',
            'Tags': 'rotating_light,whatsapp',
          },
          body,
        });
        logger.info({ topic: settings.ntfyTopic }, 'Sent mobile push notification via ntfy.sh');
        sentCount++;
      } catch (err) {
        logger.error({ error: err }, 'Failed to send ntfy.sh notification');
      }
    }

    // 2. Telegram Bot notification
    if ((settings.telegramEnabled !== false || forceTest) && settings.telegramBotToken && settings.telegramChatId) {
      try {
        const token = String(settings.telegramBotToken).trim();
        const chatId = String(settings.telegramChatId).trim();
        const text = `🚨 *${title}*\n\n${body}`;
        const url = `https://api.telegram.org/bot${token}/sendMessage`;
        await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text,
          }),
        });
        logger.info('Sent mobile notification via Telegram');
        sentCount++;
      } catch (err) {
        logger.error({ error: err }, 'Failed to send Telegram notification');
      }
    }

    // 3. WhatsApp Self-Alert ("Message Yourself" in WhatsApp)
    if ((settings.waSelfAlertEnabled || forceTest) && whatsappClient.status === 'connected' && whatsappClient.selfJid) {
      try {
        const myJid = whatsappClient.selfJid;
        const alertText = `🚨 *WhatsApp Keyword Alert*\n*${title}*\n\n${body}`;
        await whatsappClient.sendTextMessage(myJid, alertText);
        logger.info('Sent mobile notification via WhatsApp Self-Alert');
        sentCount++;
      } catch (err) {
        logger.error({ error: err }, 'Failed to send WhatsApp Self-Alert notification');
      }
    }

    if (forceTest && sentCount === 0) {
      throw new Error('No mobile notification topic or channel has been saved yet. Please enter your ntfy topic name and click "Save Topic" first.');
    }
  } catch (err) {
    logger.error({ error: err }, 'Error checking mobile notification settings');
    throw err;
  }
}
