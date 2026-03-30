import { formatDateTime } from "@/core/utils/date-fmt";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { Field, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/ui/components/input-group/input-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/components/tabs/tabs";
import { decimalNumberFormatter } from "@/ui/input-formatters/base-formatters";
import { AlertTriangle, Calculator, CheckCircle2, CircleAlert, IndianRupee, PencilLine } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useCancelApptStore } from "./store";

/*
 * Displays refund details based on the cancellation policy.
 * For staff users, shows a tab switcher between auto-calculated and custom refund modes.
 */
export function RefundInfoSection() {
    const store = useCancelApptStore();
    const t = store.t;
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';
    const refundCalc = store.previewData?.payment?.refundCalculation;

    if (!refundCalc) return null;

    return (
        <div className="p-4 bg-surface">
            {/* Header */}
            <h4 className="font-semibold text-strong text-base mb-3">{t(`${prefix}.refund.title`)}</h4>

            {/* Staff: Tab switcher. Patient: card directly. */}
            <Observer>
                {() => store.showRefundModeSelector
                    ? <StaffRefundTabs />
                    : <CalculatedRefundCard />
                }
            </Observer>

            {/* Below Minimum Threshold Warning — reactive for both modes */}
            <Observer>
                {() => {
                    if (!store.isBelowMinThreshold) return null;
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
                }}
            </Observer>
        </div>
    );
}


/*
 * Tab switcher shown only to staff users, allowing them to choose between
 * the auto-calculated refund or entering a custom amount.
 */
function StaffRefundTabs() {
    const store = useCancelApptStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <Tabs
                    value={store.refundMode}
                    onValueChange={(val) => store.setRefundMode(val as 'calculated' | 'custom')}
                >
                    <TabsList className="w-full mb-3">
                        <TabsTrigger value="calculated" className="flex-1 gap-1.5">
                            <Calculator className="size-3.5" />
                            {t('cancelAppt.staff.override.modeCalculated')}
                        </TabsTrigger>
                        <TabsTrigger value="custom" className="flex-1 gap-1.5">
                            <PencilLine className="size-3.5" />
                            {t('cancelAppt.staff.override.modeCustom')}
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="calculated">
                        <CalculatedRefundCard />
                    </TabsContent>

                    <TabsContent value="custom">
                        <CustomRefundCard />
                    </TabsContent>
                </Tabs>
            )}
        </Observer>
    );
}


/*
 * Shows the full breakdown of the system-calculated refund:
 * amount paid, PG fee, refund rate, and final amount.
 */
function CalculatedRefundCard() {
    const store = useCancelApptStore();
    const t = store.t;
    const [showPolicy, setShowPolicy] = useState(false);

    return (
        <div className="rounded-lg border border-neutral-200 bg-white shadow-sm overflow-hidden">
            {/* Status Banner */}
            <Observer>
                {() => {
                    const percentage = store.refundPercentage;
                    const isHighRefund = percentage >= 80;
                    return (
                        <div className={`px-4 py-3 flex items-center justify-between ${isHighRefund ? 'bg-emerald-600' : 'bg-amber-600'}`}>
                            <div className="flex items-center gap-2">
                                {isHighRefund
                                    ? <CheckCircle2 className="size-4 text-white shrink-0" />
                                    : <CircleAlert className="size-4 text-white shrink-0" />
                                }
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
                                <ul className="list-disc pl-4 space-y-1">
                                    <li className="text-xs text-secondary leading-relaxed">
                                        {t(`refundPolicyPoints.point1`, {
                                            cutoffTime: cutoffTime ? formatDateTime(cutoffTime) : `${store.earlyRefundCutoffHours}h`,
                                            earlyPercent: store.earlyRefundPercentage
                                        })}
                                    </li>
                                    <li className="text-xs text-secondary leading-relaxed">
                                        {t(`refundPolicyPoints.point2`, { latePercent: store.lateRefundPercentage })}
                                    </li>
                                    <li className="text-xs text-secondary leading-relaxed">
                                        {t(`refundPolicyPoints.point3`)}
                                    </li>
                                    <li className="text-xs text-secondary leading-relaxed">
                                        {t(`refundPolicyPoints.point4`, { threshold: store.minRefundThreshold })}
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

                {/* Less: Processing Fee */}
                {store.pgFee > 0 && (
                    <div className="flex items-center justify-between py-1">
                        <span className="text-secondary text-sm">{t(`cancelAppt.common.refund.lessPgFee`)}</span>
                        <span className="text-destructive text-sm tabular-nums">-{formatAmtWithSymbol(store.pgFee)}</span>
                    </div>
                )}

                {store.pgFee > 0 && <div className="border-t border-neutral-200 -mx-4 my-2" />}

                {/* Net Refundable */}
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

                {/* Calculated Refund Row — only if different from final */}
                {store.hasRefundDifference && <div className="border-t border-neutral-200 -mx-4 my-2" />}
                {store.hasRefundDifference && (
                    <div className="flex items-center justify-between py-1">
                        <span className="text-secondary text-sm">{t(`cancelAppt.common.refund.calculatedRefund`)}</span>
                        <span className="text-tertiary text-sm line-through tabular-nums">
                            {formatAmtWithSymbol(store.calculatedRefundAmount)}
                        </span>
                    </div>
                )}

                {/* Final Amount */}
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
    );
}


/*
 * Shown when staff selects the Custom Amount tab.
 * Context strip → input → reactive outcome feedback with emotional design.
 */
function CustomRefundCard() {
    const store = useCancelApptStore();
    const t = store.t;

    return (
        <div className="rounded-lg border border-neutral-200 bg-white shadow-sm overflow-hidden">
            {/* Context: What the patient paid */}
            <div className="px-4 py-3 bg-neutral-50 border-b border-neutral-200/60">
                <div className="flex items-center justify-between">
                    <span className="text-xs text-secondary">{t('cancelAppt.staff.override.breakdownAmountPaid')}</span>
                    <span className="text-sm font-semibold text-default tabular-nums">{formatAmtWithSymbol(store.paidAmount)}</span>
                </div>
                {store.pgFee > 0 && (
                    <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-secondary">{t('cancelAppt.staff.override.breakdownPgFee')}</span>
                        <span className="text-xs text-secondary tabular-nums">- {formatAmtWithSymbol(store.pgFee)}</span>
                    </div>
                )}
                {store.pgFee > 0 && (
                    <div className="flex items-center justify-between mt-1 pt-1 border-t border-neutral-200/60">
                        <span className="text-xs font-medium text-default">{t('cancelAppt.staff.override.breakdownNetAmount')}</span>
                        <span className="text-sm font-semibold text-default tabular-nums">{formatAmtWithSymbol(store.netAmount)}</span>
                    </div>
                )}
            </div>

            {/* Input */}
            <div className="p-4">
                <Field className="gap-1">
                    <FieldLabel htmlFor="custom-refund-amount">
                        {t('cancelAppt.staff.override.customRefund')}
                        <FieldReqMark />
                    </FieldLabel>
                    <Observer>
                        {() => (
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <InputGroupText>
                                        <IndianRupee className="size-4" />
                                    </InputGroupText>
                                </InputGroupAddon>
                                <InputGroupInput
                                    id="custom-refund-amount"
                                    placeholder={t('cancelAppt.staff.override.placeholder', { max: formatAmtWithSymbol(store.paidAmount) })}
                                    value={store.customRefundAmount.value}
                                    onChange={(e) => store.customRefundAmount.set(e.target.value)}
                                    onBlur={() => store.customRefundAmount.touch()}
                                    inputFormatters={[decimalNumberFormatter()]}
                                />
                            </InputGroup>
                        )}
                    </Observer>
                    <Observer>
                        {() => store.customRefundAmount.errorMessage
                            ? <FieldError errors={[{ message: store.customRefundAmount.errorMessage }]} />
                            : null
                        }
                    </Observer>
                </Field>
            </div>

            {/* Outcome: Reactive feedback based on what staff entered */}
            <Observer>
                {() => {
                    const amount = store.parsedCustomRefundAmount;
                    if (amount === null) return null;

                    const paidAmount = store.paidAmount;
                    const pgFee = store.pgFee;
                    const netAmount = store.netAmount;
                    const cancellationCharges = paidAmount - amount;
                    const exceedsNet = amount > netAmount;

                    return (
                        <div className="border-t border-neutral-200/60">
                            {/* Breakdown rows */}
                            <div className="px-4 py-2.5 flex items-center justify-between">
                                <span className="text-xs text-secondary">{t('cancelAppt.staff.override.breakdownCancellationCharges')}</span>
                                <span className={`text-xs font-medium tabular-nums ${cancellationCharges > 0 ? 'text-destructive' : 'text-secondary'}`}>
                                    {cancellationCharges > 0 ? `- ${formatAmtWithSymbol(cancellationCharges)}` : formatAmtWithSymbol(0)}
                                </span>
                            </div>

                            {/* Final refund — highlighted */}
                            <div className={`px-4 py-3 flex items-center justify-between ${amount === paidAmount ? 'bg-emerald-50' : amount === 0 ? 'bg-neutral-100' : 'bg-blue-50'}`}>
                                <span className="text-sm font-bold text-default">{t('cancelAppt.staff.override.breakdownFinalRefund')}</span>
                                <span className={`text-base font-bold tabular-nums ${amount === paidAmount ? 'text-emerald-700' : amount > 0 ? 'text-primary' : 'text-destructive'}`}>
                                    {formatAmtWithSymbol(amount)}
                                </span>
                            </div>

                            {/* Hospital covers difference warning */}
                            {exceedsNet && (
                                <div className="px-4 py-2.5 bg-amber-50 border-t border-amber-200 flex items-start gap-2">
                                    <AlertTriangle className="size-3.5 text-amber-600 mt-0.5 shrink-0" />
                                    <span className="text-xs text-amber-800">
                                        {t('cancelAppt.staff.override.hospitalCoversWarning', { diff: formatAmtWithSymbol(amount - netAmount) })}
                                    </span>
                                </div>
                            )}
                        </div>
                    );
                }}
            </Observer>
        </div>
    );
}

