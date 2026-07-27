import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ── License ───────────────────────────────────────────────────

export interface LicenseResponse {
  active: boolean;
  status: string;
  message?: string | null;
  deviceId?: string;
  hostname?: string;
  osPlatform?: string;
  osVersion?: string;
  appVersion?: string;
}

export const validateLicense = () =>
  api.get<LicenseResponse>('/license/status').then((r) => r.data);

// ── WhatsApp ──────────────────────────────────────────────────

export interface WhatsAppStatusResponse {
  status: 'disconnected' | 'connecting' | 'qr' | 'connected';
  qr: string | null;
}

export const getWhatsAppStatus = () =>
  api.get<WhatsAppStatusResponse>('/whatsapp/status').then((r) => r.data);

export const connectWhatsApp = () =>
  api.post('/whatsapp/connect').then((r) => r.data);

export const disconnectWhatsApp = () =>
  api.post('/whatsapp/disconnect').then((r) => r.data);

// ── Chats ─────────────────────────────────────────────────────

export interface ChatResponse {
  id: string;
  name: string | null;
  isGroup: boolean;
  isMonitored: boolean;
  createdAt: string;
  updatedAt: string;
  rules?: { keywordId: string }[];
}

export const getChats = () =>
  api.get<ChatResponse[]>('/chats').then((r) => r.data);

export const toggleChatMonitoring = (id: string, isMonitored: boolean) =>
  api.patch<ChatResponse>(`/chats/${encodeURIComponent(id)}`, { isMonitored }).then((r) => r.data);

export const syncChats = () =>
  api.post<ChatResponse[]>('/chats/sync').then((r) => r.data);

// ── Keywords ──────────────────────────────────────────────────

export interface KeywordResponse {
  id: string;
  text: string;
  isCaseSensitive: boolean;
  isWholeWord: boolean;
  createdAt: string;
}

export const getKeywords = () =>
  api.get<KeywordResponse[]>('/keywords').then((r) => r.data);

export const createKeyword = (data: {
  text: string;
  isCaseSensitive?: boolean;
  isWholeWord?: boolean;
}) => api.post<KeywordResponse>('/keywords', data).then((r) => r.data);

export const deleteKeyword = (id: string) =>
  api.delete(`/keywords/${id}`).then((r) => r.data);

export const updateKeyword = (
  id: string,
  data: Partial<{ text: string; isCaseSensitive: boolean; isWholeWord: boolean }>
) => api.patch<KeywordResponse>(`/keywords/${id}`, data).then((r) => r.data);

// ── Rules ─────────────────────────────────────────────────────

export interface RuleResponse {
  chatId: string;
  keywordId: string;
  createdAt: string;
  keyword?: KeywordResponse;
}

export const getRules = (chatId?: string) =>
  api
    .get<RuleResponse[]>('/rules', { params: chatId ? { chatId } : undefined })
    .then((r) => r.data);

export const createRule = (chatId: string, keywordId: string) =>
  api.post<RuleResponse>('/rules', { chatId, keywordId }).then((r) => r.data);

export const deleteRule = (chatId: string, keywordId: string) =>
  api.delete('/rules', { data: { chatId, keywordId } }).then((r) => r.data);

// ── Matches ───────────────────────────────────────────────────

export interface MatchResponse {
  id: string;
  messageId: string;
  chatId: string;
  keywordId: string;
  timestamp: string;
  messageBody: string;
  senderName: string | null;
  senderJid: string | null;
  isArchived: boolean;
  createdAt: string;
  chat: { name: string | null; isGroup: boolean };
  keyword: { text: string };
}

export interface MatchesQueryParams {
  chatId?: string;
  keywordId?: string;
  isArchived?: boolean;
  page?: number;
  limit?: number;
}

export interface PaginatedMatchesResponse {
  data: MatchResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const getMatches = (params?: MatchesQueryParams) =>
  api.get<MatchResponse[] | PaginatedMatchesResponse>('/matches', { params }).then((r) => r.data);

export const updateMatch = (id: string, data: { isArchived?: boolean }) =>
  api.patch<MatchResponse>(`/matches/${encodeURIComponent(id)}`, data).then((r) => r.data);

export const deleteMatch = (id: string) =>
  api.delete(`/matches/${encodeURIComponent(id)}`).then((r) => r.data);

export const clearAllMatches = () =>
  api.delete<{ success: boolean; count: number }>('/matches').then((r) => r.data);

// ── Settings ──────────────────────────────────────────────────

export interface SettingsMap {
  desktopNotifications: boolean;
  notificationSound: boolean;
  autoReconnect: boolean;
  pollingIntervalMs: number;
  soundType?: string;
  soundName?: string;
  soundDurationSec?: number;
  customSoundFile?: string;
  [key: string]: any;
}

export const getSettings = () =>
  api.get<SettingsMap>('/settings').then((r) => r.data);

export const updateSetting = (key: string, value: any) =>
  api.put(`/settings/${encodeURIComponent(key)}`, { value }).then((r) => r.data);

export const testMobileNotification = () =>
  api.post<{ success: boolean; message: string }>('/settings/test-notification').then((r) => r.data);

export const uploadCustomSound = (base64Data: string, filename: string) =>
  api.post<{ success: boolean; filename: string }>('/settings/sound/upload', { base64Data, filename }).then((r) => r.data);

export default api;
