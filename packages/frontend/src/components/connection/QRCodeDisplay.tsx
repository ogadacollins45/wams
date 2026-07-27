import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from './StatusIndicator';
import { Skeleton } from '@/components/ui/skeleton';
import { Smartphone, LogOut, RefreshCw } from 'lucide-react';
import { connectWhatsApp, disconnectWhatsApp } from '@/api/client';
import toast from 'react-hot-toast';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

interface QRCodeDisplayProps {
  status: 'disconnected' | 'connecting' | 'qr' | 'connected';
  qrDataUrl: string | null;
  isLoading: boolean;
  isOnline?: boolean;
  onStatusChange?: () => void;
}

export function QRCodeDisplay({
  status,
  qrDataUrl,
  isLoading,
  isOnline = true,
  onStatusChange,
}: QRCodeDisplayProps) {
  const { theme } = useTheme();
  const isSpotify = theme === 'spotify';

  const handleConnect = async () => {
    try {
      await connectWhatsApp();
      toast.success('Connection initiated');
      onStatusChange?.();
    } catch {
      toast.error('Failed to connect');
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnectWhatsApp();
      toast.success('Disconnected from WhatsApp');
      onStatusChange?.();
    } catch {
      toast.error('Failed to disconnect');
    }
  };

  return (
    <Card
      className={cn(
        'rounded-lg border shadow-xs transition-colors duration-200',
        isSpotify
          ? 'border-white/[0.06] bg-[#181818] text-white'
          : 'border-zinc-200 bg-white text-zinc-900'
      )}
    >
      <CardHeader
        className={cn(
          'pb-3 border-b',
          isSpotify ? 'border-white/[0.06]' : 'border-zinc-200/80'
        )}
      >
        <div className="flex items-center justify-between">
          <CardTitle
            className={cn(
              'flex items-center gap-2.5 text-base font-semibold font-heading',
              isSpotify ? 'text-white' : 'text-zinc-900'
            )}
          >
            <Smartphone
              className={cn(
                'h-4 w-4',
                isSpotify ? 'text-[#1ED760]' : 'text-emerald-600'
              )}
            />
            WhatsApp Connection
          </CardTitle>
          <StatusIndicator status={status} isOnline={isOnline} />
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <Skeleton className="h-48 w-48 rounded-md" />
            <Skeleton className="h-4 w-40" />
          </div>
        ) : status === 'connected' ? (
          <div className="flex flex-col items-center gap-5 py-6">
            <div
              className={cn(
                'flex h-16 w-16 items-center justify-center rounded-lg border',
                isSpotify
                  ? 'bg-[#242424] border-[#1ED760]/40 text-[#1ED760]'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-600'
              )}
            >
              <Smartphone className="h-8 w-8" />
            </div>
            <p
              className={cn(
                'text-sm font-medium',
                isSpotify ? 'text-[#FFFFFF]' : 'text-zinc-800'
              )}
            >
              Your WhatsApp is connected and monitoring.
            </p>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDisconnect}
              className="gap-2 rounded-md font-medium px-5 shadow-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              Disconnect
            </Button>
          </div>
        ) : status === 'qr' && qrDataUrl ? (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="rounded-md border border-zinc-200 bg-white p-3 shadow-xs">
              <img
                src={qrDataUrl}
                alt="WhatsApp QR Code"
                className="h-48 w-48"
              />
            </div>
            <p
              className={cn(
                'text-center text-xs max-w-xs',
                isSpotify ? 'text-[#B3B3B3]' : 'text-zinc-500'
              )}
            >
              Open WhatsApp on your phone → Settings → Linked Devices → Scan this QR code
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5 py-6">
            <div
              className={cn(
                'flex h-16 w-16 items-center justify-center rounded-lg border',
                isSpotify
                  ? 'bg-[#242424] border-white/[0.08] text-[#7A7A7A]'
                  : 'bg-zinc-100 border-zinc-200 text-zinc-400'
              )}
            >
              <Smartphone className="h-8 w-8" />
            </div>
            <p
              className={cn(
                'text-sm font-medium',
                isSpotify ? 'text-white' : 'text-zinc-800'
              )}
            >
              {status === 'connecting'
                ? 'Connecting to WhatsApp…'
                : 'Not connected to WhatsApp'}
            </p>
            {status === 'disconnected' && (
              <Button
                onClick={handleConnect}
                className={cn(
                  'gap-2 rounded-md px-6 shadow-xs transition-all',
                  isSpotify
                    ? 'bg-[#1ED760] hover:bg-[#1DB954] text-black font-bold'
                    : 'bg-[#0078D4] hover:bg-[#106EBE] text-white font-medium'
                )}
                size="sm"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Connect
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
