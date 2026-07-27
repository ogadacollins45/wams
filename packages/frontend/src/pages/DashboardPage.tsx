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

export function DashboardPage() {
  const { status, qrDataUrl, isLoading: statusLoading, isOnline, refetch } = useWhatsAppStatus();
  const { chats } = useChats();
  const { keywords } = useKeywords();
  const { matches } = useMatches();

  const monitoredCount = chats.filter((c) => c.isMonitored).length;
  const recentMatches = matches.slice(0, 5);

  const isConnectedOnline = isOnline && status === 'connected';

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* --- Minimal Windows Settings-Style Header --- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/80 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 font-heading">
            Dashboard
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            System overview and real-time WhatsApp alert monitoring.
          </p>
        </div>

        {/* Minimal connection badge */}
        <div className="flex items-center gap-2">
          {isConnectedOnline ? (
            <span className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Connected
            </span>
          ) : !isOnline ? (
            <span className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-600">
              <span className="h-2 w-2 rounded-full bg-zinc-400" />
              Offline
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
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

        {/* Structured Windows Settings-Style Metric Cards */}
        <div className="grid gap-4 md:col-span-6">
          {/* Monitored Chats Card */}
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-xs transition-colors hover:border-zinc-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-50 border border-blue-200/80 text-[#0078D4]">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                    Monitored Chats
                  </p>
                  <p className="text-2xl font-bold font-heading text-zinc-900 mt-0.5">
                    {monitoredCount}{' '}
                    <span className="text-xs font-normal text-zinc-500">
                      / {chats.length} total
                    </span>
                  </p>
                </div>
              </div>
              <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-zinc-700">
                Active
              </span>
            </div>
          </div>

          {/* Active Keywords Card */}
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-xs transition-colors hover:border-zinc-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-50 border border-indigo-200/80 text-indigo-600">
                  <Key className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                    Active Keywords
                  </p>
                  <p className="text-2xl font-bold font-heading text-zinc-900 mt-0.5">
                    {keywords.length}{' '}
                    <span className="text-xs font-normal text-zinc-500">
                      rules
                    </span>
                  </p>
                </div>
              </div>
              <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-zinc-700">
                Synced
              </span>
            </div>
          </div>

          {/* Matched Messages Card */}
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-xs transition-colors hover:border-zinc-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-amber-50 border border-amber-200/80 text-amber-600">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                    Matched Messages
                  </p>
                  <p className="text-2xl font-bold font-heading text-zinc-900 mt-0.5">
                    {matches.length}{' '}
                    <span className="text-xs font-normal text-zinc-500">
                      alerts
                    </span>
                  </p>
                </div>
              </div>
              <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-zinc-700">
                Logs
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* --- Windows Settings-Style Recent Alerts Box --- */}
      <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-zinc-200/80 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-100 border border-zinc-200">
              <Zap className="h-4 w-4 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 font-heading">
                Recent Keyword Alerts
              </h3>
              <p className="text-xs text-zinc-500">
                Messages matching your keyword rules
              </p>
            </div>
          </div>
          <Link
            to="/matches"
            className="text-xs font-medium text-[#0078D4] hover:underline"
          >
            View All ({matches.length})
          </Link>
        </div>

        {recentMatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <ShieldCheck className="h-9 w-9 text-zinc-300 mb-2.5" />
            <p className="text-sm font-medium text-zinc-800">
              No keyword alerts yet
            </p>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm">
              Enable monitoring on your WhatsApp chats and define keywords to start receiving alerts.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentMatches.map((match) => (
              <div
                key={match.id}
                className="group flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-md border border-zinc-200 bg-zinc-50/50 p-4 transition-colors hover:bg-white hover:border-zinc-300"
              >
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-900">
                      {match.senderName || 'Unknown Sender'}
                    </span>
                    {match.chat.name && (
                      <span className="rounded-md bg-zinc-200/70 px-2 py-0.5 text-xs font-medium text-zinc-800">
                        in {match.chat.name}
                      </span>
                    )}
                    <span className="font-mono text-xs text-zinc-500">
                      • {new Date(match.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="rounded-md border border-zinc-200/80 bg-white px-3 py-2 font-mono text-xs text-zinc-800">
                    {match.messageBody}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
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
