import { Button } from "@/ui/components/button/button";
import { RefreshCw, RotateCcw, XCircle } from "lucide-react";
import { useApptPgStore } from "../store";
import { PgStateContainer } from "./pg-state-container";

export function PaymentFailureView() {
    const store = useApptPgStore();

    const handleReconcile = () => {
        store.reconcilePayment();
    };

    const handleRetry = () => {
        store.retryPaymentCapture();
    };

    return (
        <PgStateContainer
            icon={XCircle}
            headerBgClass="bg-destructive-600"
            iconBgClass="bg-destructive-200"
            iconColorClass="text-destructive-700"
            title="Payment Verification Failed"
            description="We couldn't verify your payment. Please try syncing the status or retry the payment process."
        >
            <Button
                variant="secondary"
                size="lg"
                onClick={handleReconcile}
                className="w-full"
            >
                <RefreshCw className="size-4" />
                Sync Payment Status
            </Button>
            <Button
                variant="default"
                size="lg"
                onClick={handleRetry}
                className="w-full"
            >
                <RotateCcw className="size-4" />
                Retry Payment
            </Button>
        </PgStateContainer>
    );
}
