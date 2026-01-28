import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { apptBaseNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";

interface ApptSlotExpiredViewProps {
    totalAmount?: number;
    t: TFunction;
}

/**
 * Shows expired hold message when payment deadline has passed.
 * Displays a message indicating the slot hold has expired and optionally shows the total amount.
 */
export function ApptSlotExpiredView({ totalAmount, t }: ApptSlotExpiredViewProps) {
    return (
        <div className="flex flex-col divide-y divide-secondary border-b border-default">
            <div className="px-4 py-3">
                <p className="text-sm text-secondary">
                    {t("messages.slotHoldExpired", { ns: apptBaseNamespace })}
                </p>
            </div>

            {totalAmount !== undefined && (
                <div className="px-4 py-3">
                    <span className="text-xs text-secondary tracking-wide block mb-0.5">
                        {t("labels.totalAmount", { ns: apptBaseNamespace })}
                    </span>
                    <div className="text-xl font-bold text-default">
                        {formatAmtWithSymbol(totalAmount)}
                    </div>
                </div>
            )}
        </div>
    );
}
