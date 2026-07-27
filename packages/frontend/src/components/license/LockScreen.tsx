import { Lock, PauseCircle, PhoneCall, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import type { DeviceInfo } from './LicenseGuard';

interface LockScreenProps {
  message?: string;
  suspended?: boolean;
  deviceInfo?: DeviceInfo;
}

const ADMIN_WHATSAPP = '254701430850';

function buildWhatsAppMessage(suspended: boolean, info: DeviceInfo): string {
  const status = suspended ? 'SUSPENDED' : 'REVOKED';
  const lines = [
    `Hi, I need help with my WAMS app (license ${status}).`,
    ``,
    `Device ID : ${info.deviceId ?? 'unknown'}`,
    `Hostname  : ${info.hostname ?? 'unknown'}`,
    `OS        : ${info.osPlatform ?? ''} ${info.osVersion ?? ''}`.trim(),
    `App ver.  : ${info.appVersion ?? 'unknown'}`,
  ];
  return lines.join('\n');
}

export function LockScreen({ message, suspended = false, deviceInfo = {} }: LockScreenProps) {
  const [copied, setCopied] = useState(false);

  const title       = suspended ? 'Access Suspended' : 'Access Revoked';
  const glowColor   = suspended ? 'rgba(234,179,8,0.1)' : 'rgba(220,38,38,0.1)';
  const borderColor = suspended ? 'border-yellow-900/30' : 'border-red-900/30';
  const bgColor     = suspended ? 'bg-yellow-950/20'    : 'bg-red-950/20';
  const iconColor   = suspended ? 'text-yellow-500'     : 'text-red-500';
  const iconBg      = suspended ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-red-500/10 border-red-500/20';
  const labelColor  = suspended ? 'text-yellow-400/80'  : 'text-red-400/80';

  const defaultMessage = suspended
    ? 'This application has been temporarily suspended by the administrator.'
    : 'This application has been permanently disabled by the administrator.';

  const waMessage    = buildWhatsAppMessage(suspended, deviceInfo);
  const waHref       = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(waMessage)}`;
  const hasDeviceId  = !!deviceInfo.deviceId;

  function copyDeviceId() {
    if (!deviceInfo.deviceId) return;
    navigator.clipboard.writeText(deviceInfo.deviceId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#09090b] px-6 select-none overflow-y-auto py-10">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full blur-3xl"
          style={{ background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)` }}
        />
      </div>

      <div className="z-10 flex flex-col items-center w-full max-w-md text-center space-y-6 animate-in fade-in zoom-in duration-700">

        {/* Logo */}
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-white/5 bg-zinc-900/50 p-4">
          <img src="/WAMSlogo.png" alt="WAMS Logo" className="h-full w-full object-contain grayscale opacity-60" />
          <div className={`absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md ${iconBg} ${iconColor}`}>
            {suspended ? <PauseCircle className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          </div>
        </div>

        {/* Title + message */}
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white uppercase">{title}</h1>
          <p className="text-sm leading-relaxed text-zinc-400">{message || defaultMessage}</p>
        </div>

        {/* ── Device info card ── */}
        <div className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 text-left backdrop-blur-sm space-y-3">
          <p className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase mb-1">Device Information</p>

          {/* Device ID row with copy button */}
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wide mb-0.5">Device ID</p>
              <p className="font-mono text-xs text-white truncate">
                {deviceInfo.deviceId ?? <span className="text-zinc-600 italic">not available</span>}
              </p>
            </div>
            {hasDeviceId && (
              <button
                onClick={copyDeviceId}
                title="Copy device ID"
                className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 transition-colors text-zinc-400 hover:text-white"
              >
                {copied
                  ? <Check className="h-3.5 w-3.5 text-emerald-400" />
                  : <Copy className="h-3.5 w-3.5" />
                }
                <span className="text-[11px] font-mono">{copied ? 'Copied' : 'Copy'}</span>
              </button>
            )}
          </div>

          {/* Two-column detail grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-1 border-t border-zinc-800">
            {[
              { label: 'Hostname',  value: deviceInfo.hostname },
              { label: 'Platform',  value: deviceInfo.osPlatform },
              { label: 'OS Version',value: deviceInfo.osVersion },
              { label: 'App Ver.',  value: deviceInfo.appVersion },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wide">{label}</p>
                <p className="text-xs text-zinc-300 font-mono truncate">{value ?? <span className="text-zinc-600 italic">—</span>}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Contact card ── */}
        <div className={`w-full rounded-2xl border p-4 backdrop-blur-sm ${borderColor} ${bgColor}`}>
          <div className="flex flex-col items-center gap-3">
            <p className={`text-[10px] font-mono tracking-widest uppercase ${labelColor}`}>Contact Administrator</p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors border border-zinc-800"
            >
              <PhoneCall className="h-4 w-4 text-emerald-500" />
              <span>WhatsApp Admin</span>
            </a>
            <p className="text-[10px] text-zinc-600">Device details are pre-filled in the message</p>
          </div>
        </div>

      </div>
    </div>
  );
}
