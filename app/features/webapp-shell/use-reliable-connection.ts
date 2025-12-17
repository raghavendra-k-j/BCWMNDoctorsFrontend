import { useState, useEffect, useRef } from 'react';

export interface ConnectionStatus {
  online: boolean;
  verified: boolean;
}

/**
 * Hook to reliably detect network connectivity.
 * Combines browser online/offline events with actual network verification.
 * React Strict Mode compatible.
 */
export function useReliableConnection(): ConnectionStatus {
  const [status, setStatus] = useState<ConnectionStatus>({
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    verified: false,
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function verifyConnection() {
      // Cancel any pending verification
      abortControllerRef.current?.abort();
      abortControllerRef.current = new AbortController();

      try {
        await fetch('https://www.google.com/favicon.ico', {
          mode: 'no-cors',
          cache: 'no-store',
          signal: abortControllerRef.current.signal,
        });
        if (isMounted) {
          setStatus({ online: true, verified: true });
        }
      } catch (error) {
        // Ignore abort errors
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }
        if (isMounted) {
          setStatus({ online: false, verified: false });
        }
      }
    }

    const handleOnline = () => {
      if (isMounted) {
        setStatus((prev) => ({ ...prev, online: true }));
        verifyConnection();
      }
    };

    const handleOffline = () => {
      if (isMounted) {
        setStatus({ online: false, verified: false });
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial verification if online
    if (navigator.onLine) {
      verifyConnection();
    }

    return () => {
      isMounted = false;
      abortControllerRef.current?.abort();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return status;
}
