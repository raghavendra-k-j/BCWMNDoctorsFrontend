import type { ApptCancellationInfo } from "@/domain/appt/models/appt-cancellation-info";
import { apptBaseNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";

interface ApptCancellationSectionProps {
    cancellationInfo: ApptCancellationInfo;
    t: TFunction;
}

/** Displays cancellation reason for cancelled appointments. */
export function ApptCancellationSection({ cancellationInfo, t }: ApptCancellationSectionProps) {
    return (
        <div className="px-4 py-3 border-b border-default">
            <span className="text-xs text-secondary tracking-wide">
                {t("labels.cancellationReason", { ns: apptBaseNamespace })}
            </span>
            <p className="text-sm text-default font-medium mt-1">
                {cancellationInfo.cancellationReason}
            </p>
        </div>
    );
}