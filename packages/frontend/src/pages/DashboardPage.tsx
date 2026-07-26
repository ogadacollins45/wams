import { QRCodeDisplay } from '@/components/connection/QRCodeDisplay';
import { useWhatsAppStatus } from '@/hooks/useWhatsAppStatus';
import { useChats } from '@/hooks/useChats';
import { useKeywords } from '@/hooks/useKeywords';
import { useMatches } from '@/hooks/useMatches';
import {
  MessageSquare,
  Key,
  Bell,
  Radio,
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
    <div className="space-y-8">
      {/* Hero Apple Light Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-black/[0.06] bg-white/90 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#0071E3]/[0.05] blur-3xl" />
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {isConnectedOnline ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-2xs">
                  <Radio className="h-3.5 w-3.5 text-[#34C759] animate-pulse-live" />
                  Live Monitoring • Active
                </span>
              ) : !isOnline ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600 shadow-2xs">
                  <Radio className="h-3.5 w-3.5 text-[#86868B]" />
                  Offline • No Internet
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 shadow-2xs">
                  <Radio className="h-3.5 w-3.5 text-[#FF9500]" />
                  Monitoring Standby • {status === 'qr' ? 'Awaiting QR Scan' : 'Disconnected'}
                </span>
              )}
              <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-[#0071E3]">
                Control Center
              </span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#1D1D1F] font-heading">
              WhatsApp Alert Dashboard
            </h2>
            <p className="max-w-xl text-sm text-[#86868B] leading-relaxed">
              Real-time keyword monitoring and instant mobile push notifications across your WhatsApp chats.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-semibold text-[#1D1D1F] shadow-2xs">
              System Ready
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: QR & Stats */}
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-6">
          <QRCodeDisplay
            status={status}
            qrDataUrl={qrDataUrl}
            isLoading={statusLoading}
            isOnline={isOnline}
            onStatusChange={refetch}
          />
        </div>

        <div className="grid gap-4 md:col-span-6">
          {/* Target Chats Card */}
          <div className="apple-card apple-card-hover rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 border border-blue-200/80 text-[#0071E3]">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#86868B] uppercase tracking-wider">
                    Monitored Chats
                  </p>
                  <p className="text-3xl font-extrabold font-heading text-[#1D1D1F]">
                    {monitoredCount}{' '}
                    <span className="text-xs font-normal text-[#86868B]">
                      / {chats.length} total
                    </span>
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-[#0071E3]">
                ACTIVE
              </span>
            </div>
          </div>

          {/* Keywords Card */}
          <div className="apple-card apple-card-hover rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-200/80 text-[#5E5CE6]">
                  <Key className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#86868B] uppercase tracking-wider">
                    Active Keywords
                  </p>
                  <p className="text-3xl font-extrabold font-heading text-[#1D1D1F]">
                    {keywords.length}{' '}
                    <span className="text-xs font-normal text-[#86868B]">
                      keywords
                    </span>
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-[#5E5CE6]">
                SYNCED
              </span>
            </div>
          </div>

          {/* Intercepted Matches Card */}
          <div className="apple-card apple-card-hover rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 border border-amber-200/80 text-[#FF9500]">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#86868B] uppercase tracking-wider">
                    Matched Messages
                  </p>
                  <p className="text-3xl font-extrabold font-heading text-[#1D1D1F]">
                    {matches.length}{' '}
                    <span className="text-xs font-normal text-[#86868B]">
                      alerts found
                    </span>
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-[#FF9500]">
                LOGS
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Intercept Stream */}
      <div className="apple-card rounded-3xl p-6">
        <div className="flex items-center justify-between border-b border-black/[0.06] pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200">
              <Zap className="h-4 w-4 text-[#34C759]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1D1D1F] font-heading">
                Recent Keyword Alerts
              </h3>
              <p className="text-xs text-[#86868B]">
                Recent messages that matched your keywords in real time
              </p>
            </div>
          </div>
          <Link
            to="/matches"
            className="text-xs font-semibold text-[#0071E3] hover:text-[#0A84FF] transition-colors"
          >
            VIEW ALL ({matches.length}) &rarr;
          </Link>
        </div>

        {recentMatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ShieldCheck className="h-10 w-10 text-slate-300 mb-3" />
            <p className="text-sm font-semibold text-[#1D1D1F]">
              No keyword alerts yet
            </p>
            <p className="text-xs text-[#86868B] mt-1 max-w-sm">
              Enable monitoring on your WhatsApp chats and define keywords to start receiving instant alerts.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentMatches.map((match) => (
              <div
                key={match.id}
                className="group flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-black/[0.05] bg-white/70 p-4 transition-all hover:bg-white hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#1D1D1F]">
                      {match.senderName || 'Unknown Sender'}
                    </span>
                    {match.chat.name && (
                      <span className="rounded-full bg-black/[0.04] px-2.5 py-0.5 text-xs font-medium text-[#1D1D1F]">
                        in {match.chat.name}
                      </span>
                    )}
                    <span className="font-mono text-xs text-[#86868B]">
                      • {new Date(match.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="rounded-xl border border-black/[0.05] bg-black/[0.02] px-3.5 py-2.5 font-mono text-xs text-[#1D1D1F]">
                    {match.messageBody}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 shadow-2xs">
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
