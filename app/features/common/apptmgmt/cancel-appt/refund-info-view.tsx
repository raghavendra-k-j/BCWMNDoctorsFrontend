import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { formatApptLeadTime } from "@/features/common/apptmgmt/utils/appt-date-time-util";
import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/ui/components/input-group/input-group";
import { decimalNumberFormatter } from "@/ui/input-formatters/base-formatters";
import { AlertTriangle, CheckCircle2, CircleAlert, IndianRupee } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useCancelApptStore } from "./store";


export function RefundInfoSection() {
    const store = useCancelApptStore();
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';

    if (!store.showRefundInfo || store.refundViewMode === 'none') {
        return null;
    }

    return (
        <div className="space-y-4 bg-surface p-5">
            <div className="space-y-1">
                <h4 className="text-base font-semibold text-strong">{store.t(`${prefix}.refund.title`)}</h4>
                <p className="text-sm text-secondary">{store.t(`${prefix}.refund.subtitle`)}</p>
            </div>

            <Observer>
                {() => {
                    if (store.refundViewMode === 'fixedPercentage') {
                        return <FixedPercentageRefundCard />;
                    }
                    if (store.refundViewMode === 'custom') {
                        return <CustomRefundCard />;
                    }
                    return <TimeBasedRefundCard />;
                }}
            </Observer>

            <Observer>
                {() => store.isBelowMinThreshold ? (
                    <div className="flex items-start gap-2 rounded-none border-0 border-l-4 border-l-amber-400 bg-amber-50 px-3 py-2.5">
                        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                        <p className="text-xs leading-relaxed text-amber-800">
                            {store.t('cancelAppt.common.refund.belowMinThreshold', {
                                threshold: store.minRefundThreshold,
                            })}
                        </p>
                    </div>
                ) : null}
            </Observer>
        </div>
    );
}


function TimeBasedRefundCard() {
    const store = useCancelApptStore();
    const [showPolicy, setShowPolicy] = useState(false);

    return (
        <Observer>
            {() => {
                const hasRefund = store.displayRefundAmount > 0;
                const earlyRefundCutoffMinutes = store.previewData?.payment?.refundCalculation?.earlyRefundCutoffMinutes ?? 0;

                return (
                    <div className="overflow-hidden rounded-lg border border-default bg-white shadow-sm">
                        <RefundBanner
                            positive={hasRefund}
                            text={hasRefund
                                ? store.t('cancelAppt.common.refund.refundEligible', { percentage: store.refundPercentage })
                                : store.t('cancelAppt.common.refund.noRefundEligible')}
                            actionLabel={store.shouldShowTimeBasedPolicy
                                ? showPolicy
                                    ? store.t('cancelAppt.common.refund.hidePolicy')
                                    : store.t('cancelAppt.common.refund.viewPolicy')
                                : undefined}
                            onAction={store.shouldShowTimeBasedPolicy ? () => setShowPolicy((prev) => !prev) : undefined}
                        />

                        {showPolicy && (
                            <div className="border-b border-default bg-neutral-50 px-4 py-3">
                                <ul className="space-y-1.5">
                                    <li className="text-xs leading-relaxed text-secondary">
                                        {store.t('refundPolicyPoints.point1', {
                                            cutoffTime: formatApptLeadTime(earlyRefundCutoffMinutes, false),
                                            earlyPercent: store.earlyRefundPercentage,
                                        })}
                                    </li>
                                    <li className="text-xs leading-relaxed text-secondary">
                                        {store.t('refundPolicyPoints.point2', {
                                            cutoffTime: formatApptLeadTime(earlyRefundCutoffMinutes, false),
                                            latePercent: store.lateRefundPercentage,
                                        })}
                                    </li>
                                    <li className="text-xs leading-relaxed text-secondary">
                                        {store.t('refundPolicyPoints.point3')}
                                    </li>
                                    <li className="text-xs leading-relaxed text-secondary">
                                        {store.t('refundPolicyPoints.point4', { threshold: store.minRefundThreshold })}
                                    </li>
                                </ul>
                            </div>
                        )}

                        <div className="p-4">
                            <RefundRow
                                label={store.t('cancelAppt.common.refund.paidAmount')}
                                value={formatAmtWithSymbol(store.paidAmount)}
                            />

                            {store.pgFee > 0 && (
                                <>
                                    <RefundRow
                                        label={store.t('cancelAppt.common.refund.lessPgFee')}
                                        value={`-${formatAmtWithSymbol(store.pgFee)}`}
                                        valueClassName="text-destructive"
                                    />
                                    <div className="-mx-4 my-2 border-t border-default" />
                                    <RefundRow
                                        label={store.t('cancelAppt.common.refund.netRefundable')}
                                        value={formatAmtWithSymbol(store.netAmount)}
                                        labelClassName="font-medium text-strong"
                                        valueClassName="font-semibold text-strong"
                                    />
                                </>
                            )}

                            {(() => {
                                const cancellationPercentage = 100 - store.refundPercentage;
                                const cancellationAmount = store.netAmount * (cancellationPercentage / 100);
                                const hasCharges = cancellationAmount > 0;
                                const chargesColor = hasCharges ? 'text-destructive' : 'text-tertiary';
                                return (
                                    <RefundRow
                                        label={`Cancellation Charges (${cancellationPercentage}%)`}
                                        value={hasCharges
                                            ? `-${formatAmtWithSymbol(cancellationAmount)}`
                                            : formatAmtWithSymbol(cancellationAmount)}
                                        labelClassName={chargesColor}
                                        valueClassName={chargesColor}
                                    />
                                );
                            })()}

                            {store.hasRefundDifference && (
                                <>
                                    <div className="-mx-4 my-2 border-t border-default" />
                                    <RefundRow
                                        label={store.t('cancelAppt.common.refund.calculatedRefund')}
                                        value={formatAmtWithSymbol(store.calculatedRefundAmount)}
                                        valueClassName="text-tertiary line-through"
                                    />
                                </>
                            )}
                        </div>

                        <FinalRefundRow />
                    </div>
                );
            }}
        </Observer>
    );
}


function FixedPercentageRefundCard() {
    const store = useCancelApptStore();

    return (
        <Observer>
            {() => {
                const hasRefund = store.displayRefundAmount > 0;
                const amountPaidLabel = store.isStaffUser
                    ? store.t('cancelAppt.staff.refund.amountPaid')
                    : store.t('cancelAppt.patient.refund.amountPaid');

                return (
                    <div className="overflow-hidden rounded-lg border border-default bg-white shadow-sm">
                        <RefundBanner
                            positive={hasRefund}
                            text={hasRefund
                                ? store.t('cancelAppt.common.refund.refundEligible', { percentage: store.refundPercentage })
                                : store.t('cancelAppt.common.refund.noRefundEligible')}
                        />

                        <div className="space-y-4 p-4">
                            <div>
                                <RefundRow
                                    label={amountPaidLabel}
                                    value={formatAmtWithSymbol(store.paidAmount)}
                                />

                                {store.fixedPercentageProcessingFeeAmount > 0 && (
                                    <>
                                        <RefundRow
                                            label={store.t('cancelAppt.common.refund.paymentProcessingFee')}
                                            value={`-${formatAmtWithSymbol(store.fixedPercentageProcessingFeeAmount)}`}
                                            valueClassName="text-destructive"
                                        />
                                        <div className="-mx-4 my-1 border-t border-dashed border-default" />
                                        <RefundRow
                                            label={store.t('cancelAppt.common.refund.netRefundable')}
                                            value={formatAmtWithSymbol(store.fixedPercentageNetRefundableAmount)}
                                            labelClassName="font-medium text-strong"
                                            valueClassName="font-semibold text-strong"
                                        />
                                    </>
                                )}

                                <RefundRow
                                    label={store.t('cancelAppt.common.refund.cancellationCharges')}
                                    value={store.fixedPercentageCancellationChargesAmount > 0
                                        ? `-${formatAmtWithSymbol(store.fixedPercentageCancellationChargesAmount)}`
                                        : formatAmtWithSymbol(0)}
                                    valueClassName={store.fixedPercentageCancellationChargesAmount > 0
                                        ? 'text-destructive'
                                        : undefined}
                                />
                            </div>
                        </div>

                        <FinalRefundRow />
                    </div>
                );
            }}
        </Observer>
    );
}


function CustomRefundCard() {
    const store = useCancelApptStore();

    return (
        <Observer>
            {() => (
                <div className="overflow-hidden rounded-lg border border-default bg-white shadow-sm">
                    <div className="border-b border-default bg-neutral-50 px-4 py-3">
                        <RefundRow
                            label={store.t('cancelAppt.staff.override.breakdownAmountPaid')}
                            value={formatAmtWithSymbol(store.paidAmount)}
                            compact
                        />
                        {store.pgFee > 0 && (
                            <>
                                <RefundRow
                                    label={store.t('cancelAppt.staff.override.breakdownPgFee')}
                                    value={`-${formatAmtWithSymbol(store.pgFee)}`}
                                    valueClassName="text-secondary"
                                    compact
                                />
                                <RefundRow
                                    label={store.t('cancelAppt.staff.override.breakdownNetAmount')}
                                    value={formatAmtWithSymbol(store.netAmount)}
                                    labelClassName="font-medium text-strong"
                                    valueClassName="font-semibold text-strong"
                                    compact
                                />
                            </>
                        )}
                    </div>

                    <div className="p-4">
                        <Field className="gap-1">
                            <FieldLabel htmlFor="custom-refund-amount">
                                {store.t('cancelAppt.staff.override.customRefund')}
                                <FieldReqMark />
                            </FieldLabel>

                            <FieldDescription>
                                {store.t('cancelAppt.staff.override.hint', {
                                    max: formatAmtWithSymbol(store.paidAmount),
                                })}
                            </FieldDescription>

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
                                            placeholder={store.t('cancelAppt.staff.override.placeholder', {
                                                max: formatAmtWithSymbol(store.paidAmount),
                                            })}
                                            value={store.customRefundAmount.value}
                                            onChange={(e) => store.customRefundAmount.set(e.target.value)}
                                            onBlur={() => store.customRefundAmount.touch()}
                                            inputFormatters={[decimalNumberFormatter()]}
                                        />
                                    </InputGroup>
                                )}
                            </Observer>

                            <Observer>
                                {() => store.customRefundAmount.errorMessage ? (
                                    <FieldError errors={[{ message: store.customRefundAmount.errorMessage }]} />
                                ) : null}
                            </Observer>
                        </Field>
                    </div>

                    <Observer>
                        {() => {
                            const amount = store.parsedCustomRefundAmount;
                            if (amount === null) {
                                return null;
                            }

                            const cancellationCharges = store.paidAmount - amount;
                            const exceedsNetAmount = amount > store.netAmount;

                            return (
                                <div className="border-t border-default">
                                    <div className="px-4 py-2.5">
                                        <RefundRow
                                            label={store.t('cancelAppt.staff.override.breakdownCancellationCharges')}
                                            value={cancellationCharges > 0 ? `-${formatAmtWithSymbol(cancellationCharges)}` : formatAmtWithSymbol(0)}
                                            valueClassName={cancellationCharges > 0 ? 'text-destructive' : 'text-secondary'}
                                            compact
                                        />
                                    </div>

                                    <div className="flex items-center justify-between bg-blue-50 px-4 py-3">
                                        <span className="text-sm font-semibold text-strong">
                                            {store.t('cancelAppt.staff.override.breakdownFinalRefund')}
                                        </span>
                                        <span className={`text-lg font-bold tabular-nums ${amount > 0 ? 'text-primary' : 'text-tertiary'}`}>
                                            {formatAmtWithSymbol(amount)}
                                        </span>
                                    </div>

                                    {exceedsNetAmount && (
                                        <div className="flex items-start gap-2 border-t border-amber-200 bg-amber-50 px-4 py-2.5">
                                            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                                            <p className="text-xs leading-relaxed text-amber-800">
                                                {store.t('cancelAppt.staff.override.hospitalCoversWarning', {
                                                    diff: formatAmtWithSymbol(amount - store.netAmount),
                                                })}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        }}
                    </Observer>
                </div>
            )}
        </Observer>
    );
}


function RefundBanner({
    positive,
    text,
    actionLabel,
    onAction,
}: {
    positive: boolean;
    text: string;
    actionLabel?: string;
    onAction?: () => void;
}) {
    return (
        <div className={`flex items-center justify-between px-4 py-3 ${positive ? 'bg-emerald-600' : 'bg-amber-500'}`}>
            <div className="flex items-center gap-2">
                {positive
                    ? <CheckCircle2 className="size-4 shrink-0 text-white" />
                    : <CircleAlert className="size-4 shrink-0 text-white" />
                }
                <span className="text-sm font-semibold text-white">{text}</span>
            </div>

            {actionLabel && onAction && (
                <button
                    type="button"
                    onClick={onAction}
                    className="cursor-pointer text-xs font-medium text-white underline underline-offset-2"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}


function RefundRow({
    label,
    value,
    labelClassName,
    valueClassName,
    compact = false,
}: {
    label: string;
    value: string;
    labelClassName?: string;
    valueClassName?: string;
    compact?: boolean;
}) {
    return (
        <div className={`flex items-center justify-between ${compact ? 'py-1' : 'py-1.5'}`}>
            <span className={`text-sm text-secondary ${labelClassName ?? ''}`.trim()}>{label}</span>
            <span className={`text-sm tabular-nums text-strong ${valueClassName ?? ''}`.trim()}>{value}</span>
        </div>
    );
}


function FinalRefundRow() {
    const store = useCancelApptStore();
    const hasRefund = store.displayRefundAmount > 0;

    return (
        <div className="flex items-center justify-between border-t border-default bg-neutral-50 px-4 py-3">
            <span className="text-sm font-semibold text-strong">{store.t('cancelAppt.common.refund.yourRefund')}</span>
            <span className={`text-xl font-bold tabular-nums ${hasRefund ? 'text-primary' : 'text-tertiary'}`}>
                {formatAmtWithSymbol(store.displayRefundAmount)}
            </span>
        </div>
    );
}
