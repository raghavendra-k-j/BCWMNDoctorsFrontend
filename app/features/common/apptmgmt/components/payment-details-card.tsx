import { ApptComputedPaymentStatus, PaymentStatusCategory } from "@/domain/appt/models/appt-common-types";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { getPaymentStatusCategory } from "@/domain/appt/utils/appt-common-utils";
import { apptBaseNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";
import { IndianRupee } from "lucide-react";
import { ApptCard, ApptCardHeader } from "./appt-card";
import { PaymentAmountSection, RefundSection } from "./appt-payment-details-components";
import { PaymentStatusMessage } from "./appt-payment-details-state-views";

//#region Types
/**
 * Props for the PaymentDetailsCard component.
 * Code Review: COMPLETED
 */
export interface PaymentDetailsCardProps {
    paymentInfo: ApptPaymentInfo | null;
    computedPaymentStatus: ApptComputedPaymentStatus;
    actor?: CurrentUser;
    t: TFunction;
    className?: string;
}
//#endregion


//#region Main Component
/**
 * Displays payment information including amount, status, and refund details.
 * Handles all ApptComputedPaymentStatus states with actor-aware messaging.
 * Code Review: COMPLETED
 */
export function PaymentDetailsCard({ 
    paymentInfo, 
    computedPaymentStatus,
    actor, 
    t, 
    className 
}: PaymentDetailsCardProps) {
    const category = getPaymentStatusCategory(computedPaymentStatus);
    const isPatient = actor?.isPatient ?? false;

    return (
        <ApptCard className={className}>
            <ApptCardHeader
                title={t("labels.paymentInfo", { ns: apptBaseNamespace })}
                icon={IndianRupee}
                iconBgClass="bg-(--color-blue-soft)"
                iconColorClass="text-(--color-blue-on-soft)"
            />

            <div className="flex flex-col divide-y divide-secondary">
                {/* Status Message - Always shown */}
                <PaymentStatusMessage 
                    computedPaymentStatus={computedPaymentStatus}
                    category={category}
                    isPatient={isPatient}
                    t={t}
                />

                {/* Payment Amount Section - Only for approved/received states */}
                {(category === PaymentStatusCategory.APPROVED || category === PaymentStatusCategory.RECEIVED) && paymentInfo && (
                    <PaymentAmountSection paymentInfo={paymentInfo} t={t} />
                )}

                {/* Refund Section - Only when refundInfo exists */}
                {paymentInfo?.refundInfo && (
                    <RefundSection refundInfo={paymentInfo.refundInfo} t={t} />
                )}
            </div>
        </ApptCard>
    );
}
//#endregion
