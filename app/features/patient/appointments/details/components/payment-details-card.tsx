import { CreditCard, IndianRupee, Banknote } from "lucide-react";
import { useAppointmentDetailsStore } from "../store";
import { ApptCard, ApptCardHeader, ApptDetailItem } from "./appt-card";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";

export function PaymentDetailsCard() {
    const store = useAppointmentDetailsStore();
    const apptDetails = store.apptDetails;
    const { t } = store;
    
    // Only show if it's NOT tentative (payment flow is handled in overview for tentative)
    // AND if it's either free or has payment info
    if (apptDetails.status.isTentative) {
        return null;
    }

    // Safety check - if neither free nor paid, nothing to show
    if (!apptDetails.isFreeAppointment && !apptDetails.paymentInfo) {
        return null;
    }

    return (
        <ApptCard>
            <ApptCardHeader
                title={t("apptDetails.paymentInfo.title")}
                icon={Banknote}
                iconBgClass="bg-blue-50"
                iconColorClass="text-blue-600"
            />

            <div className="flex flex-col divide-y divide-secondary">
                {/* Free Appointment Case */}
                {apptDetails.isFreeAppointment ? (
                    <div className="p-4 flex items-center gap-3">
                        <div className="px-3 py-1 bg-success-50 text-success-700 rounded-full text-sm font-medium border border-success-200">
                            {t("apptDetails.paymentInfo.free")}
                        </div>
                        <span className="text-secondary text-sm">
                            {t("apptDetails.paymentInfo.noFee")}
                        </span>
                    </div>
                ) : (
                    // Paid Appointment Details
                    apptDetails.paymentInfo && (
                        <>
                            {/* Total Amount */}
                            <div className="px-4 py-3">
                                <span className="text-xs text-secondary uppercase tracking-wide block mb-0.5">
                                    {t("apptDetails.paymentInfo.amount")}
                                </span>
                                <div className="text-xl font-bold text-default">
                                    {formatAmtWithSymbol(apptDetails.paymentInfo.totalAmount)}
                                </div>
                            </div>

                            {/* Payment Date */}
                            <ApptDetailItem
                                label={t("apptDetails.paymentInfo.date")}
                                value={apptDetails.paymentInfo.updatedAt.toLocaleDateString('en-US', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            />

                            {/* Transaction ID */}
                            {apptDetails.paymentInfo.pgRefId && (
                                <ApptDetailItem
                                    label={t("apptDetails.paymentInfo.txnId")}
                                    value={
                                        <span className="font-mono text-sm">
                                            {apptDetails.paymentInfo.pgRefId}
                                        </span>
                                    }
                                />
                            )}

                            {/* Refund Information */}
                            {apptDetails.paymentInfo.refundInfo && (
                                <div className="px-4 py-3 bg-red-50/50">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <span className="text-xs text-secondary uppercase tracking-wide block mb-0.5">
                                                {t("apptDetails.cancelled.refundLabel")}
                                            </span>
                                            <div className="text-lg font-semibold text-destructive">
                                                {formatAmtWithSymbol(apptDetails.paymentInfo.refundInfo.refundAmount)}
                                            </div>
                                        </div>
                                        <div className="px-3 py-1 bg-surface border border-default rounded-full shadow-sm">
                                            <span className="text-sm font-medium text-secondary">
                                                {apptDetails.paymentInfo.refundInfo.status.label}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )
                )}
            </div>
        </ApptCard>
    );
}
