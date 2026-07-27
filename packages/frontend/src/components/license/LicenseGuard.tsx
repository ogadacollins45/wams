import { useState, useEffect, ReactNode } from 'react';
import { validateLicense, LicenseResponse } from '@/api/client';
import { LockScreen } from './LockScreen';

interface LicenseGuardProps {
  children: ReactNode;
}

export function LicenseGuard({ children }: LicenseGuardProps) {
  const [status, setStatus] = useState<'checking' | 'active' | 'revoked'>('checking');
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    const checkLicense = async () => {
      try {
        const response: LicenseResponse = await validateLicense();
        
        if (response.active === false) {
          setStatus('revoked');
          setMessage(response.message || 'Access revoked by administrator.');
        } else {
          setStatus('active');
        }
      } catch (error) {
        // Fail-closed: if the server is unreachable or errors out, we block.
        setStatus('revoked');
        setMessage('Unable to verify license with the server. Please check your internet connection.');
      }
    };

    checkLicense();
  }, []);

  // While checking, we just render the children.
  // The SplashIntro runs for ~3.4 seconds anyway, so this check will happen silently in the background.
  if (status === 'revoked') {
    return <LockScreen message={message} />;
  }

  return <>{children}</>;
}
