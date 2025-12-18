import { useState, useEffect, useRef } from 'react';

export interface ConnectionStatus {
  online: boolean;
  verified: boolean;
  wasOffline: boolean; // New: tracks if we've ever gone offline
}

/**
 * Hook to reliably detect network connectivity.
 * Combines browser online/offline events with actual network verification.
 * Once offline, stays in offline state until page reload (user action).
 * React Strict Mode compatible.
 */
export function useReliableConnection(): ConnectionStatus {
  const [status, setStatus] = useState<ConnectionStatus>({
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    verified: false,
    wasOffline: false,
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
          setStatus((prev) => ({
            online: true,
            verified: true,
            wasOffline: prev.wasOffline, // Preserve wasOffline state
          }));
        }
      } catch (error) {
        // Ignore abort errors
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }
        if (isMounted) {
          setStatus({ online: false, verified: false, wasOffline: true });
        }
      }
    }

    const handleOnline = () => {
      if (isMounted) {
        setStatus((prev) => ({
          ...prev,
          online: true,
          // Don't change wasOffline - keep it true if it was true
        }));
        verifyConnection();
      }
    };

    const handleOffline = () => {
      if (isMounted) {
        setStatus({ online: false, verified: false, wasOffline: true });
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