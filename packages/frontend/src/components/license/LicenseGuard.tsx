import { useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { validateLicense } from '@/api/client';
import type { LicenseResponse } from '@/api/client';
import { sseClient } from '@/hooks/useSSE';
import { LockScreen } from './LockScreen';

interface LicenseGuardProps {
  children: ReactNode;
}

export interface DeviceInfo {
  deviceId?: string;
  hostname?: string;
  osPlatform?: string;
  osVersion?: string;
  appVersion?: string;
}

const POLL_INTERVAL_MS = 15_000;

export function LicenseGuard({ children }: LicenseGuardProps) {
  const [status, setStatus] = useState<'checking' | 'active' | 'suspended' | 'revoked'>('checking');
  const [message, setMessage] = useState<string>('');
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({});

  const applyLicenseResult = useCallback((r: LicenseResponse) => {
    // Always capture device info whenever we get a response
    setDeviceInfo({
      deviceId:   r.deviceId,
      hostname:   r.hostname,
      osPlatform: r.osPlatform,
      osVersion:  r.osVersion,
      appVersion: r.appVersion,
    });

    if (!r.active || r.status === 'REVOKED' || r.status === 'SUSPENDED') {
      setStatus(r.status === 'SUSPENDED' ? 'suspended' : 'revoked');
      setMessage(r.message || 'Access has been disabled by the administrator.');
    } else {
      setStatus('active');
      setMessage('');
    }
  }, []);

  // ── Periodic HTTP poll ──────────────────────────────────────
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const check = async () => {
      try {
        const response: LicenseResponse = await validateLicense();
        applyLicenseResult(response);
      } catch {
        // Server unreachable — keep current state, don't lock out
      }
      timer = setTimeout(check, POLL_INTERVAL_MS);
    };

    check();
    return () => clearTimeout(timer);
  }, [applyLicenseResult]);

  // ── SSE push: instant reaction when admin changes status ────
  useEffect(() => {
    return sseClient.subscribe((type, payload) => {
      if (type === 'license_status') {
        applyLicenseResult(payload as LicenseResponse);
      }
    });
  }, [applyLicenseResult]);

  if (status === 'revoked' || status === 'suspended') {
    return (
      <LockScreen
        message={message}
        suspended={status === 'suspended'}
        deviceInfo={deviceInfo}
      />
    );
  }

  return <>{children}</>;
}
