import { formatDate, formatTime } from "@/core/utils/date-fmt";
import type { ApptCancellationInfo } from "@/domain/appt/models/appt-cancellation-info";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { apptPgFullURL, apptPgURL } from "@/features/common/apptmgmt/pg/utils";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ReadMore } from "@/ui/components/readmore";
import { TruncatedText } from "@/ui/components/truncated-text";
import { copyToClipboard } from "@/ui/utils/copy-to-clipboard";
import type { TFunction } from "i18next";
import { Copy, IndianRupee } from "lucide-react";
import { CountdownBadge } from "./countdown-badge";


//#region ApptSlotExpiredView
/**
 * Shows reservation hold expired message.
 * Code Review: COMPLETED
 * */
export function ApptSlotExpiredView({ actor, patientId, t }: {
    actor: CurrentUser;
    patientId: string;
    t: TFunction;
}) {
    const isPatient = actor.isPatient && actor.userId === patientId;
    const messageKey = isPatient ? "messages.slotHoldExpiredPatient" : "messages.slotHoldExpired";

    return (
        <div className="flex flex-col divide-y divide-secondary border-b border-default">
            <div className="px-4 py-3">
                <p className="text-sm text-secondary">
                    {t(messageKey, { ns: apptBaseNamespace })}
                </p>
            </div>
        </div>
    );
}
//#endregion

//#region ApptTentativeView
/**
 * Payment prompt for tentative appointments awaiting payment.
 * Shows warning message, countdown timer, amount, and payment actions.
 * Code Review: COMPLETED
 */
export function ApptTentativeView({
    actor,
    patientId,
    appointmentId,
    holdExpiresAt,
    totalAmount,
    t
}: {
    actor: CurrentUser;
    patientId: string;
    appointmentId: string;
    holdExpiresAt: Date;
    totalAmount: number;
    t: TFunction;
}) {
    const isPatient = actor.isPatient && actor.userId === patientId;
    const formattedDeadline = `${formatDate(holdExpiresAt)} ${t("labels.at", { ns: apptBaseNamespace })} ${formatTime(holdExpiresAt)}`;
    const messageKey = isPatient ? "messages.paymentPendingWarningPatient" : "messages.paymentPendingWarningStaff";

    return (
        <>
            <div className="flex flex-col divide-y divide-secondary border-b border-default">
                <div className="px-4 py-3">
                    <p className="text-sm text-secondary">
                        {t(messageKey, {
                            ns: apptBaseNamespace,
                            deadline: formattedDeadline
                        })}
                    </p>
                </div>

                <div className="px-4 py-3 flex items-center justify-between">
                    <span className="text-xs text-secondary tracking-wide">
                        {t("labels.autoCancelIn", { ns: apptBaseNamespace })}
                    </span>
                    <CountdownBadge targetTime={holdExpiresAt} variant="warning" />
                </div>
            </div>

            <ApptPaymentAction
                actor={actor}
                patientId={patientId}
                appointmentId={appointmentId}
                totalAmount={totalAmount}
                t={t}
            />
        </>
    );
}
//#endregion

//#region ApptPaymentAction
/**
 * Payment action section showing amount and payment/copy link buttons.
 * Code Review: COMPLETED
 */
export function ApptPaymentAction({
    actor,
    patientId,
    appointmentId,
    totalAmount,
    t
}: {
    actor: CurrentUser;
    patientId: string;
    appointmentId: string;
    totalAmount: number;
    t: TFunction;
}) {
    const isPatient = actor.isPatient && actor.userId === patientId;
    const paymentLink = apptPgFullURL(appointmentId);

    const handleCopyLink = async () => {
        await copyToClipboard(paymentLink, {
            message: t("messages.paymentLinkCopied", { ns: apptBaseNamespace })
        });
    };

    const handlePayNow = () => {
        window.location.href = apptPgURL(appointmentId);
    };

    return (
        <div className="px-4 py-3 flex items-center justify-between border-b border-default">
            <div>
                <span className="text-xs text-secondary tracking-wide block mb-0.5">
                    {t("labels.totalAmount", { ns: apptBaseNamespace })}
                </span>
                <div className="text-xl font-bold text-default">
                    {formatAmtWithSymbol(totalAmount)}
                </div>
            </div>
            
            <div className="flex items-center gap-2">
                {isPatient && (
                    <>
                        <Button variant="default" size="lg" className="font-semibold" onClick={handlePayNow}>
                            <IndianRupee className="size-4" />
                            {t("actions.payNow", { ns: apptBaseNamespace })}
                        </Button>
                        <Button variant="outline" size="lg" onClick={handleCopyLink}>
                            <Copy className="size-4" />
                        </Button>
                    </>
                )}
                {!isPatient && (
                    <Button variant="outline" size="lg" className="font-semibold" onClick={handleCopyLink}>
                        <Copy className="size-4" />
                        {t("actions.copyPaymentLink", { ns: apptBaseNamespace })}
                    </Button>
                )}
            </div>
        </div>
    );
}
//#endregion

//#region ApptCancellationSection
/**
 * Shows cancellation reason for cancelled appointments.
 * Code Review: COMPLETED
 * */
export function ApptCancellationSection({ cancellationInfo, t, actor }: {
    cancellationInfo: ApptCancellationInfo;
    t: TFunction;
    actor: CurrentUser;
}) {
    const isSystemCancelled = cancellationInfo.isSystemInitiated;
    return (
        <div className="px-4 py-3 border-b border-default @container/cancellation">
            <div className="grid grid-cols-1 @lg:grid-cols-2 gap-4">
                {/* Cancelled At */}
                <div>
                    <span className="text-xs text-secondary tracking-wide">
                        {t("cancellationDetails.cancelledAt", { ns: apptBaseNamespace })}
                    </span>
                    <p className="text-sm text-default font-medium mt-1">
                        {formatDate(cancellationInfo.canceledAt)} {t("labels.at", { ns: apptBaseNamespace })} {formatTime(cancellationInfo.canceledAt)}
                    </p>
                </div>

                {/* Cancelled By */}
                <div>
                    <span className="text-xs text-secondary tracking-wide">
                        {t("cancellationDetails.cancelledBy", { ns: apptBaseNamespace })}
                    </span>
                    <p className="text-sm text-default font-medium mt-1">
                        <TruncatedText lines={1}>
                            {isSystemCancelled
                                ? t("cancellationDetails.system", { ns: apptBaseNamespace })
                                : (cancellationInfo.cancelledBy
                                    ? `${cancellationInfo.cancelledBy.name} (${cancellationInfo.cancelledBy.userType.label})`
                                    : "-")}
                        </TruncatedText>
                    </p>
                </div>

                {/* Reason Type */}
                {cancellationInfo.reasonLabel && (
                    <div>
                        <span className="text-xs text-secondary tracking-wide">
                            {t("cancellationDetails.reasonType", { ns: apptBaseNamespace })}
                        </span>
                        <p className="text-sm text-default font-medium mt-1">
                            <TruncatedText lines={1}>{cancellationInfo.reasonLabel}</TruncatedText>
                        </p>
                    </div>
                )}

                {/* Reason */}
                {cancellationInfo.cancellationReason && (
                    <div className="col-span-1 @lg:col-span-2">
                        <span className="text-xs text-secondary tracking-wide">
                            {t("cancellationDetails.reason", { ns: apptBaseNamespace })}
                        </span>
                        <p className="text-sm text-default font-medium mt-1">
                            <ReadMore>{cancellationInfo.cancellationReason}</ReadMore>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
//#endregion