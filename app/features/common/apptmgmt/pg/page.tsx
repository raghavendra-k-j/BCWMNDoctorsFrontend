import { logger } from '@/core/utils/logger';
import { BaseAppBar } from '@/features/shared/components/base-app-bar';
import { useParams } from 'react-router';
import { useRazorpayScript } from './use-razorpay-script';
import { ApptPgView } from './view';

export default function ApptPgPage() {
    const { appointmentId } = useParams<{ appointmentId: string }>()
    if (!appointmentId) {
        throw new Error("Appointment ID is required.");
    }
    const { isLoaded, error } = useRazorpayScript();

    return (
        <div className="flex flex-col h-full min-h-screen bg-neutral-50">
            <BaseAppBar disableNavigation />
            <main className="flex-1 flex flex-col overflow-y-auto">
                <PageContent 
                    appointmentId={appointmentId}
                    isLoaded={isLoaded}
                    error={error}
                />
            </main>
        </div>
    );
}

function PageContent({ 
    appointmentId, 
    isLoaded, 
    error 
}: { 
    appointmentId: string; 
    isLoaded: boolean; 
    error: Error | null;
}) {
    if (error) {
        return (
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="text-center">
                    <p className="text-destructive font-medium mb-2">Failed to load payment gateway</p>
                    <p className="text-sm text-secondary">Please refresh the page to try again.</p>
                </div>
            </div>
        );
    }

    if (!isLoaded) {
        return (
            <div className="flex-1 flex items-center justify-center p-6">
                <p className="text-secondary">Loading payment gateway...</p>
            </div>
        );
    }

    return (
        <ApptPgView
            appointmentId={appointmentId}
            onPaymentSuccess={() => { logger.debug("Payment successful") }}
            onPaymentFailure={() => { logger.debug("Payment failed") }}
        />
    );
}
