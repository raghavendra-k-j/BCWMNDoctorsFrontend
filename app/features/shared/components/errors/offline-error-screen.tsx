import { WifiOff, RefreshCw } from "lucide-react";
import { useRevalidator } from "react-router";
import { useEffect, useState } from "react";
import { Button } from "@/ui/components/button/button";

export function OfflineErrorScreen() {
  const revalidator = useRevalidator();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleRetry = () => {
    if (isOnline) {
      revalidator.revalidate();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center">
      <WifiOff className="h-16 w-16 text-secondary mx-auto mb-6" strokeWidth={1.5} />
      <h1 className="text-2xl font-bold text-strong mb-4">No Internet Connection</h1>
      <p className="text-base text-secondary mb-8 max-w-md mx-auto">
        You appear to be offline. Please check your network connection and try again.
      </p>
      <Button
        onClick={handleRetry}
        disabled={!isOnline}
        className="gap-2"
      >
        <RefreshCw className="size-4" />
        {isOnline ? "Retry" : "Waiting for connection..."}
      </Button>
    </div>
  );
}
