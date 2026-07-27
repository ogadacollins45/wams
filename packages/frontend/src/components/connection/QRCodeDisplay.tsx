import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from './StatusIndicator';
import { Skeleton } from '@/components/ui/skeleton';
import { Smartphone, LogOut, RefreshCw } from 'lucide-react';
import { connectWhatsApp, disconnectWhatsApp } from '@/api/client';
import toast from 'react-hot-toast';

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
    <Card className="rounded-lg border border-zinc-200 bg-white shadow-xs">
      <CardHeader className="pb-3 border-b border-zinc-200/80">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2.5 text-base font-semibold text-zinc-900 font-heading">
            <Smartphone className="h-4 w-4 text-emerald-600" />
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
            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-200">
              <Smartphone className="h-8 w-8 text-emerald-600" />
            </div>
            <p className="text-sm font-medium text-zinc-800">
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
            <p className="text-center text-xs text-zinc-500 max-w-xs">
              Open WhatsApp on your phone → Settings → Linked Devices → Scan this QR code
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5 py-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-zinc-100 border border-zinc-200">
              <Smartphone className="h-8 w-8 text-zinc-400" />
            </div>
            <p className="text-sm font-medium text-zinc-800">
              {status === 'connecting'
                ? 'Connecting to WhatsApp…'
                : 'Not connected to WhatsApp'}
            </p>
            {status === 'disconnected' && (
              <Button
                onClick={handleConnect}
                className="gap-2 rounded-md bg-[#0078D4] hover:bg-[#106EBE] text-white font-medium px-6 shadow-xs"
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
