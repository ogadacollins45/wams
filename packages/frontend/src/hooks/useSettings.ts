import { useState, useEffect, useCallback } from 'react';
import type { SettingsMap } from '../api/client';
import { getSettings, updateSetting } from '../api/client';

const DEFAULT_SETTINGS: SettingsMap = {
  desktopNotifications: true,
  notificationSound: true,
  autoReconnect: true,
  pollingIntervalMs: 3000,
  soundType: 'default',
  soundName: 'bell',
  soundDurationSec: 3,
};

export function useSettings() {
  const [settings, setSettings] = useState<SettingsMap>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await getSettings();
      setSettings((prev) => ({ ...prev, ...result }));
    } catch {
      // ignore error, keep defaults
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const update = useCallback(async (key: string, value: any) => {
    await updateSetting(key, value);
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  return { settings, isLoading, update, refetch: fetchSettings };
}
