import { apptBaseNamespace } from "@/i18n/namespaces";
import { CheckCircle } from "lucide-react";
import type { TFunction } from "i18next";

interface ApptCompletedViewProps {
    /** Optional completion message or notes */
    completionNotes?: string;
    /** Translation function */
    t: TFunction;
}

/**
 * Shows completion confirmation for completed appointments.
 * Displays a success message and optional completion notes.
 */
export function ApptCompletedView({ completionNotes, t }: ApptCompletedViewProps) {
    return (
        <div className="px-4 py-6 border-b border-default">
            <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center size-8 rounded-full bg-success-100 shrink-0">
                    <CheckCircle className="size-5 text-success-600" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-success-800">
                        {t("apptStatus.completed", { ns: apptBaseNamespace })}
                    </h3>
                    <p className="text-sm text-success-600">
                        {t("messages.completed", { ns: apptBaseNamespace })}
                    </p>
                </div>
            </div>

            {completionNotes && (
                <div className="mt-3 p-3 bg-success-50 rounded-lg border border-success-200">
                    <p className="text-sm text-success-800">
                        {completionNotes}
                    </p>
                </div>
            )}
        </div>
    );
}