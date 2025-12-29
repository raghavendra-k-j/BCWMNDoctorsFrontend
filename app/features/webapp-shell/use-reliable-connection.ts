import { useState, useEffect, useRef } from "react";

export interface ConnectionStatus {
  online: boolean;
  verified: boolean;
  wasOffline: boolean;
}

export function useReliableConnection(): ConnectionStatus {
  const [status, setStatus] = useState<ConnectionStatus>({
    online: typeof navigator !== "undefined" ? navigator.onLine : true,
    verified: false,
    wasOffline: false,
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const hasReloadedRef = useRef(false); // 🔑 prevents reload loop

  useEffect(() => {
    let isMounted = true;

    async function verifyConnection() {
      abortControllerRef.current?.abort();
      abortControllerRef.current = new AbortController();

      try {
        await fetch("https://www.google.com/favicon.ico", {
          mode: "no-cors",
          cache: "no-store",
          signal: abortControllerRef.current.signal,
        });

        if (!isMounted) return;

        setStatus((prev) => {
          // 🔥 Auto reload when coming back online after offline
          if (prev.wasOffline && !hasReloadedRef.current) {
            hasReloadedRef.current = true;
            window.location.reload();
          }

          return {
            online: true,
            verified: true,
            wasOffline: prev.wasOffline,
          };
        });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;

        if (isMounted) {
          setStatus({
            online: false,
            verified: false,
            wasOffline: true,
          });
        }
      }
    }

    const handleOnline = () => {
      if (!isMounted) return;

      setStatus((prev) => ({
        ...prev,
        online: true,
      }));

      verifyConnection();
    };

    const handleOffline = () => {
      if (!isMounted) return;

      setStatus({
        online: false,
        verified: false,
        wasOffline: true,
      });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    if (navigator.onLine) {
      verifyConnection();
    }

    return () => {
      isMounted = false;
      abortControllerRef.current?.abort();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return status;
}
