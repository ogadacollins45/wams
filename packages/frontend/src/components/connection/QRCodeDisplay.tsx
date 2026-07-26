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
  onStatusChange?: () => void;
}

export function QRCodeDisplay({
  status,
  qrDataUrl,
  isLoading,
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
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Smartphone className="h-4 w-4 text-emerald-500" />
            WhatsApp Connection
          </CardTitle>
          <StatusIndicator status={status} />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <Skeleton className="h-48 w-48 rounded-lg" />
            <Skeleton className="h-4 w-40" />
          </div>
        ) : status === 'connected' ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10">
              <Smartphone className="h-10 w-10 text-emerald-500" />
            </div>
            <p className="text-sm text-muted-foreground">
              Your WhatsApp is connected and monitoring.
            </p>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDisconnect}
              className="gap-2"
            >
              <LogOut className="h-3.5 w-3.5" />
              Disconnect
            </Button>
          </div>
        ) : status === 'qr' && qrDataUrl ? (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="rounded-lg border border-border/50 bg-white p-2">
              <img
                src={qrDataUrl}
                alt="WhatsApp QR Code"
                className="h-48 w-48"
              />
            </div>
            <p className="text-center text-sm text-muted-foreground">
              Open WhatsApp on your phone → Settings → Linked Devices → Scan
              this QR code
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <Smartphone className="h-10 w-10 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              {status === 'connecting'
                ? 'Connecting to WhatsApp…'
                : 'Not connected to WhatsApp'}
            </p>
            {status === 'disconnected' && (
              <Button onClick={handleConnect} className="gap-2" size="sm">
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
