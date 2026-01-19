import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { CountdownBadge } from "@/features/common/apptmgmt/components/countdown-badge";
import { patientApptRouteByApptId } from "@/features/shared/utils/appointment-routes";
import { Button } from "@/ui/components/button/button";
import { Clock, ExternalLink, IndianRupee } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { Observer } from "mobx-react-lite";
import { useApptPgStore } from "../store";
import { PgStateContainer } from "./pg-state-container";

export function PaymentPendingView() {
    const store = useApptPgStore();

    return (
        <Observer>
            {() => {
                const isHoldExpired = store.apptDetails.slotInfo.isHoldExpired === true;
                
                if (isHoldExpired) {
                    return <ReservationExpiredView />;
                }
                
                return <PaymentPendingContent />;
            }}
        </Observer>
    );
}

function PaymentPendingContent() {
    const store = useApptPgStore();
    const paymentInfo = store.apptDetails.paymentInfo;
    const slotInfo = store.apptDetails.slotInfo;
    const holdExpiresAt = slotInfo.holdExpiresAt;

    useEffect(() => {
        if (store.shouldOpenPaymentOnLoad) {
            store.openPaymentGateway();
        }
    }, [store]);

    const handlePayNow = () => {
        store.openPaymentGateway();
    };

    const handleCountdownExpire = () => {
        store.silentRefreshApptDetails();
    };

    return (
        <PgStateContainer
            icon={Clock}
            headerBgClass="bg-warning-600"
            iconBgClass="bg-warning-200"
            iconColorClass="text-warning-700"
            title="Payment Pending"
            description="Complete your payment to confirm your appointment booking."
            details={
                <div className="space-y-3">
                    {holdExpiresAt && (
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-secondary">Auto-Cancel In</span>
                            <CountdownBadge 
                                targetTime={holdExpiresAt} 
                                variant="warning"
                                onExpire={handleCountdownExpire}
                            />
                        </div>
                    )}
                    <div className="bg-warning-50 border border-warning-200 rounded-lg p-4">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-warning-700">Amount Due</span>
                            <span className="text-xl font-bold text-warning-800">
                                {formatAmtWithSymbol(paymentInfo?.totalAmount ?? 0)}
                            </span>
                        </div>
                    </div>
                </div>
            }
        >
            <Button
                variant="default"
                size="lg"
                onClick={handlePayNow}
                className="w-full font-semibold"
            >
                <IndianRupee className="size-4" />
                Pay Now
            </Button>
        </PgStateContainer>
    );
}

function ReservationExpiredView() {
    const store = useApptPgStore();
    const navigate = useNavigate();

    const handleViewAppointment = () => {
        navigate(patientApptRouteByApptId(store.appointmentId));
    };

    return (
        <PgStateContainer
            icon={Clock}
            headerBgClass="bg-neutral-600"
            iconBgClass="bg-neutral-200"
            iconColorClass="text-neutral-700"
            title="Reservation Expired"
            description="Your slot reservation has expired. The appointment was not confirmed due to payment timeout."
        >
            <Button
                variant="secondary"
                size="lg"
                onClick={handleViewAppointment}
                className="w-full"
            >
                View Appointment
                <ExternalLink className="size-4 ml-1" />
            </Button>
        </PgStateContainer>
    );
}
