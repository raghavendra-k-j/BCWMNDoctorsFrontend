import { formatDateTime } from "@/core/utils/date-fmt";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { AlertTriangle, CheckCircle2, CircleAlert } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useCancelApptStore } from "./store";

/**
 * Displays refund details based on the cancellation policy.
 * Shows whether a full or partial refund applies (based on refund tier), and the calculated amount.
 */
export function RefundInfoSection() {
    const store = useCancelApptStore();
    const t = store.t;
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';
    const refundCalc = store.previewData?.payment?.refundCalculation;

    // If no refund calculation available, don't render
    if (!refundCalc) return null;

    const [showPolicy, setShowPolicy] = useState(false);

    return (
        <div className="p-4 bg-surface">
            {/* Header */}
            <h4 className="font-semibold text-strong text-base mb-3">{t(`${prefix}.refund.title`)}</h4>

            {/* Refund Card */}
            <div className="rounded-lg border border-neutral-200 bg-white shadow-sm overflow-hidden">
                {/* Status Banner */}
                <Observer>
                    {() => {
                        const percentage = store.refundPercentage;
                        const isHighRefund = percentage >= 80;
                        
                        return (
                            <div className={`px-4 py-3 flex items-center justify-between ${
                                isHighRefund 
                                    ? 'bg-emerald-600' 
                                    : 'bg-amber-600'
                            }`}>
                                <div className="flex items-center gap-2">
                                    {isHighRefund ? (
                                        <CheckCircle2 className="size-4 text-white shrink-0" />
                                    ) : (
                                        <CircleAlert className="size-4 text-white shrink-0" />
                                    )}
                                    <span className="text-white text-sm font-semibold">
                                        {t(`cancelAppt.common.refund.refundEligible`, { percentage })}
                                    </span>
                                </div>
                                <button 
                                    type="button"
                                    onClick={() => setShowPolicy(!showPolicy)}
                                    className="cursor-pointer text-white text-xs underline underline-offset-2 decoration-white/60 hover:decoration-white font-medium"
                                >
                                    {showPolicy 
                                        ? t(`cancelAppt.common.refund.hidePolicy`) 
                                        : t(`cancelAppt.common.refund.viewPolicy`)}
                                </button>
                            </div>
                        );
                    }}
                </Observer>

                {/* Policy Details (Collapsible) */}
                {showPolicy && (
                    <Observer>
                        {() => {
                            const cutoffTime = store.earlyRefundCutoffTime;
                            return (
                                <div className="px-4 py-3 bg-neutral-100 border-b border-neutral-200">
                                    {/* Policy Points */}
                                    <ul className="list-disc pl-4 space-y-1">
                                        <li className="text-xs text-secondary leading-relaxed">
                                            {t(`refundPolicyPoints.point1`, { 
                                                cutoffTime: cutoffTime ? formatDateTime(cutoffTime) : `${store.earlyRefundCutoffHours}h`,
                                                earlyPercent: store.earlyRefundPercentage
                                            })}
                                        </li>
                                        <li className="text-xs text-secondary leading-relaxed">
                                            {t(`refundPolicyPoints.point2`, {
                                                latePercent: store.lateRefundPercentage
                                            })}
                                        </li>
                                        <li className="text-xs text-secondary leading-relaxed">
                                            {t(`refundPolicyPoints.point3`)}
                                        </li>
                                        <li className="text-xs text-secondary leading-relaxed">
                                            {t(`refundPolicyPoints.point4`, {
                                                threshold: store.minRefundThreshold
                                            })}
                                        </li>
                                    </ul>
                                </div>
                            );
                        }}
                    </Observer>
                )}

                {/* Calculation Details */}
                <div className="p-4">
                    {/* Amount Paid */}
                    <div className="flex items-center justify-between py-1">
                        <span className="text-secondary text-sm">{t(`cancelAppt.common.refund.paidAmount`)}</span>
                        <span className="text-strong text-sm font-medium tabular-nums">{formatAmtWithSymbol(store.paidAmount)}</span>
                    </div>

                    {/* Less: Processing Fee (if applicable) */}
                    {store.pgFee > 0 && (
                        <div className="flex items-center justify-between py-1">
                            <span className="text-secondary text-sm">{t(`cancelAppt.common.refund.lessPgFee`)}</span>
                            <span className="text-destructive text-sm tabular-nums">-{formatAmtWithSymbol(store.pgFee)}</span>
                        </div>
                    )}

                    {/* Divider 1: Net Refundable subtotal (Full Width) */}
                    {store.pgFee > 0 && (
                        <div className="border-t border-neutral-200 -mx-4 my-2" />
                    )}

                    {/* Net Refundable Row */}
                    {store.pgFee > 0 && (
                        <div className="flex items-center justify-between py-1">
                            <span className="text-strong text-sm font-medium">{t(`cancelAppt.common.refund.netRefundable`)}</span>
                            <span className="text-strong text-sm font-semibold tabular-nums">{formatAmtWithSymbol(store.netAmount)}</span>
                        </div>
                    )}

                    {/* Refund Rate */}
                    <div className="flex items-center justify-between py-1">
                        <span className="text-secondary text-sm">{t(`cancelAppt.common.refund.refundRate`)}</span>
                        <span className="text-strong text-sm tabular-nums">{store.refundPercentage}%</span>
                    </div>

                    {/* Divider 2: Calculated Refund (Full Width) */}
                    {store.hasRefundDifference && (
                        <div className="border-t border-neutral-200 -mx-4 my-2" />
                    )}

                    {/* Calculated Refund Row - Only if different from final */}
                    {store.hasRefundDifference && (
                        <div className="flex items-center justify-between py-1">
                            <span className="text-secondary text-sm">{t(`cancelAppt.common.refund.calculatedRefund`)}</span>
                            <span className="text-tertiary text-sm line-through tabular-nums">
                                {formatAmtWithSymbol(store.calculatedRefundAmount)}
                            </span>
                        </div>
                    )}

                    {/* Final Amount - Highlighted Section */}
                    <div className="-mx-4 -mb-4 mt-3 bg-neutral-50 px-4 py-3 border-t border-neutral-200 flex items-center justify-between">
                        <span className="text-strong text-sm font-bold">{t(`cancelAppt.common.refund.yourRefund`)}</span>
                        <Observer>
                            {() => (
                                <span className={`text-xl font-bold tabular-nums ${store.displayRefundAmount > 0 ? 'text-primary' : 'text-destructive'}`}>
                                    {formatAmtWithSymbol(store.displayRefundAmount)}
                                </span>
                            )}
                        </Observer>
                    </div>
                </div>
            </div>

            {/* Below Minimum Threshold Warning */}
            <Observer>
                {() => {
                    if (store.isBelowMinThreshold) {
                        return (
                            <div className="mt-2 flex items-start gap-1.5 p-2 rounded-md bg-warning-50 border border-warning-200">
                                <AlertTriangle className="size-3.5 text-warning-600 mt-0.5 shrink-0" />
                                <span className="text-warning-700 text-xs">
                                    {t(`cancelAppt.common.refund.belowMinThreshold`, { 
                                        threshold: store.minRefundThreshold 
                                    })}
                                </span>
                            </div>
                        );
                    }
                    return null;
                }}
            </Observer>
        </div>
    );
}
