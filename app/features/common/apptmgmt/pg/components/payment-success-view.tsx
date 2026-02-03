import { formatDateTime } from "@/core/utils/date-fmt";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { useSessionStore } from "@/features/session/context";
import { patientApptRouteByApptId } from "@/features/shared/utils/appointment-routes";
import { Button } from "@/ui/components/button/button";
import { CheckCircle, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { ApptPgStore, useApptPgStore } from "../store";
import { PgStateContainer } from "./pg-state-container";

export function PaymentSuccessView() {
    const store = useApptPgStore();
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const paymentInfo = store.apptDetails.paymentInfo;
    
    const [countdown, setCountdown] = useState(ApptPgStore.SUCCESS_REDIRECT_DELAY_MS / 1000);
    const shouldAutoRedirect = store.isInitialPaymentSuccess && sessionStore.isPatientLoggedIn;

    useEffect(() => {
        if (!shouldAutoRedirect) return;
        
        const interval = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(interval);
                    navigate(patientApptRouteByApptId(store.appointmentId), { replace: true });
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [shouldAutoRedirect, navigate, store.appointmentId]);

    const handleViewAppointment = () => {
        navigate(patientApptRouteByApptId(store.appointmentId));
    };

    return (
        <PgStateContainer
            icon={CheckCircle}
            headerBgClass="bg-success-600"
            iconBgClass="bg-success-200"
            iconColorClass="text-success-700"
            title="Payment Successful"
            description={
                shouldAutoRedirect
                    ? `Your appointment has been confirmed. Redirecting in ${countdown}s...`
                    : "Your appointment has been confirmed. You will receive a confirmation shortly."
            }
            details={
                <PaymentDetails
                    amount={paymentInfo?.totalAmount ?? 0}
                    pgOrderId={paymentInfo?.pgPaymentId ?? "-"}
                    paidAt={paymentInfo?.updatedAt ?? new Date()}
                />
            }
        >
            <Button
                variant="default"
                size="lg"
                onClick={handleViewAppointment}
                className="w-full font-semibold"
            >
                View Appointment
                <ExternalLink className="size-4 ml-1" />
            </Button>
        </PgStateContainer>
    );
}

function PaymentDetails({
    amount,
    pgOrderId,
    paidAt
}: {
    amount: number;
    pgOrderId: string;
    paidAt: Date;
}) {
    return (
        <div className="bg-success-50 border border-success-200 rounded-lg overflow-hidden text-left">
            <div className="flex justify-between items-center px-4 py-3 bg-success-100 border-b border-success-200">
                <span className="text-sm font-medium text-success-800">Amount Paid</span>
                <span className="text-lg font-bold text-success-900">
                    {formatAmtWithSymbol(amount)}
                </span>
            </div>
            <div className="px-4 py-3 space-y-2">
                <div className="flex justify-between text-sm">
                    <span className="text-success-700">Transaction ID</span>
                    <span className="font-mono text-success-900">{pgOrderId}</span>
                </div>
                {/* <div className="flex justify-between text-sm">
                    <span className="text-success-700">Paid At</span>
                    <span className="text-success-900">{formatDateTime(paidAt)}</span>
                </div> */}
            </div>
        </div>
    );
}
