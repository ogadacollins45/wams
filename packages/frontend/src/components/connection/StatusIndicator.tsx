import { cn } from '@/lib/utils';

interface StatusIndicatorProps {
  status: 'disconnected' | 'connecting' | 'qr' | 'connected';
  showLabel?: boolean;
  className?: string;
}

const statusConfig = {
  connected: {
    color: 'bg-emerald-500',
    pulse: true,
    label: 'Connected',
  },
  qr: {
    color: 'bg-amber-500',
    pulse: true,
    label: 'Awaiting QR Scan',
  },
  connecting: {
    color: 'bg-amber-500',
    pulse: true,
    label: 'Connecting…',
  },
  disconnected: {
    color: 'bg-red-500',
    pulse: false,
    label: 'Disconnected',
  },
};

export function StatusIndicator({
  status,
  showLabel = true,
  className,
}: StatusIndicatorProps) {
  const config = statusConfig[status];

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="relative flex h-2.5 w-2.5">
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
            'relative inline-flex h-2.5 w-2.5 rounded-full',
            config.color
          )}
        />
      </span>
      {showLabel && (
        <span className="text-xs text-muted-foreground">{config.label}</span>
      )}
    </div>
  );
}
