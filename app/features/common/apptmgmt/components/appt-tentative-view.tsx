import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import type { TFunction } from "i18next";
import { IndianRupee } from "lucide-react";
import { CountdownBadge } from "./countdown-badge";

interface ApptTentativeViewProps {
    /** The deadline by which payment must be completed */
    paymentDeadline: Date;
    /** Formatted deadline string (e.g., "Jan 22, 2026 at 10:30 AM") */
    formattedDeadline: string;
    /** Total amount to be paid */
    totalAmount: number;
    /** Handler for pay now button click */
    onPayNow: () => void;
    /** Translation function */
    t: TFunction;
}

/**
 * Payment prompt for tentative appointments awaiting payment.
 * Shows warning message, countdown timer, total amount, and pay now button.
 */
export function ApptTentativeView({
    paymentDeadline,
    formattedDeadline,
    totalAmount,
    onPayNow,
    t
}: ApptTentativeViewProps) {
    return (
        <div className="flex flex-col divide-y divide-secondary border-b border-default">
            <div className="px-4 py-3">
                <p className="text-sm text-secondary">
                    {t("messages.paymentPendingWarning", {
                        ns: apptBaseNamespace,
                        deadline: formattedDeadline
                    })}
                </p>
            </div>

            <div className="px-4 py-3 flex items-center justify-between">
                <span className="text-xs text-secondary tracking-wide">
                    {t("labels.autoCancelIn", { ns: apptBaseNamespace })}
                </span>
                <CountdownBadge targetTime={paymentDeadline} variant="warning" />
            </div>

            <div className="px-4 py-3 flex items-center justify-between">
                <div>
                    <span className="text-xs text-secondary tracking-wide block mb-0.5">
                        {t("labels.totalAmount", { ns: apptBaseNamespace })}
                    </span>
                    <div className="text-xl font-bold text-default">
                        {formatAmtWithSymbol(totalAmount)}
                    </div>
                </div>
                <Button variant="default" size="lg" className="font-semibold" onClick={onPayNow}>
                    <IndianRupee className="size-4" />
                    {t("actions.payNow", { ns: apptBaseNamespace })}
                </Button>
            </div>
        </div>
    );
}
