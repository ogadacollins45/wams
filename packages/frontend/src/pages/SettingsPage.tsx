import { useState, useEffect } from 'react';
import { useSettings } from '@/hooks/useSettings';
import { clearAllMatches, testMobileNotification } from '@/api/client';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Bell, ShieldAlert, RefreshCw, Trash2, Smartphone, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export function SettingsPage() {
  const { settings, isLoading, update } = useSettings();
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const [ntfyTopic, setNtfyTopic] = useState('');
  const [telegramBotToken, setTelegramBotToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [isTestingMobile, setIsTestingMobile] = useState(false);

  useEffect(() => {
    if (settings.ntfyTopic !== undefined) setNtfyTopic(String(settings.ntfyTopic || ''));
    if (settings.telegramBotToken !== undefined) setTelegramBotToken(String(settings.telegramBotToken || ''));
    if (settings.telegramChatId !== undefined) setTelegramChatId(String(settings.telegramChatId || ''));
  }, [settings]);

  const handleSaveNtfy = async () => {
    try {
      await update('ntfyTopic', ntfyTopic.trim());
      await update('ntfyEnabled', true);
      toast.success('ntfy.sh topic saved & enabled!');
    } catch {
      toast.error('Failed to save ntfy topic');
    }
  };

  const handleSaveTelegram = async () => {
    try {
      await update('telegramBotToken', telegramBotToken.trim());
      await update('telegramChatId', telegramChatId.trim());
      await update('telegramEnabled', true);
      toast.success('Telegram Bot settings saved & enabled!');
    } catch {
      toast.error('Failed to save Telegram settings');
    }
  };

  const handleTestMobile = async () => {
    try {
      setIsTestingMobile(true);
      const res = await testMobileNotification();
      toast.success(res.message || 'Test notification sent to mobile!');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || err.message || 'Failed to send test notification');
    } finally {
      setIsTestingMobile(false);
    }
  };

  const handleToggle = async (key: string, currentValue: boolean) => {
    try {
      await update(key, !currentValue);
      toast.success('Setting updated');
    } catch {
      toast.error('Failed to update setting');
    }
  };

  const handleClearHistory = async () => {
    try {
      setIsClearing(true);
      const res = await clearAllMatches();
      toast.success(`Cleared ${res.count} matched messages`);
      setIsClearModalOpen(false);
    } catch {
      toast.error('Failed to clear match history');
    } finally {
      setIsClearing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        Loading settings…
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Configure notification preferences, monitoring behavior, and storage.
        </p>
      </div>

      <div className="grid gap-6">
        {/* Notifications Card */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="h-4 w-4 text-emerald-500" />
              Notifications
            </CardTitle>
            <CardDescription>
              Control how WhatsApp Monitor alerts you when keywords match incoming messages.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium">Desktop Notifications</div>
                <div className="text-xs text-muted-foreground">
                  Show system toast alerts when a keyword rule triggers.
                </div>
              </div>
              <Switch
                checked={!!settings.desktopNotifications}
                onCheckedChange={() =>
                  handleToggle('desktopNotifications', !!settings.desktopNotifications)
                }
              />
            </div>

            <div className="flex items-center justify-between border-t border-border/40 pt-4">
              <div className="space-y-0.5">
                <div className="text-sm font-medium">Sound Alerts</div>
                <div className="text-xs text-muted-foreground">
                  Play an audio notification chime on keyword matches.
                </div>
              </div>
              <Switch
                checked={!!settings.notificationSound}
                onCheckedChange={() =>
                  handleToggle('notificationSound', !!settings.notificationSound)
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Mobile Phone Notifications Card */}
        <Card className="border-border/50 border-emerald-500/30">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-base text-emerald-500">
                  <Smartphone className="h-4 w-4" />
                  Mobile Phone Push Notifications
                </CardTitle>
                <CardDescription>
                  Receive instant alerts on your iOS or Android phone whenever a keyword match is detected.
                </CardDescription>
              </div>
              <Button
                size="sm"
                onClick={handleTestMobile}
                disabled={isTestingMobile}
                className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                {isTestingMobile ? 'Sending…' : 'Send Test Alert to Phone'}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 1. ntfy.sh (Recommended Free Option) */}
            <div className="space-y-3 rounded-lg border border-border/50 bg-accent/20 p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium flex items-center gap-2">
                    Free Push App via ntfy.sh
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-500 px-2 py-0.5 rounded-full font-semibold">
                      RECOMMENDED
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    1. Install the free <strong>ntfy</strong> app on your iOS or Android phone.<br />
                    2. Subscribe to any unique Topic Name below in the app (e.g. wamonitor-mysecret123).<br />
                    3. Enable this toggle to receive instant push alerts on your phone.
                  </div>
                </div>
                <Switch
                  checked={!!settings.ntfyEnabled}
                  onCheckedChange={() =>
                    handleToggle('ntfyEnabled', !!settings.ntfyEnabled)
                  }
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Input
                  placeholder="e.g. wamonitor-secret-12345"
                  value={ntfyTopic}
                  onChange={(e) => setNtfyTopic(e.target.value)}
                  className="max-w-xs text-sm"
                />
                <Button size="sm" variant="outline" onClick={handleSaveNtfy}>
                  Save Topic
                </Button>
              </div>
            </div>

            {/* 2. WhatsApp Self-Alert */}
            <div className="flex items-center justify-between border-t border-border/40 pt-4">
              <div className="space-y-0.5">
                <div className="text-sm font-medium">WhatsApp Self-Alert ("Message Yourself")</div>
                <div className="text-xs text-muted-foreground">
                  Send a WhatsApp message directly to your own phone number whenever a keyword matches.
                </div>
              </div>
              <Switch
                checked={!!settings.waSelfAlertEnabled}
                onCheckedChange={() =>
                  handleToggle('waSelfAlertEnabled', !!settings.waSelfAlertEnabled)
                }
              />
            </div>

            {/* 3. Telegram Bot */}
            <div className="space-y-3 border-t border-border/40 pt-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium">Telegram Bot Alerts</div>
                  <div className="text-xs text-muted-foreground">
                    Receive instant alerts in a Telegram chat from your own bot.
                  </div>
                </div>
                <Switch
                  checked={!!settings.telegramEnabled}
                  onCheckedChange={() =>
                    handleToggle('telegramEnabled', !!settings.telegramEnabled)
                  }
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Input
                  placeholder="Telegram Bot Token (from @BotFather)"
                  value={telegramBotToken}
                  onChange={(e) => setTelegramBotToken(e.target.value)}
                  className="max-w-xs text-sm"
                />
                <Input
                  placeholder="Telegram Chat ID"
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  className="max-w-xs text-sm"
                />
                <Button size="sm" variant="outline" onClick={handleSaveTelegram}>
                  Save Telegram
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Connection & Monitoring Card */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <RefreshCw className="h-4 w-4 text-emerald-500" />
              Connection & Monitoring
            </CardTitle>
            <CardDescription>
              Manage automatic connection behavior and status checks.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium">Auto-Reconnect</div>
                <div className="text-xs text-muted-foreground">
                  Automatically reconnect to WhatsApp if the session drops or restarts.
                </div>
              </div>
              <Switch
                checked={!!settings.autoReconnect}
                onCheckedChange={() =>
                  handleToggle('autoReconnect', !!settings.autoReconnect)
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Data & Storage Card */}
        <Card className="border-border/50 border-red-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-red-500">
              <Trash2 className="h-4 w-4" />
              Data & Storage
            </CardTitle>
            <CardDescription>
              Manage archived match records and database storage.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-medium">Clear Match History</div>
                <div className="text-xs text-muted-foreground">
                  Permanently delete all stored keyword match alerts from the database.
                </div>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setIsClearModalOpen(true)}
              >
                Clear History
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isClearModalOpen} onOpenChange={setIsClearModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-500">
              <ShieldAlert className="h-5 w-5" />
              Clear All Match History?
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. All matched keyword alerts in your history will be permanently deleted from the database.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setIsClearModalOpen(false)}
              disabled={isClearing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleClearHistory}
              disabled={isClearing}
            >
              {isClearing ? 'Clearing…' : 'Yes, clear all history'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
