import { cn } from '@/lib/utils';

interface StatusIndicatorProps {
  status: 'disconnected' | 'connecting' | 'qr' | 'connected';
  isOnline?: boolean;
  showLabel?: boolean;
  className?: string;
}

const statusConfig: Record<string, { color: string; badge: string; pulse: boolean; label: string }> = {
  connected: {
    color: 'bg-[#34C759]',
    badge: 'bg-emerald-50 border border-emerald-200/80 text-emerald-700',
    pulse: true,
    label: 'Connected',
  },
  qr: {
    color: 'bg-[#FF9500]',
    badge: 'bg-amber-50 border border-amber-200/80 text-amber-700',
    pulse: true,
    label: 'Awaiting QR Scan',
  },
  connecting: {
    color: 'bg-[#FF9500]',
    badge: 'bg-amber-50 border border-amber-200/80 text-amber-700',
    pulse: true,
    label: 'Connecting…',
  },
  disconnected: {
    color: 'bg-[#FF3B30]',
    badge: 'bg-red-50 border border-red-200/80 text-red-600',
    pulse: false,
    label: 'Offline (WhatsApp)',
  },
  offline: {
    color: 'bg-[#86868B]',
    badge: 'bg-neutral-100 border border-neutral-300 text-neutral-600',
    pulse: false,
    label: 'Offline (No Internet)',
  },
};

export function StatusIndicator({
  status,
  isOnline = true,
  showLabel = true,
  className,
}: StatusIndicatorProps) {
  const effectiveKey = isOnline === false ? 'offline' : status;
  const config = statusConfig[effectiveKey] || statusConfig.disconnected;

  return (
    <div className={cn('inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium shadow-2xs transition-all', config.badge, className)}>
      <span className="relative flex h-2 w-2">
        {config.pulse && (
          <span
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
              config.color
            )}
          />
        )}
        <span
          className={cn(
            'relative inline-flex h-2 w-2 rounded-full',
            config.color
          )}
        />
      </span>
      {showLabel && (
        <span className="font-sans font-semibold tracking-tight">{config.label}</span>
      )}
    </div>
  );
}
