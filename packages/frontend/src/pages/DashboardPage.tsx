import { QRCodeDisplay } from '@/components/connection/QRCodeDisplay';
import { useWhatsAppStatus } from '@/hooks/useWhatsAppStatus';
import { useChats } from '@/hooks/useChats';
import { useKeywords } from '@/hooks/useKeywords';
import { useMatches } from '@/hooks/useMatches';
import {
  MessageSquare,
  Key,
  Bell,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export function DashboardPage() {
  const { status, qrDataUrl, isLoading: statusLoading, isOnline, refetch } = useWhatsAppStatus();
  const { chats } = useChats();
  const { keywords } = useKeywords();
  const { matches } = useMatches();
  const { theme } = useTheme();

  const isSpotify = theme === 'spotify';

  const monitoredCount = chats.filter((c) => c.isMonitored).length;
  const recentMatches = matches.slice(0, 5);

  const isConnectedOnline = isOnline && status === 'connected';

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* --- Header --- */}
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5',
          isSpotify ? 'border-white/[0.08]' : 'border-zinc-200/80'
        )}
      >
        <div>
          <h1
            className={cn(
              'text-2xl font-semibold tracking-tight font-heading',
              isSpotify ? 'text-white' : 'text-zinc-900'
            )}
          >
            Dashboard
          </h1>
          <p
            className={cn(
              'text-xs mt-1',
              isSpotify ? 'text-[#B3B3B3]' : 'text-zinc-500'
            )}
          >
            System overview and real-time WhatsApp alert monitoring.
          </p>
        </div>

        {/* Connection badge */}
        <div className="flex items-center gap-2">
          {isConnectedOnline ? (
            <span
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold border',
                isSpotify
                  ? 'bg-[#1ED760]/10 border-[#1ED760]/30 text-[#1ED760]'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              )}
            >
              <span
                className={cn(
                  'h-2 w-2 rounded-full animate-pulse',
                  isSpotify ? 'bg-[#1ED760]' : 'bg-emerald-500'
                )}
              />
              Connected
            </span>
          ) : !isOnline ? (
            <span
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium border',
                isSpotify
                  ? 'bg-[#242424] border-white/[0.08] text-[#7A7A7A]'
                  : 'bg-zinc-100 border-zinc-300 text-zinc-600'
              )}
            >
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  isSpotify ? 'bg-[#7A7A7A]' : 'bg-zinc-400'
                )}
              />
              Offline
            </span>
          ) : (
            <span
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium border',
                isSpotify
                  ? 'bg-amber-950/40 border-amber-500/30 text-amber-400'
                  : 'bg-amber-50 border-amber-200 text-amber-700'
              )}
            >
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              {status === 'qr' ? 'Awaiting QR Scan' : 'Standby'}
            </span>
          )}
        </div>
      </div>

      {/* --- Main Content Grid --- */}
      <div className="grid gap-6 md:grid-cols-12">
        {/* QR Code / Connection Box */}
        <div className="md:col-span-6">
          <QRCodeDisplay
            status={status}
            qrDataUrl={qrDataUrl}
            isLoading={statusLoading}
            isOnline={isOnline}
            onStatusChange={refetch}
          />
        </div>

        {/* Structured Metric Cards */}
        <div className="grid gap-4 md:col-span-6">
          {/* Monitored Chats Card */}
          <div
            className={cn(
              'rounded-lg border p-5 shadow-xs transition-colors duration-200',
              isSpotify
                ? 'bg-[#181818] border-white/[0.06] hover:bg-[#242424] hover:border-white/20 text-white'
                : 'bg-white border-zinc-200 hover:border-zinc-300 text-zinc-900'
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-md border',
                    isSpotify
                      ? 'bg-[#242424] border-white/[0.08] text-[#1ED760]'
                      : 'bg-blue-50 border-blue-200/80 text-[#0078D4]'
                  )}
                >
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <p
                    className={cn(
                      'text-[11px] font-semibold uppercase tracking-wider',
                      isSpotify ? 'text-[#B3B3B3]' : 'text-zinc-500'
                    )}
                  >
                    Monitored Chats
                  </p>
                  <p className="text-2xl font-bold font-heading mt-0.5">
                    {monitoredCount}{' '}
                    <span
                      className={cn(
                        'text-xs font-normal',
                        isSpotify ? 'text-[#7A7A7A]' : 'text-zinc-500'
                      )}
                    >
                      / {chats.length} total
                    </span>
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  'rounded-md px-2.5 py-1 text-[11px] font-semibold border',
                  isSpotify
                    ? 'bg-[#242424] border-white/[0.08] text-[#1ED760]'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                )}
              >
                Active
              </span>
            </div>
          </div>

          {/* Active Keywords Card */}
          <div
            className={cn(
              'rounded-lg border p-5 shadow-xs transition-colors duration-200',
              isSpotify
                ? 'bg-[#181818] border-white/[0.06] hover:bg-[#242424] hover:border-white/20 text-white'
                : 'bg-white border-zinc-200 hover:border-zinc-300 text-zinc-900'
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-md border',
                    isSpotify
                      ? 'bg-[#242424] border-white/[0.08] text-[#1ED760]'
                      : 'bg-indigo-50 border-indigo-200/80 text-indigo-600'
                  )}
                >
                  <Key className="h-5 w-5" />
                </div>
                <div>
                  <p
                    className={cn(
                      'text-[11px] font-semibold uppercase tracking-wider',
                      isSpotify ? 'text-[#B3B3B3]' : 'text-zinc-500'
                    )}
                  >
                    Active Keywords
                  </p>
                  <p className="text-2xl font-bold font-heading mt-0.5">
                    {keywords.length}{' '}
                    <span
                      className={cn(
                        'text-xs font-normal',
                        isSpotify ? 'text-[#7A7A7A]' : 'text-zinc-500'
                      )}
                    >
                      rules
                    </span>
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  'rounded-md px-2.5 py-1 text-[11px] font-semibold border',
                  isSpotify
                    ? 'bg-[#242424] border-white/[0.08] text-[#1ED760]'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                )}
              >
                Synced
              </span>
            </div>
          </div>

          {/* Matched Messages Card */}
          <div
            className={cn(
              'rounded-lg border p-5 shadow-xs transition-colors duration-200',
              isSpotify
                ? 'bg-[#181818] border-white/[0.06] hover:bg-[#242424] hover:border-white/20 text-white'
                : 'bg-white border-zinc-200 hover:border-zinc-300 text-zinc-900'
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-md border',
                    isSpotify
                      ? 'bg-[#242424] border-white/[0.08] text-[#1ED760]'
                      : 'bg-amber-50 border-amber-200/80 text-amber-600'
                  )}
                >
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <p
                    className={cn(
                      'text-[11px] font-semibold uppercase tracking-wider',
                      isSpotify ? 'text-[#B3B3B3]' : 'text-zinc-500'
                    )}
                  >
                    Matched Messages
                  </p>
                  <p className="text-2xl font-bold font-heading mt-0.5">
                    {matches.length}{' '}
                    <span
                      className={cn(
                        'text-xs font-normal',
                        isSpotify ? 'text-[#7A7A7A]' : 'text-zinc-500'
                      )}
                    >
                      alerts
                    </span>
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  'rounded-md px-2.5 py-1 text-[11px] font-semibold border',
                  isSpotify
                    ? 'bg-[#242424] border-white/[0.08] text-[#1ED760]'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                )}
              >
                Logs
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* --- Recent Alerts Box --- */}
      <div
        className={cn(
          'rounded-lg border p-6 shadow-xs transition-colors duration-200',
          isSpotify
            ? 'bg-[#181818] border-white/[0.06] text-white'
            : 'bg-white border-zinc-200 text-zinc-900'
        )}
      >
        <div
          className={cn(
            'flex items-center justify-between border-b pb-4 mb-4',
            isSpotify ? 'border-white/[0.06]' : 'border-zinc-200/80'
          )}
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-md border',
                isSpotify
                  ? 'bg-[#242424] border-white/[0.08] text-[#1ED760]'
                  : 'bg-zinc-100 border-zinc-200 text-emerald-600'
              )}
            >
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold font-heading">
                Recent Keyword Alerts
              </h3>
              <p
                className={cn(
                  'text-xs',
                  isSpotify ? 'text-[#B3B3B3]' : 'text-zinc-500'
                )}
              >
                Messages matching your keyword rules
              </p>
            </div>
          </div>
          <Link
            to="/matches"
            className={cn(
              'text-xs font-medium hover:underline',
              isSpotify ? 'text-[#1ED760]' : 'text-[#0078D4]'
            )}
          >
            View All ({matches.length})
          </Link>
        </div>

        {recentMatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <ShieldCheck
              className={cn(
                'h-9 w-9 mb-2.5',
                isSpotify ? 'text-[#7A7A7A]' : 'text-zinc-300'
              )}
            />
            <p className="text-sm font-medium">
              No keyword alerts yet
            </p>
            <p
              className={cn(
                'text-xs mt-1 max-w-sm',
                isSpotify ? 'text-[#B3B3B3]' : 'text-zinc-500'
              )}
            >
              Enable monitoring on your WhatsApp chats and define keywords to start receiving alerts.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentMatches.map((match) => (
              <div
                key={match.id}
                className={cn(
                  'group flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-md border p-4 transition-colors',
                  isSpotify
                    ? 'border-white/[0.05] bg-[#242424]/40 hover:bg-[#242424] hover:border-white/15'
                    : 'border-zinc-200 bg-zinc-50/50 hover:bg-white hover:border-zinc-300'
                )}
              >
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">
                      {match.senderName || 'Unknown Sender'}
                    </span>
                    {match.chat.name && (
                      <span
                        className={cn(
                          'rounded-md px-2 py-0.5 text-xs font-medium',
                          isSpotify
                            ? 'bg-[#181818] text-[#B3B3B3]'
                            : 'bg-zinc-200/70 text-zinc-800'
                        )}
                      >
                        in {match.chat.name}
                      </span>
                    )}
                    <span
                      className={cn(
                        'font-mono text-xs',
                        isSpotify ? 'text-[#7A7A7A]' : 'text-zinc-500'
                      )}
                    >
                      • {new Date(match.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div
                    className={cn(
                      'rounded-md border px-3 py-2 font-mono text-xs',
                      isSpotify
                        ? 'border-white/[0.06] bg-[#181818] text-[#FFFFFF]'
                        : 'border-zinc-200/80 bg-white text-zinc-800'
                    )}
                  >
                    {match.messageBody}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={cn(
                      'rounded-md px-2.5 py-1 text-xs font-semibold border',
                      isSpotify
                        ? 'bg-[#1ED760]/15 border-[#1ED760]/30 text-[#1ED760]'
                        : 'bg-amber-50 border-amber-200 text-amber-800'
                    )}
                  >
                    KEYWORD: {match.keyword.text}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
