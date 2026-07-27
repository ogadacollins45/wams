import { useState, useEffect } from 'react';
import { useSettings } from '@/hooks/useSettings';
import { clearAllMatches, testMobileNotification, uploadCustomSound } from '@/api/client';
import { useSoundNotification } from '@/hooks/useSoundNotification';
import { cn } from '@/lib/utils';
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
import { Bell, ShieldAlert, RefreshCw, Trash2, Smartphone, Send, Volume2, Play, Upload, Clock, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { ThemeSwitcherCard } from '@/components/theming/ThemeSwitcherCard';

export function SettingsPage() {
  const { settings, isLoading, update } = useSettings();
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const [ntfyTopic, setNtfyTopic] = useState('');
  const [telegramBotToken, setTelegramBotToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [isTestingMobile, setIsTestingMobile] = useState(false);

  const { playSound } = useSoundNotification();
  const [isUploadingSound, setIsUploadingSound] = useState(false);
  const [uploadedSoundName, setUploadedSoundName] = useState<string>('');

  useEffect(() => {
    if (settings.customSoundFile) {
      setUploadedSoundName(String(settings.customSoundFile));
    }
  }, [settings.customSoundFile]);

  const handleSoundFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploadingSound(true);
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        try {
          const res = await uploadCustomSound(base64, file.name);
          setUploadedSoundName(res.filename);
          await update('customSoundFile', res.filename);
          await update('soundType', 'custom');
          await update('soundName', 'custom');
          toast.success(`Uploaded "${file.name}" as custom sound!`);
        } catch {
          toast.error('Failed to upload audio file');
        } finally {
          setIsUploadingSound(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      toast.error('Error reading audio file');
      setIsUploadingSound(false);
    }
  };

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

  const handleToggle = async (key: string, newValue: boolean) => {
    try {
      await update(key, newValue);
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
    <div className="space-y-8 max-w-4xl">
      {/* Header Banner - Apple Light Theme */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded-full bg-blue-50 px-3 py-0.5 text-[10px] font-bold text-[#0071E3] border border-blue-200">
              SETTINGS
            </span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#1D1D1F] font-heading">
            Settings & Preferences
          </h2>
          <p className="text-sm text-[#86868B]">
            Configure notifications, phone alerts (ntfy.sh, Telegram, WhatsApp Self-Alert), and data preferences.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <ThemeSwitcherCard />

        {/* Module 1: Mobile Phone Push Notifications Card */}
        <div className="apple-card rounded-3xl border-black/[0.06] p-6 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/[0.05] pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-50 border border-blue-200">
                  <Smartphone className="h-4 w-4 text-[#0071E3]" />
                </div>
                <h3 className="text-lg font-bold text-[#1D1D1F] font-heading">
                  Phone Push Notifications
                </h3>
              </div>
              <p className="text-xs text-[#86868B]">
                Receive instant push alerts on your iPhone or Android phone whenever a keyword is matched.
              </p>
            </div>
            <Button
              size="sm"
              onClick={handleTestMobile}
              disabled={isTestingMobile}
              className="rounded-full font-semibold bg-[#0071E3] hover:bg-[#0A84FF] text-white px-5 py-2.5 shadow-sm transition-all shrink-0"
            >
              <Send className="mr-2 h-3.5 w-3.5" />
              {isTestingMobile ? 'DISPATCHING TEST...' : 'SEND TEST ALERT TO PHONE'}
            </Button>
          </div>

          <div className="space-y-6">
            {/* 1. ntfy.sh (Recommended Free Option) */}
            <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 text-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Free Push Gateway via ntfy.sh</span>
                    <span className="text-[10px] font-bold bg-[#1ED760] text-black px-2.5 py-0.5 rounded-full shadow-2xs">
                      RECOMMENDED
                    </span>
                  </div>
                  <div className="text-xs text-zinc-300 leading-relaxed">
                    1. Install the free <strong>ntfy</strong> app on your iOS or Android device.<br />
                    2. Subscribe to any unique Topic Name below in the app.<br />
                    3. Enable this toggle to receive instant push alerts on your mobile device.
                  </div>
                </div>
                <Switch
                  checked={!!settings.ntfyEnabled}
                  onCheckedChange={(checked) =>
                    handleToggle('ntfyEnabled', checked)
                  }
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Input
                  placeholder="e.g. wamonitor-secret-12345"
                  value={ntfyTopic}
                  onChange={(e) => setNtfyTopic(e.target.value)}
                  className="max-w-xs text-sm rounded-xl bg-white border-black/[0.1] text-[#1D1D1F] focus-visible:ring-[#0071E3]"
                />
                <Button
                  size="sm"
                  onClick={handleSaveNtfy}
                  className="rounded-full font-semibold bg-[#0071E3] hover:bg-[#0A84FF] text-white px-5 shadow-2xs"
                >
                  Save Topic
                </Button>
              </div>
            </div>

            {/* 2. WhatsApp Self-Chat Alerting Option */}
            <div className="border-t border-black/[0.05] pt-5">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#1D1D1F]">WhatsApp Self-Chat Alerting</span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                      RECOMMENDED
                    </span>
                  </div>
                  <div className="text-xs text-[#86868B]">
                    Send keyword alerts directly to your own WhatsApp account ("Message Yourself" chat).
                  </div>
                </div>
                <Switch
                  checked={!!settings.waSelfAlertEnabled}
                  onCheckedChange={(checked) =>
                    handleToggle('waSelfAlertEnabled', checked)
                  }
                />
              </div>
            </div>

            {/* 3. Telegram Bot */}
            <div className="space-y-4 border-t border-black/[0.05] pt-5">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-[#1D1D1F]">Telegram Bot Notifications</div>
                  <div className="text-xs text-[#86868B]">
                    Receive instant push alerts inside Telegram via your custom Telegram bot.
                  </div>
                </div>
                <Switch
                  checked={!!settings.telegramEnabled}
                  onCheckedChange={(checked) =>
                    handleToggle('telegramEnabled', checked)
                  }
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 pt-2">
                <div>
                  <label className="text-xs font-semibold text-[#86868B] block mb-1">Telegram Bot Token</label>
                  <Input
                    placeholder="e.g. 123456789:ABCdefGHI..."
                    value={telegramBotToken}
                    onChange={(e) => setTelegramBotToken(e.target.value)}
                    className="rounded-xl border-black/[0.08] bg-white text-xs font-mono text-[#1D1D1F]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#86868B] block mb-1">Telegram Chat ID</label>
                  <Input
                    placeholder="e.g. 987654321"
                    value={telegramChatId}
                    onChange={(e) => setTelegramChatId(e.target.value)}
                    className="rounded-xl border-black/[0.08] bg-white text-xs font-mono text-[#1D1D1F]"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSaveTelegram}
                  className="rounded-full font-semibold border-black/[0.08] bg-white hover:bg-black/[0.04] text-[#1D1D1F] px-4 shadow-2xs"
                >
                  Save Telegram
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Module 2: Desktop & Sound Alerts */}
        <div className="apple-card rounded-3xl border-black/[0.06] p-6 space-y-6 shadow-sm">
          <div className="border-b border-black/[0.05] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-50 border border-amber-200">
                <Bell className="h-4 w-4 text-[#FF9500]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1D1D1F] font-heading">
                  Desktop & Sound Alerts
                </h3>
                <p className="text-xs text-[#86868B]">
                  Control desktop popup notifications and sound effects when keywords are matched.
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-[#1D1D1F]">Desktop System Notifications</div>
                <div className="text-xs text-[#86868B]">
                  Show desktop popup notifications when a keyword matches.
                </div>
              </div>
              <Switch
                checked={!!settings.desktopNotifications}
                onCheckedChange={(checked) =>
                  handleToggle('desktopNotifications', checked)
                }
              />
            </div>
            <div className="border-t border-black/[0.05] pt-4 space-y-5">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-[#1D1D1F] flex items-center gap-2">
                    <span>Audio Chime Alerts</span>
                    <Volume2 className="h-4 w-4 text-[#0071E3]" />
                  </div>
                  <div className="text-xs text-[#86868B]">
                    Play a distinct audio chime notification when a keyword matches.
                  </div>
                </div>
                <Switch
                  checked={!!settings.notificationSound}
                  onCheckedChange={(checked) =>
                    handleToggle('notificationSound', checked)
                  }
                />
              </div>

              {settings.notificationSound && (
                <div className="rounded-2xl border border-black/[0.06] bg-black/[0.02] p-4 space-y-4">
                  {/* 1. Source Selector Tabs */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        update('soundType', 'default');
                        if (settings.soundName === 'custom') update('soundName', 'bell');
                      }}
                      className={cn(
                        'flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all border',
                        settings.soundType !== 'custom'
                          ? 'bg-white border-black/10 text-[#0071E3] shadow-xs'
                          : 'border-transparent text-[#86868B] hover:text-[#1D1D1F]'
                      )}
                    >
                      Built-in Apple Chimes
                    </button>
                    <button
                      type="button"
                      onClick={() => update('soundType', 'custom')}
                      className={cn(
                        'flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all border',
                        settings.soundType === 'custom'
                          ? 'bg-white border-black/10 text-[#0071E3] shadow-xs'
                          : 'border-transparent text-[#86868B] hover:text-[#1D1D1F]'
                      )}
                    >
                      Custom Audio File (Storage)
                    </button>
                  </div>

                  {/* 2A. Built-in Chimes Selection */}
                  {settings.soundType !== 'custom' ? (
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-[#86868B] block">Select Chime Sound</label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {[
                          { id: 'bell', label: 'Bell', desc: 'Classic 2-tone' },
                          { id: 'pulse', label: 'Pulse', desc: 'Watch Tap' },
                          { id: 'radar', label: 'Radar', desc: 'iOS Urgent' },
                          { id: 'synth', label: 'Synth', desc: 'Marimba Chord' },
                          { id: 'glass', label: 'Glass', desc: 'Resonance Ping' },
                        ].map((chime) => {
                          const isSelected = (settings.soundName || 'bell') === chime.id;
                          return (
                            <button
                              key={chime.id}
                              type="button"
                              onClick={() => {
                                update('soundName', chime.id);
                                playSound(chime.id, Number(settings.soundDurationSec ?? 3), 'default');
                              }}
                              className={cn(
                                'flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all',
                                isSelected
                                  ? 'bg-white border-[#0071E3] text-[#0071E3] shadow-xs ring-1 ring-[#0071E3]/20'
                                  : 'bg-white/60 border-black/[0.06] text-[#1D1D1F] hover:bg-white'
                              )}
                            >
                              <div className="flex items-center gap-1">
                                <span className="text-xs font-bold">{chime.label}</span>
                                {isSelected && <Check className="h-3 w-3 text-[#0071E3]" />}
                              </div>
                              <span className="text-[10px] text-[#86868B]">{chime.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* 2B. Custom Audio Upload */
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-[#86868B] block">Custom Audio File from Storage</label>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 px-3 py-2 rounded-xl bg-white border border-black/[0.08] text-xs font-medium text-[#1D1D1F] truncate">
                          {uploadedSoundName || 'No custom audio uploaded yet'}
                        </div>
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0071E3] hover:bg-[#0A84FF] text-white transition-colors shadow-2xs">
                          <Upload className="h-3.5 w-3.5" />
                          <span>{isUploadingSound ? 'Uploading...' : 'Upload File'}</span>
                          <input
                            type="file"
                            accept="audio/*,.mp3,.wav,.ogg,.m4a"
                            onChange={handleSoundFileUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <p className="text-[11px] text-[#86868B]">
                        Supported formats: .mp3, .wav, .ogg, .m4a (saved to storage)
                      </p>
                    </div>
                  )}

                  {/* 3. Duration Selector & Preview Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-black/[0.06]">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#86868B]" />
                      <span className="text-xs font-semibold text-[#1D1D1F]">Playback Duration:</span>
                      <div className="flex items-center gap-1">
                        {[
                          { sec: 1, label: '1s' },
                          { sec: 2, label: '2s' },
                          { sec: 3, label: '3s' },
                          { sec: 5, label: '5s' },
                          { sec: 10, label: '10s' },
                          { sec: 0, label: 'Full' },
                        ].map((d) => {
                          const isSel = Number(settings.soundDurationSec ?? 3) === d.sec;
                          return (
                            <button
                              key={d.sec}
                              type="button"
                              onClick={() => update('soundDurationSec', d.sec)}
                              className={cn(
                                'px-2 py-1 rounded-lg text-xs font-bold transition-all',
                                isSel
                                  ? 'bg-[#1D1D1F] text-white shadow-xs'
                                  : 'bg-black/5 text-[#86868B] hover:text-[#1D1D1F]'
                              )}
                            >
                              {d.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        playSound(
                          settings.soundName || 'bell',
                          Number(settings.soundDurationSec ?? 3),
                          settings.soundType || 'default'
                        )
                      }
                      className="rounded-full font-bold bg-[#0071E3] hover:bg-[#0077ED] text-white px-4 shadow-xs flex items-center gap-1.5"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Test Sound Preview</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Module 3: Connection Settings */}
        <div className="apple-card rounded-3xl border-black/[0.06] p-6 space-y-6 shadow-sm">
          <div className="border-b border-black/[0.05] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200">
                <RefreshCw className="h-4 w-4 text-[#34C759]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1D1D1F] font-heading">
                  Connection Settings
                </h3>
                <p className="text-xs text-[#86868B]">
                  Manage automatic reconnection if your WhatsApp connection drops.
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-[#1D1D1F]">Auto-Reconnect Socket</div>
              <div className="text-xs text-[#86868B]">
                Automatically attempt connection recovery if WhatsApp disconnects.
              </div>
            </div>
            <Switch
              checked={!!settings.autoReconnect}
              onCheckedChange={(checked) =>
                handleToggle('autoReconnect', checked)
              }
            />
          </div>
        </div>

        {/* Module 4: Storage & History */}
        <div className="apple-card rounded-3xl border border-red-200 bg-red-50/20 p-6 space-y-4 shadow-sm">
          <div className="border-b border-red-200/50 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-red-50 border border-red-200">
                <Trash2 className="h-4 w-4 text-[#FF3B30]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#FF3B30] font-heading">
                  Storage & History
                </h3>
                <p className="text-xs text-[#86868B]">
                  Manage archived alerts and clean up database history.
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-[#1D1D1F]">Clear All Alert History</div>
              <div className="text-xs text-[#86868B]">
                Permanently delete all stored keyword match alerts from the database.
              </div>
            </div>
            <Button
              onClick={() => setIsClearModalOpen(true)}
              className="rounded-full bg-red-600 hover:bg-red-500 text-white font-semibold px-5 shadow-xs"
            >
              Clear History
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={isClearModalOpen} onOpenChange={setIsClearModalOpen}>
        <DialogContent className="sm:max-w-[440px] rounded-3xl bg-white border border-black/[0.1] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600 font-heading text-xl font-bold">
              <ShieldAlert className="h-5 w-5" />
              Clear All Alert History?
            </DialogTitle>
            <DialogDescription className="text-[#86868B] text-xs">
              This action cannot be undone. All matched keyword alerts in your history will be permanently deleted from the database.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsClearModalOpen(false)}
              disabled={isClearing}
              className="rounded-full font-semibold border-black/[0.08] bg-white hover:bg-black/[0.04] text-[#1D1D1F] px-5"
            >
              Cancel
            </Button>
            <Button
              onClick={handleClearHistory}
              disabled={isClearing}
              className="rounded-full bg-red-600 hover:bg-red-500 text-white font-semibold px-5 shadow-xs"
            >
              {isClearing ? 'Clearing...' : 'Yes, Clear History'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
