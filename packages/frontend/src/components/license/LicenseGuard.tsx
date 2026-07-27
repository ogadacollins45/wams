import { useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { validateLicense } from '@/api/client';
import type { LicenseResponse } from '@/api/client';
import { sseClient } from '@/hooks/useSSE';
import { LockScreen } from './LockScreen';

interface LicenseGuardProps {
  children: ReactNode;
}

const POLL_INTERVAL_MS = 15_000; // re-check every 15 s (matches backend poller)

export function LicenseGuard({ children }: LicenseGuardProps) {
  const [status, setStatus] = useState<'checking' | 'active' | 'suspended' | 'revoked'>('checking');
  const [message, setMessage] = useState<string>('');

  const applyLicenseResult = useCallback((active: boolean, licStatus?: string, msg?: string | null) => {
    if (!active || licStatus === 'REVOKED' || licStatus === 'SUSPENDED') {
      setStatus(licStatus === 'SUSPENDED' ? 'suspended' : 'revoked');
      setMessage(msg || 'Access has been disabled by the administrator.');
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
        applyLicenseResult(response.active, response.status, response.message);
      } catch {
        // Server unreachable — keep current state, don't lock out
      }
      timer = setTimeout(check, POLL_INTERVAL_MS);
    };

    check(); // immediate first check
    return () => clearTimeout(timer);
  }, [applyLicenseResult]);

  // ── SSE push: instant reaction when admin changes status ────
  useEffect(() => {
    return sseClient.subscribe((type, payload) => {
      if (type === 'license_status') {
        applyLicenseResult(payload?.active, payload?.status, payload?.message);
      }
    });
  }, [applyLicenseResult]);

  if (status === 'revoked' || status === 'suspended') {
    return (
      <LockScreen
        message={message}
        suspended={status === 'suspended'}
      />
    );
  }

  return <>{children}</>;
}
