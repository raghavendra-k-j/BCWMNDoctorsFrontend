import { WifiOff } from "lucide-react";
import { Button } from "@/ui/components/button/button";

/**
 * Full-screen offline overlay styled similar to ErrorBoundary UI
 * - No technical details
 * - Retry button instead of Home
 */
export function OfflineOverlay() {
    const handleRetry = () => {
        window.location.reload();
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-background">
            <div className="flex flex-col items-center justify-center px-4 text-center py-8 w-full max-w-lg">
                {/* Icon */}
                <div className="mb-6">
                    <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
                        <WifiOff
                            className="h-8 w-8 text-destructive"
                            strokeWidth={1.5}
                        />
                    </div>
                </div>

                {/* Title */}
                <h1 className="text-2xl font-bold text-strong mb-4">
                    No Internet Connection
                </h1>

                {/* Message */}
                <p className="text-base text-secondary mb-8 max-w-md mx-auto leading-relaxed">
                    Please check your network connection and try again.
                </p>

                {/* Actions */}
                <div className="flex justify-center">
                    <Button onClick={handleRetry}>
                        Retry
                    </Button>
                </div>
            </div>
        </div>
    );
}
