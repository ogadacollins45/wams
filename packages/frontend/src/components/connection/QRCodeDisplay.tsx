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
    <Card className="apple-card rounded-3xl border-black/[0.06] shadow-xs">
      <CardHeader className="pb-3 border-b border-black/[0.05]">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2.5 text-base font-bold text-[#1D1D1F] font-heading">
            <Smartphone className="h-4 w-4 text-[#34C759]" />
            WhatsApp Connection
          </CardTitle>
          <StatusIndicator status={status} isOnline={isOnline} />
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <Skeleton className="h-48 w-48 rounded-2xl" />
            <Skeleton className="h-4 w-40" />
          </div>
        ) : status === 'connected' ? (
          <div className="flex flex-col items-center gap-5 py-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 border border-emerald-200">
              <Smartphone className="h-10 w-10 text-[#34C759]" />
            </div>
            <p className="text-sm font-medium text-[#1D1D1F]">
              Your WhatsApp is connected and monitoring.
            </p>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDisconnect}
              className="gap-2 rounded-full font-semibold px-5 shadow-2xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              Disconnect
            </Button>
          </div>
        ) : status === 'qr' && qrDataUrl ? (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="rounded-2xl border border-black/[0.08] bg-white p-4 shadow-sm">
              <img
                src={qrDataUrl}
                alt="WhatsApp QR Code"
                className="h-48 w-48"
              />
            </div>
            <p className="text-center text-xs text-[#86868B] max-w-xs">
              Open WhatsApp on your phone → Settings → Linked Devices → Scan this QR code
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5 py-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-black/[0.03] border border-black/[0.06]">
              <Smartphone className="h-10 w-10 text-[#86868B]" />
            </div>
            <p className="text-sm font-medium text-[#1D1D1F]">
              {status === 'connecting'
                ? 'Connecting to WhatsApp…'
                : 'Not connected to WhatsApp'}
            </p>
            {status === 'disconnected' && (
              <Button
                onClick={handleConnect}
                className="gap-2 rounded-full bg-[#0071E3] hover:bg-[#0A84FF] text-white font-semibold px-6 shadow-[0_4px_14px_rgba(0,113,227,0.32)]"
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
